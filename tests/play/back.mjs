// "I stayed on this post and nothing happened." Never again. node tests/play/back.mjs [which]
// Real swipes: go past a suspicious post, come back every way there is, and make sure it responds.
import { open, sleep } from './robot.mjs';
let bad = 0; const only = process.argv[2], ok = (c, ...m) => { console.log(c ? 'ok  ' : 'FAIL', ...m); if (!c) bad++; };
const put = (R, mode) => R.page.evaluate(mode => { const g = game, F = g.feed, i = g.scroller.index, u = F.at && JSON.parse(JSON.stringify(F.at)); g.breathe(); F.redecideAfter(i); let e;
  if (g.level.id === 'tutorial') { F.beat = 1; F.beats[0].result = 'revealed'; e = { id: 't-lamp-who', kind: 'secret', beat: 1, live: true }; }
  else if (g.level.id === 'next-week') { const b = F.beatOf.kitchen; e = Object.assign(F.secret(b), { u, mode, day: 5, act: 0 }); F.at.slot = 5; }
  else { while (true) { F.ensure(F.entries.length); const last = F.entries[F.entries.length - 1]; if (last.kind === 'secret') { e = last; F.entries.splice(i + 1); break; } } }
  F.entries.splice(i + 1, 99, e); F.count++; window.mark = e; window.markAt = i + 1; }, mode);
const at = R => R.page.evaluate(() => ({ i: game.scroller.index - markAt, live: !!game.entry.live, lost: !!game.entry.lost, state: game.stay.state, strikes: game.feed.strikes, toast: document.querySelector('.toast.on, #toast.on')?.textContent || '' }));
const up = async R => { await R.swipe(400, 110); await R.settled(); await sleep(150); }, down = async R => { await R.swipe(-400, 110); await R.settled(); await sleep(150); }, wakes = R => R.until(() => game.stay.state === 'panic', null, 9000).then(() => true, () => false);
const start = async (level, mode) => { const R = await open({ level, settings: { mode } }); if (level === 'next-week') { await R.tap(200, 300); await sleep(300); } await put(R, mode); await up(R); return R; };
const TRY = {
  async past() { for (const [l, m] of [['tutorial', 'easy'], ['next-week', 'easy']]) { const R = await start(l, m); await up(R); await up(R); let s = await at(R); ok(s.i === 2, l, m, 'two posts past it'); await down(R); await down(R); s = await at(R); ok(s.i === 0 && s.live, 'back on it, and it is awake'); ok(await wakes(R), 'stayed, and it starts'); await R.close(); } },
  async searching() { const R = await start('next-week', 'medium'); await up(R); await up(R); await down(R); await down(R); const s = await at(R); ok(s.i === 0 && s.live, 'medium: walked past, came back, awake'); const p = await R.where(); await R.down(...p); ok(await wakes(R), 'held the right place, and it starts'); await R.up(); await R.close(); },
  async beaten() {
    const R = await start('next-week', 'medium'), p = await R.where(); await R.down(...p); await wakes(R); await R.up(); await R.until(() => mark.lost, null, 9000); await sleep(1500); await R.settled(); while ((await at(R)).i > 0) await down(R); let s = await at(R); const had = s.strikes;
    ok(s.i === 0 && !s.live, 'medium: lost the fight, went back'); await sleep(400); await R.shot('BK-gone'); await R.down(...p); await sleep(1500); await R.up(); s = await at(R); await R.shot('BK-said'); ok(s.strikes === had, 'holding there again costs nothing', s.strikes); ok(/gone/.test(await R.page.evaluate(() => game.toastEl.textContent)), 'and it says why'); ok(await R.page.evaluate(() => !game.cardFor(game.scroller.index).art.odd), 'the wrong detail has left the picture'); await R.close();
    const E = await start('next-week', 'easy'); ok(await wakes(E), 'easy: it starts'); await E.until(() => mark.lost, null, 15000); await sleep(1500); await E.settled(); while ((await at(E)).i > 0) await down(E); ok(await wakes(E), 'easy: lost, went back, and it starts again'); await E.close();
  },
  async fidget() {
    let R = await start('tutorial', 'easy'); await sleep(900); const h = await R.page.evaluate(() => { const b = game.cardFor(game.scroller.index).el.querySelector('.like').getBoundingClientRect(); return [b.x + b.width / 2, b.y + 20]; }); await R.tap(...h); ok(await R.page.evaluate(() => !!game.entry.liked), 'liked it while waiting'); ok(await wakes(R), 'and it still starts'); await R.close();
    R = await start('tutorial', 'easy'); await R.down(200, 600); for (let k = 0; k < 6; k++) { await R.move(200, 600 - k * 9); await sleep(16); } await R.cancel(); await sleep(100); ok(await wakes(R), 'a swipe the phone interrupted (screenshot gesture), and it still starts'); await R.close();
    R = await start('tutorial', 'easy'); await sleep(1500); await R.page.evaluate(() => { game.pause(); }); await sleep(600); await R.page.evaluate(() => { game.resume(); }); ok(await wakes(R), 'left the app and came back, and it still starts'); await R.close();
  },
  async saved() { const R = await start('next-week', 'easy'); await up(R); await up(R); await sleep(300); await R.page.evaluate(() => game.store()); await R.page.reload(); await R.page.waitForFunction('window.ready === true'); await sleep(400); await R.page.evaluate(() => [...document.querySelectorAll('#title button')].find(b => b.textContent === 'Continue').click()); await sleep(2200); await R.page.evaluate(() => { window.markAt = game.feed.entries.findIndex(e => e.kind === 'secret' && e.lost); }); while ((await at(R)).i > 0) await down(R); ok(await wakes(R), 'closed the game, continued, went back, and it starts'); await R.close(); },
};
const run = async n => { try { await TRY[n](); } catch (e) { ok(false, n, e.message.split('\n')[0]); } }; if (only) await run(only); else { await Promise.all([run('past'), run('searching').then(() => run('saved'))]); await Promise.all([run('beaten'), run('fidget')]); }
console.log(bad ? bad + ' FAILED' : 'all fine'); process.exit(bad ? 1 : 0);
