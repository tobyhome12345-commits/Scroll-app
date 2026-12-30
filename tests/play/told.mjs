// Scroll straight past the three puzzles the story can't do without: do they come back and play themselves? One swipe (it holds still), then hands off.
//   node tests/play/told.mjs [out] [w] [h] [mode]
import { open, sleep } from './robot.mjs'; import fs from 'node:fs';
const [out = 'tests/out/told', w = 393, h = 852, mode = 'medium'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); let bad = 0;
for (const [id, act] of [['bench', 1], ['pairs', 4], ['cans', 4]]) {
  const R = await open({ w: +w, h: +h, dpr: +process.env.DPR || 1, opts: { act }, settings: { mode } });
  await R.page.evaluate(([id, act]) => { const F = game.feed, st = F.state[id]; st.tries = 1; st.walks = 1; st.turn++; st.told = 1; F.at.act = act; F.at.slot = 0; F.entries = []; const e = F.secret(id); e.mode = F.mode; e.day = 7 - app.level.acts[act].today; F.entries.push(e); F.count = 1; game.start(app.level, F, 0); }, [id, act]);
  await sleep(500); await R.swipe(620, 200); await sleep(1000); if (await R.peek(() => game.scroller.index)) { bad++; console.log('BAD ', id, 'let me scroll past'); } await R.shot(`${out}/${id}-1`); const t0 = Date.now(); let k = 1, n = 0; while (Date.now() - t0 < 25000 && !await R.peek(() => game.entry.revealed)) { await sleep(400); if (++n % 4 === 0 && k < 6) await R.shot(`${out}/${id}-${++k}`); }
  const ok = await R.page.evaluate(id => game.entry.revealed && game.feed.notes.includes(id), id), t = ((Date.now() - t0) / 1000).toFixed(1); await sleep(5200); await R.shot(`${out}/${id}-9`); if (!ok || R.errors.length) bad++; console.log(ok ? 'ok  ' : 'BAD ', id, 'showed itself in', t, 's, errors', R.errors.length, R.errors.slice(0, 2).join(' ')); await R.close();
}
console.log(bad ? 'NOT RIGHT' : 'all three show you'); process.exit(bad ? 1 : 0);
