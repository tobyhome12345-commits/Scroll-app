// All 3 endings on all 4 difficulties: lets go for real, watches it to the end, and gets back to the title screen.
//   node tests/play/endings.mjs <out> [mode,mode…] [w] [h]
import { open, sleep, finale } from './robot.mjs'; import fs from 'node:fs';
const [out = 'tests/out/endings', modes = 'easy,medium,hard,death', w = 412, h = 915] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); let bad = 0;
const SH = ['photo', 'moons', 'machine', 'bed'], J = ['calls', 'kitchens', 'chat', 'sticker'], HAVE = { true: [...SH, ...J], shadow: [...SH, 'calls'], juno: [...J, 'photo'] };
for (const mode of modes.split(',')) for (const kind of ['shadow', 'juno', 'true']) {
  const R = await open({ w: +w, h: +h, opts: { act: 1 }, settings: { mode } }), fail = m => { bad++; console.log('  FAIL', mode, kind, m); };
  await R.page.evaluate(([have]) => { const F = new game.feed.constructor(app.level, app.posts, null, { mode: app.mode, act: 1, born: Date.now() }); for (const id of have) F.found[id] = app.mode; F.at.act = app.level.acts.length; F.at.slot = 0; F.entries = []; F.ensure(0); game.start(app.level, F, 0); }, [HAVE[kind]]); await sleep(900);
  if (await R.peek(() => game.entry.kind) !== 'finale') fail('not at the finale');
  await R.page.waitForFunction(() => ['panic', 'beg'].includes(game.stay.state), null, { timeout: 20000 }).catch(() => fail('it never begged: ')); if (kind !== 'true') { await sleep(3500); await R.down(200, 500); await sleep(500); await R.up(); await sleep(300); }   // (touch it once, to be cruel)
  if (!(await finale(R))) fail('couldn’t let go'); await R.page.waitForFunction('app.cut', null, { timeout: 15000 }).catch(() => fail('no ending')); await sleep(3000); let n = 0, said = '';
  for (; n < 16 && await R.peek(() => !!app.cut); n++) { said += ' / ' + await R.peek(() => (document.querySelector('#cut') || {}).innerText || ''); await sleep(700); await R.shot(`${out}/${mode}-${kind}-${String(n).padStart(2, '0')}`); await R.tap(R.w / 2, R.h * 0.5); await sleep(1500); }
  if (await R.peek(() => !!app.cut)) fail('the ending never ended'); await sleep(1300); await R.shot(`${out}/${mode}-${kind}-end`); const e = await R.peek(() => JSON.parse(localStorage.getItem('dontscroll.progress') || '{}').endings || {}); if (!e[kind]) fail('wrong ending: ' + JSON.stringify(e));
  let back = false; for (let i = 0; i < 6 && !back; i++) { const p = await R.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetWidth && b.textContent.trim().startsWith('Title')); if (!b) return null; const r = b.getBoundingClientRect(); return r.bottom < innerHeight - 2 && r.top > 0 ? [r.left + r.width / 2, r.top + r.height / 2] : null; }); if (p) { await R.tap(...R.local(p)); back = true; } else { await R.swipe(520, 200); await sleep(600); } } await sleep(1200);
  if (!(await R.peek(() => app.title.open))) fail('stuck on the clue page'); if (R.errors.length) fail(R.errors[0]); console.log(mode, kind, n + ' pages', said.replace(/\s+/g, ' ').slice(0, 1500)); await R.close();
}
console.log(bad ? bad + ' PROBLEMS' : 'every ending works'); process.exit(bad ? 1 : 0);
