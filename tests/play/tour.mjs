// Quick look at the main screens.   node tests/play/tour.mjs [w h]
import { open, sleep } from './robot.mjs';
const [w, h] = [+(process.argv[2] || 412), +(process.argv[3] || 915)];
const R = await open({ w, h, dpr: 2, level: null }); await sleep(700); await R.shot('q0-title');
await R.page.click('#title button'); await sleep(420); await R.shot('q1-dive'); await R.page.waitForFunction('!game.ended'); await sleep(2600); await R.shot('q2-first'); await sleep(2500); await R.shot('q3-first-later');
await R.swipe(); await R.settled(); await sleep(2500); await R.shot('q4-second'); await R.swipe(); await R.settled(); await sleep(900); await R.swipe(); await R.settled(); await sleep(1500); await R.shot('q5-secret');
await R.until(() => game.stay.state === 'panic'); await sleep(300); await R.shot('q6-panic'); let n = 0; const r = await R.fight({ onTick: async s => { if (++n === 60) await R.shot('q7-held'); } }); console.log('fight', r);
for (let i = 0; i < 4; i++) { await R.shot('q8-turn' + i); await sleep(500); } await R.until(() => game.stay.state === 'revealed'); await sleep(600); await R.shot('q9-revealed'); console.log(R.errors); await R.close();
