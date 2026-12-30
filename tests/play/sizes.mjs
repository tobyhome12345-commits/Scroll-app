// The same few posts on different shapes of screen, solved by real touch.   node tests/play/sizes.mjs <w>x<h> <outdir> <id…>
import { open, attempt, sleep } from './robot.mjs'; import { goTo } from './one.mjs'; import fs from 'node:fs';
const [size, out, ...ids] = process.argv.slice(2), [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true }); const R = await open({ w, h, opts: { act: 1 }, settings: { mode: 'easy' } });
console.log(size, 'column:', JSON.stringify(R.frame));
for (const id of ids) {
  await goTo(R, id); await sleep(1500); await R.shot(`${out}/${id}-${size}-a`); const t0 = Date.now();
  for (let i = 0; i < 8; i++) { const s = await R.s(); if (s.ended || !s.play || Date.now() - t0 > 18000) break; await attempt(R, s.play, {}); } await R.until(() => game.ended || game.stay.state === 'revealed', null, 6000).catch(() => {}); await sleep(900); const s = await R.s(); await R.shot(`${out}/${id}-${size}-b`); console.log(size, id, s.revealed ? 'solved' : 'NOT SOLVED', R.errors.length);
}
await R.close(); process.exit(0);
