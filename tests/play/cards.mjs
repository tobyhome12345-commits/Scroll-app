// The page at the start of every act:  node tests/play/cards.mjs [outdir] [w] [h]
import { open, sleep } from './robot.mjs'; import fs from 'node:fs';
const [out = 'tests/out/cards', w = 412, h = 915] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
await Promise.all([0, 1, 2, 3, 4].map(async a => { await sleep(a * 700); const R = await open({ dpr: +process.env.DPR || 1, w: +w, h: +h, opts: a ? { act: a } : {}, progress: { acts: { 'next-week': 4 } } }); for (const t of [500, 4500]) { await sleep(t); await R.shot(`${out}/act${a}-${t}`); } console.log(a, await R.peek(() => document.querySelector('.act') && document.querySelector('.act').innerText.replace(/\n+/g, ' / '))); await R.close(); }));
