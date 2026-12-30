// The second chase, met in a real game, with a thumb on the glass before it's ready. Does it still get going?
//   node tests/play/early.mjs [w] [h] [mode]
import { open, sleep, playOn } from './robot.mjs';
const [w = 360, h = 780, mode = 'death', seed = 243, run = 1] = process.argv.slice(2); const progress = +run ? { acts: { 'next-week': 4 }, runs: +run - 1, endings: { shadow: true }, found: { calls: true }, learned: { hold: 1, rewind: 1, behind: 1, comment: 1, compare: 1, chase: 1, freeze: 1, message: 1, steer: 1, mirror: 1, shake: 1, gulls: 1 } } : {};
const R = await open({ w: +w, h: +h, seed: +seed, opts: { act: 3 }, settings: { mode }, progress }); await sleep(1500);
await R.page.evaluate(() => { const F = game.feed; F.at.act = 3; const all = F.slots(3); F.at.slot = all.indexOf('!door'); if (F.at.slot < 0) F.at.slot = 0; });
await R.page.evaluate(() => { window.TR = []; const t0 = performance.now(); setInterval(() => { const p = game.play, s = game.scroller; if (p && p.s !== undefined && p.up) TR.push([Math.round(performance.now() - t0), p.state, 'y' + p.y.toFixed(2), 'pos' + (s.pos - p.first).toFixed(2), 'mo' + (p.mo - p.first).toFixed(2), s.mode, 'lock' + (s.locked ? 1 : 0), 'fingers' + game.touch.fingers?.size, game.touch.lead ? 'lead' : '-', game.stay && game.stay.state].join(' ')); }, 200); });
const T = setTimeout(() => { console.log('STUCK'); process.exit(1); }, 95000);
await playOn(R, { style: 'good', dwell: 420, like: 0.2, love: 'juno', maxMs: 90000, stop: s => s.enc === 'gulls' || s.id === 'empty' || s.act > 3 }); clearTimeout(T); const tr = await R.page.evaluate(() => TR), wait = tr.filter(l => / wait /.test(l)).length * 0.2, res = await R.peek(() => game.feed.state.upstreet.result);
console.log(`${w}x${h} ${mode}: waited ${wait.toFixed(1)} s, then ${res || 'LOST IT'}, errors ${R.errors.length}`); process.exit(res === 'revealed' && wait < 4 ? 0 : 1);
