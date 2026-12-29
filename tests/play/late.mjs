// Swipe away at every moment around the start of a panic: never a jump, never a dead swipe.
import { open, sleep } from './robot.mjs';
const R = await open({ tweaks: { stay: { tensionTime: 0.5, settleTime: 0.1, warnTime: 0.55, firstPostBonus: 0 } } }); let bad = 0, res = [];
await R.page.evaluate(() => { let l = null; const t = () => { const p = game.scroller.pos; if (l !== null) window.jump = Math.max(window.jump || 0, Math.abs(p - l)); l = p; requestAnimationFrame(t); }; t(); });
await R.tap(200, 300); await sleep(900); // the first touch wakes the sound; in the game that's the Start button
for (const wait of [0, 200, 350, 420, 480, 520, 560, 640]) {
  await R.page.evaluate(() => { const i = game.scroller.index; game.feed.redecideAfter(i); game.feed.entries.splice(i + 1, 99, { id: 't-lamp-who-2', kind: 'secret', beat: 2, live: true, practice: true }); game.feed.count++; game.scroller.go(i + 1); }); await R.until(() => game.stay.state === 'warn'); await R.page.evaluate(() => window.jump = 0); const a = (await R.s()).i; await sleep(wait); await R.swipe(260, 90); await sleep(900); const s = await R.s(), j = await R.page.evaluate(() => window.jump); if (s.i !== a + 1) bad++; if (j > 0.2) bad++; res.push(`${wait}ms: moved ${s.i - a}, biggest step ${j.toFixed(3)}`); }
console.log(res.join('\n')); console.log(bad ? 'BAD' : 'ok'); await R.close(); process.exit(bad ? 1 : 0);
