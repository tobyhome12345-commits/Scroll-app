// Plays for real, with a thumb, as different kinds of player.
//   node tests/play/run.mjs player [speed] [act] [shots-prefix]
//   act: t = the tutorial, 1..4 = that act only, a = tutorial and all of level 1
import { open, sleep } from './robot.mjs';
const [, , name = 'good', sp = 5, act = 'a', pre] = process.argv, SPEED = +sp, only = +act || 0;
const players = {
  good:     { read: 5 },
  juno:     { read: 5, like: 'juno', skip: ['stop', 'flats'], finale: 'stubborn' },
  shadow:   { read: 5, like: 'shadow', skip: ['kitchen', 'note'] },
  still:    { read: 4, still: true, finale: 'stubborn' },
  never:    { read: 2, never: true, finale: 'stubborn' },
  swiper:   { read: 0, never: true },
  quitter:  { read: 3, once: true },
  poker:    { read: 5, poke: true, like: 'juno' },
};
const P = players[name], t0 = Date.now(), LIMIT = (act === 'a' ? 420 : 170) * 1000; const say = (...a) => console.log(`[${name} ${act}]`, ...a);
const R = await open(Object.assign({ level: act === 'a' || act === 't' ? 'tutorial' : 'next-week', opts: only ? { act: only - 1 } : {} }, only ? { progress: { tutorial: true, acts: { 'next-week': only - 1 }, found: {}, endings: {} } } : {})); R.speed = SPEED;
await R.page.evaluate(n => { const f = app.game.frame.bind(game), d = game.draw.bind(game); let v = performance.now(), acc = 0, q = false; game.draw = dt => { acc += dt; if (!q) { d(acc); acc = 0; } }; game.frame = () => { for (let k = 0; k < n; k++) { v += 1000 / 60; q = k < n - 1; f(v); } }; }, SPEED);
const wait = s => sleep(s * 1000 / SPEED), path = [], shot = async n => { if (pre) await R.shot(pre + n); }; let lastI = -1, lastL = '', bad = 0, holds = 0, stage = 0;
while (Date.now() - t0 < LIMIT) {
  const s = await R.s().catch(() => null); if (!s) { await sleep(50); continue; }
  if (s.ended) { const next = act === 'a' ? await R.page.$('#end.on button.hot') : null; if (next && !path.includes('END')) { say('tutorial done:', path.join(' ')); await shot('zz-tutorial-end'); path.push('END'); await next.click(); await R.until(() => !game.ended); lastI = -1; continue; } if (act === 'a' && !path.includes('END')) { await sleep(100); continue; } break; }
  const key = s.i + s.id; if (key !== lastI) { lastI = key; path.push((s.kind === 'secret' ? '*' : s.kind === 'card' ? '\n   ## ' : s.kind === 'finale' ? '# ' : '') + s.id + (s.why ? '+' : '')); if (only && s.kind === 'card' && s.act >= only) break; }
  if (s.kind === 'ending') { await wait(8); await shot('ending'); await R.swipe(380, 120); await sleep(200); if ((await R.s()).i === s.i && !(await R.s()).ended) await wait(4); continue; }
  if (s.kind === 'finale') { if (only && only < 4) break;
    await R.until(() => game.stay.state === 'panic' || game.ended, null, 9000).catch(() => {}); if (P.finale === 'stubborn' && holds < 2) { holds++; const r = await R.fight({ still: P.still }); say('held the last post:', r); await sleep(500); continue; }
    if (await R.until(() => game.ended, null, 30000).catch(() => null)) break; say('LAST POST DID NOT END'); bad++; break; }
  if (s.live) {
    if (P.read === 0) { await R.swipe(260, 60); await sleep(70); continue; }
    if (pre) { await R.until(() => game.stay.tension > 0.35 || !game.entry.live, null, 5000).catch(() => {}); await shot(`${s.id}-0`); }
    const got = await R.until(() => game.stay.state === 'panic' || !game.entry.live, null, 9000).catch(() => null); if (!got) { say('SECRET NEVER PANICKED', s.id); bad++; break; }
    if (P.never || (P.skip || []).includes(s.id.replace(/-\d$/, '')) || (P.once && s.beats[(await R.page.evaluate(() => game.entry.beat))].tries === 0)) { if (P.once) { await wait(1); await R.swipe(300, 70); } await R.until(i => game.scroller.index !== i, s.i, 9000).catch(() => { say('NEVER LEFT', s.id); bad++; }); continue; }
    let n = 0; const r = await R.fight({ push: !P.still, onTick: async q => { if (P.poke && q.dis && q.dis.includes('notice') && n++ % 20 === 0) { const b = await R.page.$('[data-poke]'); if (b) { const x = await b.boundingBox(); if (x) await R.tap(x.x + x.width / 2, x.y + x.height / 2, 5); } } if (pre && q.phase !== stage) { stage = q.phase; await wait(2.4); await shot(`${s.id}-p${q.phase}-${q.dis}`); } } }); stage = 0;
    if (r === 'turn' || r === 'revealed') { if (pre) for (const k of [0.18, 0.36, 0.54, 0.75]) { await R.until(k => game.stay.r >= k, k).catch(() => {}); await shot(`${s.id}-r${k * 100}`); } await R.until(() => game.stay.state === 'revealed'); await wait(2.6); await shot(`${s.id}-z`); } else { path[path.length - 1] += '✗'; await R.until(i => game.scroller.index !== i, s.i, 5000).catch(() => { say('NEVER LEFT', s.id); bad++; }); await sleep(120); continue; }
  } else { await wait(s.kind === 'card' ? 2.5 : P.read * (0.8 + Math.random() * 0.4)); await shot(`${s.kind === 'card' ? 'act' + (s.act + 1) : s.id}`); if (P.like && s.kind === 'normal' && (await R.page.evaluate(t => (game.post(game.entry).tags || []).includes(t), P.like))) await R.tap(R.w - 40, R.h - 105); }
  const i = s.i; for (let k = 0; k < 6; k++) { const q = await R.s(); if (q.i !== i || q.ended || q.live) break; await R.settled(); await R.swipe(330 + Math.random() * 80, 90 + Math.random() * 60); await sleep(k ? 250 : 40); if (k === 5) { say('SWIPES DO NOTHING on', s.id); bad++; } }
}
const s = await R.s(); say(path.filter(p => p !== 'END').join(' ')); const secs = Date.now() - t0;
if (s.ended && act !== 't' && !(only && only < 4)) { await sleep(900); await R.until(() => app.cut, null, 6000); const title = await R.page.evaluate(() => app.cut.def.title); await sleep(1200); await shot('zz-end'); for (let k = 0; k < 14 && !(await R.page.$('#end.on')); k++) { await R.page.mouse.click(200, 300); await sleep(500); } await sleep(700); await shot('zz-recap'); say('ENDING:', title, '| recap:', await R.page.evaluate(() => document.querySelector('#end').innerText.split('\n').filter(Boolean).slice(0, 9).join(' / '))); }
say(Date.now() - t0 >= LIMIT ? 'RAN OUT OF TIME' : 'finished', `${s.i + 1} posts, game time ${(s.time / 60).toFixed(1)} min, real ${(secs / 1000).toFixed(0)}s, problems ${bad}, errors ${R.errors.length}`); await R.close(); process.exit(bad || R.errors.length ? 1 : 0);
