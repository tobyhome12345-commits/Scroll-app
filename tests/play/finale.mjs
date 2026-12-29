// The last post, then an ending and the recap. node tests/play/finale.mjs true|shadow|juno
import { open, sleep } from './robot.mjs';
const kind = process.argv[2] || 'true', K = { shadow: ['stop', 'moons', 'flats', 'bed'], juno: ['kitchen', 'mirror', 'wall', 'note'] }, found = {}; for (const k of kind === 'true' ? [...K.shadow, ...K.juno] : K[kind]) found[k] = true;
const n = `f-${kind}-`, R = await open({ dpr: 1, level: 'next-week', progress: { tutorial: true, acts: { 'next-week': 3 }, found, endings: {} }, tweaks: { finale: {} } }); setTimeout(() => { console.log('too slow'); process.exit(1); }, 56000); await sleep(400);
await R.page.evaluate(() => { const g = game, i = g.scroller.index; g.feed.redecideAfter(i); g.feed.at.act = g.level.acts.length; g.feed.at.wait = []; g.scroller.go(i + 1); });
await sleep(1600); await R.shot(n + 0); await R.until(() => game.stay.state === 'panic', null, 12000); const x = 206; let y = 480; await R.down(x, y);
for (let i = 1; i < 4; i++) { for (let k = 0; k < 14; k++) { y = Math.min(840, y + 4); await R.move(x, y); await sleep(100); } await R.shot(n + i); if ((await R.s()).state !== 'panic') break; }
await R.up(); console.log(kind, 'after hold', (await R.s()).state); if ((await R.s()).id === 'last' && (await R.s()).state !== 'panic') { await sleep(1500); }
await R.until(() => game.stay.state === 'beg', null, 12000); for (let i = 4; i < 8; i++) { await sleep(2200); await R.shot(n + i); }
await R.until(() => game.ended, null, 14000); await sleep(3400); await R.shot(n + 8); for (let i = 9; i < 13; i++) { await R.page.mouse.click(200, 300); await sleep(1500); await R.shot(n + i); } await R.page.mouse.click(200, 300); await sleep(1500); await R.page.mouse.click(200, 300); await R.page.waitForFunction("document.querySelector('#end').classList.contains('on')", null, { timeout: 5000 }); await sleep(1200); await R.shot(n + 13);
console.log(kind, 'done', R.errors); await R.close(); process.exit(0);
