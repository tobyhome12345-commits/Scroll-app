// Start one, get distracted, scroll on, come back, finish it. Nothing doubled up, nothing lost, still solvable.
//   node tests/play/back.mjs [part] [of] [outdir] [w] [h]
import { open, attempt, sleep } from './robot.mjs'; import { goTo } from './one.mjs'; import fs from 'node:fs';
const [part = 0, of = 1, out = 'tests/out/back', w = 412, h = 915] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const R = await open({ w: +w, h: +h, opts: { act: 1 }, settings: { mode: 'easy' } });
const ids = await R.page.evaluate(() => Object.values(app.level.encounters).filter(b => !['chase', 'steer', 'mirror', 'shake', 'gulls'].includes(b.type)).map(b => b.id)); let bad = 0;
for (const [i, id] of ids.entries()) {
  if (i % +of !== +part) continue; await goTo(R, id); await sleep(1300); if ((await R.s()).id !== await R.page.evaluate(id => app.level.encounters[id].post, id)) { console.log(id, 'did not open'); bad++; continue; }
  const x = R.w * 0.88, y = R.h * 0.24; await R.drag(x, y + R.h * 0.42, x, y, 130); await R.settled(); await sleep(500); const s1 = await R.s(); await R.drag(x, y, x, y + R.h * 0.5, 130); await R.settled(); await sleep(700); const s2 = await R.s();
  const n = await R.page.evaluate(() => { const c = game.cardFor(game.scroller.index).el; return ['.said', '.chat', '.dots', '.two'].map(q => c.querySelectorAll(q).length); }); await R.shot(`${out}/${id}`);
  for (let k = 0; k < 10; k++) { const s = await R.s(); if (s.ended || !s.play) break; await attempt(R, s.play, {}); } await R.until(() => game.stay.state === 'revealed', null, 9000).catch(() => {}); const s = await R.s(), ok = n.every(k => k < 2) && s.revealed; if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', id, s1.i === 1 && s2.i === 0 ? 'left and came back' : s1.i ? '(the next one wouldn’t let go)' : '(wouldn’t let go)', n.join(''));
}
console.log(R.errors.length, 'errors', bad ? bad + ' BAD' : 'all fine', R.errors.slice(0, 3)); await R.close(); process.exit(bad ? 1 : 0);
