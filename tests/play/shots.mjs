// Before / during / after pictures of a secret. node tests/play/shots.mjs beach-far [out prefix]
import { open, sleep } from './robot.mjs';
const id = process.argv[2] || 'beach-far', pre = process.argv[3] || id; const R = await open({ dpr: 2 });
await R.page.evaluate(id => { const beat = game.level.beats.findIndex(b => b.forms.includes(id)); game.feed.entries.splice(1, 99, { id, kind: 'secret', beat, live: true }); game.feed.beat = beat; game.scroller.go(1); }, id);
await sleep(600); await R.shot(pre + '-1before'); await R.until(() => game.stay.state === 'panic'); const seen = { surge: 0 }; let n = 0;
const st = await R.fight({ push: process.argv[4] !== 'still', onTick: async s => { const k = s.dis || 'pull' + s.phase; seen[k] = (seen[k] || 0) + 1; if (seen[k] === 45 || seen[k] === 130 || (s.surge > 0.9 && s.pull > 0.85 && !seen.surge++)) await R.shot(`${pre}-2${++n}${k}`); } }); console.log(id, st);
if (st === 'glitch') { await sleep(500); await R.shot(pre + '-3glitch'); await R.until(() => game.stay.word >= 1); await sleep(300); await R.shot(pre + '-4after'); } else { await sleep(700); await R.shot(pre + '-4lost'); }
await R.close();
