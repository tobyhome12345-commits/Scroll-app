// Every big reveal, finished, on any shape of screen:  node tests/play/reveals.mjs <w>x<h> <outdir> [part] [of] [ids,only]
// (It doesn't play them, it just skips to the end. Use sizes.mjs to play.)
import { open, sleep } from './robot.mjs'; import { goTo } from './one.mjs'; import fs from 'node:fs';
const [size = '360x740', out = 'tests/out/reveals', part = 0, of = 1, only] = process.argv.slice(2), [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
const R = await open({ w, h, dpr: +process.env.DPR || 1, opts: { act: 1 }, settings: { mode: 'medium' } });
const ids = (await R.peek(() => Object.keys(app.level.encounters).filter(i => !i.startsWith('b-')))).filter((id, i) => only ? only.split(',').includes(id) : i % of === +part);
for (const id of ids) {
  await goTo(R, id); await R.page.evaluate(() => { const e = game.entry; if (game.play) game.play.done = true; game.won(e, [200, 480]); game.stay.time = 0.3; });
  await R.until(() => game.stay.state === 'revealed', null, 9000).catch(() => console.log('??', id)); await sleep(500); await R.shot(`${out}/${id}-${size}`);
}
console.log(ids.length, 'reveals, errors', R.errors.length); await R.close();
