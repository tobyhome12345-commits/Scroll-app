// Plays the whole tutorial start to finish as different kinds of player.
//   node tests/play/run.mjs [good,still,...] [speed]
import { open, sleep } from './robot.mjs';
const SPEED = +(process.argv[3] || 4);
const wait = s => sleep(s * 1000 / SPEED);
const players = {
  good:    { read: 4,   fight: () => 'push' },
  still:   { read: 3,   fight: () => 'still' },
  never:   { read: 2,   fight: () => 'none' },
  swiper:  { read: 0,   fight: () => 'none' },
  quitter: { read: 2,   fight: s => s.beats[s.beat].tries === 0 ? 'flick' : 'push' },
  newbie:  { read: 4,   react: 1.7, fight: () => 'push' },
  poker:   { read: 5,   fight: () => 'push', like: true, poke: true },
};
async function play(name) {
  const P = players[name], R = await open(), t0 = Date.now(), path = []; let last = -1, lands = [];
  await R.page.evaluate(n => { if (n < 2) return; const f = game.frame.bind(game); let v = performance.now(); game.frame = () => { for (let k = 0; k < n; k++) { v += 1000 / 60; f(v); } }; }, SPEED);
  while (Date.now() - t0 < 100000) {
    let s = await R.s(); if (s.ended) break;
    if (s.i !== last) { last = s.i; path.push((s.kind === 'secret' ? '*' : s.kind === 'ending' ? '#' : '') + s.id + (s.why ? `(${s.why})` : '')); lands.push(+s.time.toFixed(0)); }
    if (s.kind === 'ending') { await wait(0.5); continue; }
    if (s.live) {
      if (P.read === 0) { await R.swipe(260, 60); await sleep(60); continue; }
      const got = await R.until(() => game.stay.state === 'panic' || !game.entry.live, null, 8000).catch(() => null); if (!got) { console.log(name, 'SECRET NEVER PANICKED', s.id); break; }
      s = await R.s(); const how = P.fight(s);
      if (how === 'none') { await R.until(i => game.scroller.index !== i, s.i, 9000); continue; }
      if (how === 'flick') { await wait(1); await R.swipe(300, 70); await R.until(i => game.scroller.index !== i, s.i, 9000); continue; }
      let pokes = 0; await wait(P.react || 0.35); await R.fight({ push: how === 'push', onTick: async s => { if (P.poke && s.dis === 'notice' && pokes++ < 2) { await R.down(R.w / 2, R.h * 0.4, 5); await sleep(30); await R.up(5); } } }); await wait(0.3); continue;
    }
    if (s.state === 'glitch') { await sleep(40); continue; }
    if (s.state === 'revealed') { await R.until(() => game.stay.word >= 1); await wait(2); }
    else { await wait(P.read * (0.7 + Math.random() * 0.6)); if (s.state !== 'calm') console.log(name, 'NORMAL POST NOT CALM', s.id, s.state); if (P.like && s.id.includes('puff')) { await R.tap(R.w - 45, R.h - 80); await sleep(40); } }
    s = await R.s(); if (s.kind === 'ending' || s.ended || s.i !== last) continue;
    await R.swipe(260, P.read ? 90 : 50); await R.until(i => game.scroller.index !== i || game.entry.live, s.i, 3000).catch(() => console.log(name, 'SWIPE DID NOTHING', s.id)); await sleep(P.read ? 90 : 30);
  }
  const s = await R.s(), res = s.beats.map(b => b.result === 'revealed' ? 'Y' : b.result === 'missed' ? 'x' : '?').join('');
  console.log(`\n${name}: ${s.ended ? 'FINISHED' : 'STUCK'} ${Math.floor(s.time / 60)}m${String(Math.round(s.time % 60)).padStart(2, '0')}s, ${path.length} posts, secrets ${res}, tries ${s.beats.map(b => b.tries)}, scores ${JSON.stringify(s.scores)}${R.errors.length ? ' ERRORS ' + R.errors : ''}`);
  console.log('  ' + path.map((p, i) => lands[i] + 's ' + p).join(' > ')); const lost = s.log.filter(l => /lost|missed/.test(l.what)).map(l => l.what + ' ' + l.id); if (lost.length) console.log('  ' + lost.join(', '));
  await sleep(300); await R.shot('end-' + name); await R.close(); return s.ended && !R.errors.length;
}
const who = (process.argv[2] || Object.keys(players).join(',')).split(','); const r = []; while (who.length) r.push(...await Promise.all(who.splice(0, 3).map(n => play(n).catch(e => (console.log(n, 'CRASHED', e.message.split('\n')[0]), false))))); process.exit(r.every(Boolean) ? 0 : 1);
