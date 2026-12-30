// Loses on purpose: wrong guesses until the strikes run out, then carries on and makes sure the clue comes back.
//   node tests/play/lose.mjs <medium|hard|death|easy> [outdir]
import { open, playOn, sleep } from './robot.mjs'; import { goTo } from './one.mjs'; import fs from 'node:fs';
const [mode = 'medium', out = 'tests/out/lose'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const R = await open({ opts: { act: 2 }, settings: { mode } }), sh = n => R.shot(`${out}/${mode}-${n}`); await goTo(R, 'moons', 0); await sleep(900);
const look = () => R.peek(() => ({ i: game.scroller.index, strikes: game.feed.strikes, act: game.feed.at.act, haul: !!game.haul, id: game.entry.enc || game.entry.id, toast: game.toastEl.textContent, big: game.begEl.textContent, log: game.log.filter(l => /drift|fall|wrong|decoy/.test(l.what)).length }));
const a = await look(); let n = 0, done = null; const spots = [[240, 420], [330, 480], [220, 520], [290, 300], [240, 560], [280, 600], [370, 300], [230, 470]];
for (const [x, y] of spots) { const p = await R.glass(x, y); await R.press(...p); await sleep(400); n++; const s = await look(); if (n === 1) await sh('1strike'); if (s.haul) { done = s; await sleep(500); await sh('2out'); break; } await sleep(900); }
for (let i = 0; i < 40; i++) { const s = await look(); if (i === 8) await sh('3dragged'); if (!s.haul) break; await sleep(200); } await R.settled(); await sleep(1200); await sh('4after'); const b = await look();
const r = await playOn(R, { style: 'good', dwell: 120, maxMs: 88000, stop: async s => s.enc === 'moons' && s.i > (mode === 'death' ? 0 : a.i) }), c = await look();
console.log(mode, `wrong guesses: ${n}, out of strikes: ${!!done}, started with ${a.strikes}, after ${b.strikes}, post ${a.i} -> ${b.i}, act ${a.act} -> ${b.act}; the clue came back: ${r.why === 'stop'} at post ${c.i}; errors ${R.errors.length}`); await sh('5back'); await R.close();
