// Every ending, on one difficulty. node tests/play/endings.mjs mode [prefix]
// Also holds a finger on the last post, on purpose, to make sure that never costs a strike.
import { open, sleep } from './robot.mjs';
const [, , mode = 'medium', pre] = process.argv, SPEED = 5, K = { shadow: ['stop', 'moons', 'flats', 'bed'], juno: ['kitchen', 'mirror', 'wall', 'note'] }; K.true = [...K.shadow, ...K.juno]; let bad = 0;
const all = Object.fromEntries('scroll fight find strikes decoys loading notice cute hands rewind sleepy hard death'.split(' ').map(k => [k, 1]));
await Promise.all(Object.keys(K).map(async (kind, n) => {
  const R = await open({ dpr: 1, settings: { mode }, level: 'next-week', progress: { tutorial: true, acts: { 'next-week': 3 }, found: Object.fromEntries(K[kind].map(k => [k, true])), endings: {}, best: {}, learned: all, beaten: {} } }); R.speed = SPEED; await sleep(300);
  await R.page.evaluate(n => { const f = app.game.frame.bind(game), d = game.draw.bind(game); let v = performance.now(), acc = 0, q = false; game.draw = dt => { acc += dt; if (!q) { d(acc); acc = 0; } }; game.frame = () => { for (let k = 0; k < n; k++) { v += 1000 / 60; q = k < n - 1; f(v); } }; const g = game, i = g.scroller.index; g.feed.redecideAfter(i); g.feed.at.act = g.level.acts.length; g.feed.at.wait = []; g.scroller.go(i + 1); }, SPEED);
  const look = () => R.page.evaluate(() => ({ st: game.stay.state, n: game.feed.strikes, kind: game.entry.kind, dots: document.querySelector('#strikes').classList.contains('on'), log: game.log.filter(l => /wrong|decoy|drift|fall/.test(JSON.stringify(l))).length })), before = await look();
  await R.until(() => game.stay.state === 'panic', null, 12000); await R.fight({ max: 26000 }); await R.until(() => game.stay.state === 'beg' || game.ended, null, 14000);
  for (let k = 0; k < 2; k++) { await R.down(120 + k * 90, 300); await sleep(600); await R.up(); await sleep(150); } if (pre) await R.shot(`${pre}${mode}-${kind}-beg`);
  const after = await look(); if (after.n !== before.n || after.log || after.dots) { bad++; console.log('STRIKE ON THE LAST POST', mode, kind, before, after); }
  await R.until(() => game.ended, null, 16000); await R.until(() => app.cut, null, 9000); const title = await R.page.evaluate(() => app.cut.def.title);
  for (let k = 0; k < 30 && !(await R.page.$('#end.on')); k++) { await R.page.mouse.click(200, 300); await sleep(300); } await sleep(500); if (pre) await R.shot(`${pre}${mode}-${kind}-end`);
  const text = (await R.page.evaluate(() => document.querySelector('#end').innerText)).split('\n').filter(Boolean); console.log(mode, kind, '→', title, '|', text.slice(0, 6).join(' / '), R.errors.length ? R.errors : ''); bad += R.errors.length; await R.close();
})); process.exit(bad ? 1 : 0);
