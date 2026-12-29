// Every hidden detail, in the real game, at phone size.
//   node tests/play/hunts.mjs out-prefix '["stop:medium:0", "bakery:hard", …]' [w h wait marks]
// marks = 1 also saves a copy with the touch areas drawn on (SPOILERS, obviously).
import { open, sleep } from './robot.mjs';
const [, , pre, list, w = 412, h = 915, wait = 900, marks = 0] = process.argv, L = JSON.parse(list), R = await open({ w: +w, h: +h, dpr: 1, level: 'next-week', settings: { mode: 'medium' } }); await sleep(300);
for (const raw0 of L) { const [raw, late] = raw0.split("@");
  const [what, mode, v = 0] = raw.split(':');
  await R.page.evaluate(([what, mode, v]) => {
    document.querySelectorAll('.spot').forEach(e => e.remove()); const g = game, L = g.level, b = L.beats.findIndex(b => b.id === what), id = b >= 0 ? L.beats[b].forms[0] : what, a = Math.max(0, L.acts.findIndex(a => JSON.stringify(a.slots).includes('"' + (b >= 0 ? '!' : '') + what + '"'))), ds = L.acts[a].days, i = g.scroller.index;
    g.breathe(); if (g.feed.mode !== mode) { g.feed.mode = mode; g.feed.refill && g.feed.refill(); } g.feed.redecideAfter(i); const e = { id, kind: 'normal', act: a, day: ds[Math.floor(ds.length / 2)], mode, u: JSON.parse(JSON.stringify(g.feed.at)) }; if (b >= 0) Object.assign(e, { kind: 'secret', beat: b, live: true, v: +v, plan: 0 });
    g.feed.entries.splice(i + 1, 99, e); g.feed.count++; g.stay.clear(); g.scroller.mode = 'idle'; g.scroller.locked = false; g.scroller.go(i + 1);
  }, [what, mode, v]);
  await R.settled(); await sleep(late ? +late : +wait); const n = raw.replace(/:/g, '-'); await R.shot(pre + n);
  if (+marks) {
    await R.page.evaluate(reach => { const g = game, c = g.cardFor(g.scroller.index), s = c.stage, k = s.w / g.W, p = g.post(g.entry), f = s.f, put = (S, col, extra) => { const e = document.createElement('div'), X = c.art.flip ? 400 - S[0] : S[0], q = f.k / k, W = (S.length > 3 ? S[2] : S[2] * 2) * q + extra * 2 * q, H = (S.length > 3 ? S[3] : S[2] * 2) * q + extra * 2 * q; e.className = 'spot'; Object.assign(e.style, { position: 'fixed', zIndex: 99, left: (X * f.k + f.dx) / k - W / 2 + 'px', top: (S[1] * f.k + f.dy) / k - H / 2 + 'px', width: W + 'px', height: H + 'px', border: `3px ${extra ? 'dashed' : 'solid'} ${col}`, borderRadius: S.length > 3 ? '10px' : '50%', boxSizing: 'border-box' }); document.body.append(e); };
      for (const S of p.spots || []) { put(S, '#fff', 0); put(S, '#f0f', reach); } for (const o of p.odd || []) put(o.at, '#0ff', 0); }, 24);
    await R.shot(pre + n + '-m'); }
}
if (R.errors.length) console.log(R.errors); await R.close();
