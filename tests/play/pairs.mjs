// Two distractions at once: can you see both? node tests/play/pairs.mjs prefix hands,loading notice,loading …
import { open, sleep } from './robot.mjs';
const [, , pre, ...pairs] = process.argv, R = await open({ dpr: 1, level: 'next-week', settings: { mode: 'death' } }); await sleep(300);
for (const p of pairs) {
  await R.page.evaluate(names => { const g = game, L = g.level, b = 0, i = g.scroller.index; g.haul = null; g.scroller.locked = false; g.breathe(); g.feed.redecideAfter(i); const e = { id: L.beats[b].forms[0], kind: 'secret', beat: b, live: true, plan: 0, v: 0, act: 0, day: 7, mode: 'death', u: JSON.parse(JSON.stringify(g.feed.at)) }; g.feed.entries.splice(i + 1, 99, e); g.feed.count++; g.stay.clear(); g.scroller.mode = 'idle'; const plan = g.feed.plan.bind(g.feed); g.feed.plan = e => { const r = plan(e); return [[{ time: 1 }, { time: 12, distraction: names }], r[1]]; }; g.scroller.go(i + 1); }, p.split(','));
  await R.settled(); await sleep(300); const at = await R.where(); await R.down(...at); await R.until(() => game.stay.state === 'panic', null, 9000); const t0 = Date.now(); let k = 0;
  await R.fight({ down: true, x: at[0], y: at[1], max: 13500, onTick: async s => { if (Date.now() - t0 > 2600 + k * 2100 && k < 4) await R.shot(`${pre}${p.replace(',', '-')}-${k++}`); } }); await sleep(900);
}
console.log(R.errors); await R.close();
