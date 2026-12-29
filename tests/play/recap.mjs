// The page after an ending, for any set of found posts.  node tests/play/recap.mjs w h prefix [cut]
import { open, sleep } from './robot.mjs';
const [, , w, h, pre, cut] = process.argv, all = ['stop', 'kitchen', 'moons', 'mirror', 'flats', 'wall', 'note', 'bed'];
const R = await open({ w: +w, h: +h, dpr: 2, level: null, progress: { tutorial: true, acts: { 'next-week': 4 }, found: Object.fromEntries(all.map(k => [k, true])), endings: { true: true } }, css: cut ? ':root{--top:44px!important;--bottom:26px!important}' : undefined });
await R.page.evaluate(() => { app.title.hide(); app.recap('true'); }); await sleep(900); await R.shot(pre + '0');
await R.page.evaluate(() => { const e = document.querySelector('#end'); e.scrollTop = 9999; }); await sleep(300); await R.shot(pre + '1');
const bad = await R.page.evaluate(() => { const e = document.querySelector('#end'); return { need: e.scrollHeight, have: e.clientHeight }; }); await R.close(); console.log(pre, bad, R.errors);
