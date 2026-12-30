// Records a piece exactly as the game would play it (the same engine, in the same browser), straight to a sound file.
//   node render.mjs <job.json>      job: [{ piece, out, secs, grow, flags, script: [[seconds, 'call', args…], …] }, …]
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/')('playwright'), WWW = path.resolve(import.meta.dirname, '../../www'), jobs = JSON.parse(fs.readFileSync(process.argv[2]));
const T = { html: 'text/html', js: 'text/javascript', json: 'application/json', ogg: 'audio/ogg' }, srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/_') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html>'); }
  if (q.method === 'POST') { const f = fs.createWriteStream(jobs[+u.slice(1)].out + '.f32'); q.pipe(f); f.on('close', () => { r.writeHead(200); r.end(); }); return; } fs.readFile(path.join(WWW, u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[u.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }).listen(0); await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--js-flags=--max-old-space-size=6000'] }), N = +(process.env.PAR || 3); let k = 0;
const work = async () => { const p = await (await b.newContext()).newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/_`);
  while (k < jobs.length) { const i = k++, j = jobs[i]; const info = await p.evaluate(async ([j, i]) => {
    const { Deck } = await import('/js/music/deck.js'), { loadPack } = await import('/js/music/packs.js'), piece = await (await fetch(`/data/music/${j.piece}.json`)).json(), c = new OfflineAudioContext(2, Math.ceil(j.secs * 48000), 48000), pack = await loadPack(c, j.piece.split('-')[0]);
    const d = new Deck(c, c.destination, piece, pack, { grow: j.grow || 0, flags: j.flags || {}, seed: 1, from: j.from || 0 }); d.start(0.05, 0.02, j.state || 'calm'); if (j.kind) d.kind = j.kind; const S = (j.script || []).slice(), t0 = performance.now(), log = [];
    for (let t = 0; t < j.secs; t += 0.05) { while (S.length && S[0][0] <= t) { const [, fn, ...a] = S.shift(); if (fn === 'flags') Object.assign(d.flags, a[0]); else d[fn](...a); log.push([+t.toFixed(2), fn, +d.t.toFixed(3), +d.beat.toFixed(3)]); } d.tick(t + 0.15); }
    const B = await c.startRendering(), L = B.getChannelData(0), R = B.getChannelData(1), o = new Float32Array(L.length * 2); for (let n = 0; n < L.length; n++) { o[n * 2] = L[n]; o[n * 2 + 1] = R[n]; } await fetch('/' + i, { method: 'POST', body: o.buffer }); return { ms: Math.round(performance.now() - t0), most: d.most, log };
  }, [j, i]); console.log(path.basename(j.out), JSON.stringify(info)); } await p.close(); };
await Promise.all(Array.from({ length: Math.min(N, jobs.length) }, work)); await b.close(); srv.close();
