// Plays the opening on the pier, for real, and times it:  node tests/play/pier.mjs [outdir] [w] [h]
import { open, sleep } from './robot.mjs'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
export async function pier(R, see) {
  let last = ''; const t0 = Date.now(); while (Date.now() - t0 < 100000) {
    const s = await R.page.evaluate(() => { const I = app.intro; if (!I || I.over) return null; const st = I.scene.stage, k = st.w / I.root.clientWidth, g = p => p && [(p[0] * st.f.k + st.f.dx) / k, (p[1] * st.f.k + st.f.dy) / k], s = I.step; return { id: s.id, ready: I.ready, tap: g(s.tap), from: g(s.drag && s.drag.from), to: g(s.drag && s.drag.to), clap: g(s.clap && s.clap[I.did] && s.clap[I.did][1]), line: I.bub.textContent, tip: I.tipE.textContent }; });
    if (!s) return (Date.now() - t0) / 1000; const key = s.id + s.line + s.tip; if (key !== last) { last = key; if (see) await see(s); } if (!s.ready) { await sleep(60); continue; } await sleep(500);
    if (s.tap) await R.tap(...s.tap); else if (s.clap) await R.tap(...s.clap); else if (s.from) await R.drag(...s.from, ...s.to, 420); await sleep(200);
  } return -1;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [out = 'tests/out/pier', w = 412, h = 915] = process.argv.slice(2); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); const R = await open({ pier: true, w: +w, h: +h, dpr: +process.env.DPR || 1 }); let n = 0; await sleep(400);
  const secs = await pier(R, async s => { await sleep(330); await R.shot(`${out}/${String(++n).padStart(2, '0')}-${s.id}`); console.log(s.id.padEnd(8), s.line, s.tip ? '[' + s.tip + ']' : ''); }); await sleep(1500); await R.shot(`${out}/99-after`); console.log('took', secs, 'errors', R.errors.length); await R.close();
}
