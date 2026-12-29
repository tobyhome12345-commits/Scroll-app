// Screenshots of posts as they look in the game, jumping straight to them.
//   node tests/play/level.mjs out-prefix '["bakery","!stop",…]' [w h]    ! = suspicious (shown revealed)
import { open, sleep } from './robot.mjs';
const [, , pre, list, w = 412, h = 915, wait = 3200] = process.argv, L = JSON.parse(list), R = await open({ w: +w, h: +h, dpr: 1, level: 'next-week' }); await sleep(300);
for (const raw of L) {
  const secret = raw[0] === '!', id = raw.replace('!', '');
  await R.page.evaluate(([id, secret]) => { const g = game, L = g.level, b = L.beats.findIndex(b => b.forms.includes(id)), a = L.acts.findIndex(a => JSON.stringify(a.slots).includes('"' + (b >= 0 ? '!' + L.beats[b].id : id) + '"')); const act = Math.max(0, a), ds = L.acts[act].days, i = g.scroller.index; g.breathe(); g.feed.redecideAfter(i); const e = { id, kind: 'normal', act, day: ds[Math.floor(ds.length / 2)], u: JSON.parse(JSON.stringify(g.feed.at)) }; if (secret) Object.assign(e, { kind: 'secret', beat: b, revealed: true }); g.feed.entries.splice(i + 1, 99, e); g.feed.count++; g.stay.clear(); g.scroller.mode = 'idle'; g.scroller.locked = false; g.scroller.go(i + 1); }, [id, secret]);
  await sleep(+wait); await R.shot(pre + id);
}
console.log(R.errors.length ? R.errors : 'ok'); await R.close();
