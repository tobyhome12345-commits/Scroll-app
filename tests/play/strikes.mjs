// What a wrong guess looks like, and what running out does. node tests/play/strikes.mjs prefix medium|hard|death
import { open, sleep } from './robot.mjs';
const [, , pre, mode = 'medium'] = process.argv, all = Object.fromEntries('scroll fight find strikes decoys loading notice cute hands rewind sleepy hard death'.split(' ').map(k => [k, 1]));
const R = await open({ dpr: 1, settings: { mode }, level: 'next-week', opts: { act: 0 }, progress: { tutorial: true, acts: {}, found: {}, endings: {}, best: {}, learned: all, beaten: {} } }), log = [];
const s = async n => { await R.shot(`${pre}${mode}-${n}`); }, st = () => R.page.evaluate(() => ({ i: game.scroller.index, id: game.entry.id, n: game.feed.strikes, haul: !!game.haul, toast: document.querySelector('#toast').textContent }));
await sleep(600); await R.swipe(400, 120); await sleep(700); if (mode !== 'death') { await R.swipe(400, 120); await sleep(700); }
const at = async (x, y, names) => { await R.down(x, y); if (names) { await sleep(620); await s('ring'); } await R.until(() => !game.hold || game.hold.done, null, 4000); if (names) { await sleep(130); await s('wrong'); } await R.up(); };
await s('before'); await at(60, 120, true); log.push(await st()); for (let k = 0; k < 9 && !(await st()).haul; k++) { await sleep(900); await at(60 + k * 30, 120); } log.push(await st());
for (const k of [250, 700, 600, 600, 700]) { await sleep(k); await s('haul' + k + '-' + log.length); log.push(await st()); } await R.until(() => !game.haul, null, 9000); await sleep(500); await s('after'); log.push(await st()); console.log(mode, JSON.stringify(log), R.errors); await R.close();
