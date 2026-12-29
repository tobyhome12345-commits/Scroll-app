// Is scrolling smooth? Times the game's own work for every frame while a thumb flicks through an act, on a pretend slow phone.
//   node tests/play/smooth.mjs [act] [slowdown]
import { open, sleep } from './robot.mjs';
const [act = 2, slow = 4] = process.argv.slice(2); const R = await open({ opts: { act: +act }, settings: { mode: 'easy' } });
await R.page.evaluate(() => { const raf = window.requestAnimationFrame.bind(window); window.work = []; window.gaps = []; let last = 0; window.requestAnimationFrame = fn => raf(t => { const a = performance.now(); fn(t); work.push([performance.now() - a, game.scroller.mode !== 'idle' ? 1 : 0, game.entry && (game.entry.enc || game.entry.id)]); if (last) gaps.push(t - last); last = t; }); });
await R.cdp.send('Emulation.setCPUThrottlingRate', { rate: +slow }); await sleep(300); await R.page.evaluate(() => { work.length = 0; gaps.length = 0; });
for (let i = 0; i < 16; i++) { await R.swipe(420, 90); await sleep(500); if (i % 5 === 4) { await R.swipe(-420, 90); await sleep(400); } }
const { w, g } = await R.page.evaluate(() => ({ w: work, g: gaps })); await R.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
const q = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(1) : '-', say = (n, a) => { a = [...a].sort((x, y) => x - y); console.log(n.padEnd(22), 'half', q(a, 0.5), 'most(95%)', q(a, 0.95), '99%', q(a, 0.99), 'worst', q(a, 1), 'ms · over 16ms:', (100 * a.filter(x => x > 16).length / a.length).toFixed(1) + '% of', a.length); };
console.log(`act ${act}, ${slow}x slower than this computer`); say('moving: work a frame', w.filter(x => x[1]).map(x => x[0])); say('still: work a frame', w.filter(x => !x[1]).map(x => x[0])); say('time between frames', g);
console.log('slowest:', w.filter(x => x[0] > 16).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[2] + ' ' + x[0].toFixed(0)).join(', ') || 'none'); await R.close();
