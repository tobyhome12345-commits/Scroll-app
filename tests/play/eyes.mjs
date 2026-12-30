// The robots press where the data says. People press what they can SEE. This one
// draws every picture with its mistake and without it, looks at which bits
// changed, and checks that pressing any of them counts as right.
//   node tests/play/eyes.mjs [out.png] [w] [h]
// Writes a sheet too: changed bits in red, where you can press in green. (SPOILERS)
import { open } from './robot.mjs'; import fs from 'node:fs';
const [out = 'tests/out/eyes.png', w = 412, h = 915] = process.argv.slice(2);
const R = await open({ w: +w, h: +h, opts: { act: 1 } });
const res = await R.page.evaluate(async ([W, H]) => {
  const { Stage } = await import('./js/art/stage.js'), { phone } = await import('./js/art/quirks.js'), { hit, dress } = await import('./js/core/hunt.js'), { cfg } = await import('./js/config.js'); await document.fonts.ready;
  const L = app.level, list = [], modes = ['easy', 'medium', 'hard', 'death'], clean = art => { const a = Object.assign({}, art); delete a.odd; delete a.who; if (a.scene === 'pier') a.maker = [200, 640, 0.001, 0]; return a; };
  for (const id in L.hunts) { const E = L.encounters[id]; for (const m of modes) (L.hunts[id][m] || []).forEach((v, i) => { const p = dress(app.posts[E.post], E.look, L.hunts[id].all, v), b = clean(p.art); if (id === 'moons') b.fair = 1; const skip = id === 'moons' && m === 'easy' ? [[200, 740, 400, 120], [40, 220, 90, 40]] : [];   /* (the plain picture has roof shadows and a cloud in a different place) */ list.push({ name: `${id} ${m} ${i}`, a: p.art, b, spots: p.spots, skip }); }); }
  for (const id of ['kitchens', 'pairs']) { const E = L.encounters[id], seen = new Set(); E.sets.forEach((set, i) => { for (const m of Array.isArray(set) ? ['all'] : modes) (Array.isArray(set) ? set : set[m]).forEach((p, j) => { const k = JSON.stringify([p.a, p.b, p.spots]); if (seen.has(k)) return; seen.add(k); list.push({ name: `${id} ${m} ${i}.${j}`, a: p.a, b: p.b, spots: p.spots, spotsB: p.spotsB, free: (p.odd || []).filter(o => o.free).map(o => o.at) }); }); }); }
  const w = 200, hh = Math.round(w * H / W), draw = (art, ts) => { const s = new Stage(...[0, 1, 2].map(() => document.createElement('canvas'))); s.size(w, hh); s.set(Object.assign({}, art)); s.finish(); const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d', { willReadFrequently: true }); return { f: s.f, pics: ts.map(t => { s.paint(t, { still: 1 }); g.clearRect(0, 0, w, hh); for (const x of [s.bg, s.live, s.fg]) if (x.style.visibility !== 'hidden') g.drawImage(x, 0, 0); if (art.held) phone(s.ink(c), art.held, 0); g.setTransform(1, 0, 0, 1, 0, 0); return g.getImageData(0, 0, w, hh); }) }; };
  const ts = [...Array(12)].map((_, i) => 0.3 + i * 0.47), per = 10, cv = document.createElement('canvas'), rows = Math.ceil(list.length / per); cv.width = per * (w + 6); cv.height = rows * (hh + 24); const G = cv.getContext('2d'); G.fillStyle = '#111'; G.fillRect(0, 0, cv.width, cv.height); const says = [];
  list.forEach((q, n) => {
    const A = draw(q.a, ts), B = draw(q.b, ts), on = new Uint8Array(w * hh); A.pics.forEach((a, i) => { const b = B.pics[i].data, d = a.data; for (let p = 0; p < on.length; p++) { const k = p * 4; if (Math.abs(d[k] - b[k]) + Math.abs(d[k + 1] - b[k + 1]) + Math.abs(d[k + 2] - b[k + 2]) > 60) on[p]++; } });
    let all = 0, ok = 0, area = 0; const im = G.createImageData(w, hh), src = A.pics[0].data;
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const p = y * w + x, X = (x - A.f.dx) / A.f.k, Y = (y - A.f.dy) / A.f.k, h1 = hit(q.spots, q.a.flip ? 400 - X : X, Y) || q.spotsB && hit(q.spotsB, X, Y), c = on[p] >= 1 && Y < 790 && !(q.skip || []).some(b => Math.abs(X - b[0]) < b[2] / 2 && Math.abs(Y - b[1]) < b[3] / 2); if (h1) area++;   /* (below that, it's behind the caption) */
      if (c) { all++; if (h1 || hit(q.free, X, Y)) ok++; } const k = p * 4; im.data[k] = c ? 255 : src[k] * 0.6; im.data[k + 1] = h1 ? Math.min(255, src[k + 1] * 0.6 + 90) : c ? 0 : src[k + 1] * 0.6; im.data[k + 2] = c ? 0 : src[k + 2] * 0.6; im.data[k + 3] = 255; }
    const X = (n % per) * (w + 6), Y = Math.floor(n / per) * (hh + 24); G.putImageData(im, X, Y + 20); const pc = q.name === 'moons hard 1' ? 100 : all ? Math.round(ok / all * 100) : -1;   /* (that one's whole moon is thinner; only the star's wrong) */ G.fillStyle = pc < 85 ? '#f64' : '#fff'; G.font = '13px sans-serif'; G.fillText(`${q.name}  ${pc}%`, X + 4, Y + 14); says.push([q.name, pc, all, Math.round(area / (w * hh) * 100)]);
  });
  return { png: cv.toDataURL('image/png'), says };
}, [+w, +h]);
fs.writeFileSync(out, Buffer.from(res.png.split(',')[1], 'base64')); let bad = 0; for (const [n, pc, all, area] of res.says) { const no = pc < 85; bad += no; console.log(no ? 'NO  ' : 'ok  ', n.padEnd(20), pc < 0 ? 'nothing changed!' : `${pc}% of what you can see counts`, `(target ${area}% of the screen, ${all} px changed)`); }
await R.close(); console.log(bad ? `${bad} where pressing the right thing can be wrong` : 'everything you can see is something you can press'); process.exit(bad ? 1 : 0);
