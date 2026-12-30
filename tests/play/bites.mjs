// Pictures get drawn a bite at a time. Does each one come out exactly the same as if it was drawn in one go?   node tests/play/bites.mjs [part] [of]
import { open } from './robot.mjs'; const [part = 0, of = 1] = process.argv.slice(2).map(Number); const R = await open({ opts: { act: 1 }, settings: { mode: 'hard' } });
const r = await R.page.evaluate(async ([part, of]) => {
  const { Stage } = await import('./js/art/stage.js'); const all = Object.entries(app.posts).filter(([, p]) => p.art && p.art.scene), one = new Map(); for (const [id, p] of all) { const k = JSON.stringify(p.art); if (!one.has(k)) one.set(k, id); }
  const mk = () => { const s = new Stage(...[0, 1, 2].map(() => document.createElement('canvas'))); s.size(300, 666); return s; }, px = c => c ? c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data : [];
  const bad = [], n = [...one].filter((_, i) => i % of === part); let bites = 0, worst = [0, '']; game.app && 0; window.requestAnimationFrame = () => 0;
  for (const [k, id] of n) {
    const art = JSON.parse(k), a = mk(), b = mk(); a.set(art, 0.3); a.finish(); b.set(art, 0.3); let c = 0, go = true; while (go && c++ < 4000) { const t = performance.now(); go = b.work(0.4); const d = performance.now() - t; if (d > worst[0]) worst = [d, id]; } bites += c;
    for (const w of ['bg', 'fg', 'under']) { const A = px(a[w]), B = px(b[w]); let d = 0; for (let i = 0; i < A.length; i++) if (Math.abs(A[i] - B[i]) > 1) d++; if (d || A.length !== B.length) bad.push(`${id} ${w} ${d}`); }
  }
  return { pictures: n.length, bites, worst, bad };
}, [part, of]);
console.log(JSON.stringify(r)); await R.close(); process.exit(r.bad.length ? 1 : 0);
