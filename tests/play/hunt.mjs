// Players for the modes where you have to search.
//   node tests/play/hunt.mjs player mode act [speed] [shots-prefix]
//   act: t = tutorial, 1..4 = one act, a = all of level 1
//   finder: finds every detail   careless: guesses wrong first, now and then
//   waiter: waits ages on every post, never holds   random: holds a random spot on every post
//   grid: holds six places on every post   skimmer: just swipes
import { open, sleep } from './robot.mjs';
const [, , name = 'finder', mode = 'medium', act = 't', sp = 6, pre] = process.argv, SPEED = +sp, only = +act || 0, t0 = Date.now(), LIMIT = (act === 'a' ? 400 : +(process.env.SECS || 100)) * 1000, say = (...a) => console.log(`[${name} ${mode} ${act}]`, ...a);
const all = { scroll: 1, fight: 1, find: 1, strikes: 1, decoys: 1, loading: 1, notice: 1, cute: 1, hands: 1, rewind: 1, sleepy: 1, hard: 1, death: 1 };
const R = await open(Object.assign({ w: +(process.env.W || 412), h: +(process.env.H || 915), settings: { mode }, level: act === 't' ? 'tutorial' : 'next-week', opts: only ? { act: only - 1 } : {} }, act !== 't' ? { progress: { tutorial: true, acts: { 'next-week': Math.max(0, only - 1) }, found: {}, endings: {}, best: {}, learned: all, beaten: {} } } : {})); R.speed = SPEED;
await R.page.evaluate(n => { const f = app.game.frame.bind(game), d = game.draw.bind(game); let v = performance.now(), acc = 0, q = false; game.draw = dt => { acc += dt; if (!q) { d(acc); acc = 0; } }; game.frame = () => { for (let k = 0; k < n; k++) { v += 1000 / 60; q = k < n - 1; f(v); } }; }, SPEED);
await R.page.evaluate(() => { const h = game.hint; window.tips = []; game.hint = function (s) { if (s && s !== this.hintS) tips.push(this.entry.id + ': ' + s); return h.call(this, s); }; });
const wait = s => sleep(s * 1000 / SPEED), path = [], shot = async n => { if (pre) await R.shot(pre + n); }, st = { met: 0, found: 0, slipped: 0, wrong: 0, hauls: 0, tips: [] }; let lastI = '', bad = 0, logN = 0, guess = 0, rnd = 12345; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
const extra = () => R.page.evaluate(() => ({ haul: !!game.haul, demo: !!game.feed.demo, strikes: game.feed.strikes, tip: document.querySelector('#tip') ? '' : '', hint: game.hintS || '', does: game.entry.does, ok: !!game.entry.ok, log: game.log.map(l => l), last: !!game.entry.last, hidden: game.feed.practice }));
const hold = async (x, y) => { await R.page.evaluate(() => { window.held = null; }); await R.down(x, y); await R.until(() => { if (game.hold) window.held = game.hold; return window.held && (window.held.done || !game.hold); }, null, 3500).catch(() => {}); await wait(0.15); const q = await R.s(); if (['tension', 'warn', 'panic'].includes(q.state)) { await R.until(() => game.stay.state === 'panic' || !game.entry.live, null, 9000).catch(() => { say('FOUND IT BUT NO PANIC', q.id); bad++; }); let phase = -1; return R.fight({ down: true, x, y, onTick: async q => { if (pre && q.phase !== phase) { phase = q.phase; await wait(1.6); await shot(`${q.id}-p${phase}-${q.dis}`); } } }); } await R.up(); return ''; };
while (Date.now() - t0 < LIMIT) {
  const s = await R.s().catch(() => null); if (!s) { await sleep(50); continue; } if (s.ended) break; if (R.errors.length > 4) { say('TOO MANY ERRORS'); break; } const x = await extra();
  for (; logN < x.log.length; logN++) { const L = x.log[logN], w = JSON.stringify(L); if (/"(wrong|decoy)"/.test(w)) st.wrong++; if (/"(drift|fall)"/.test(w)) { st.hauls++; path.push(/fall/.test(w) ? '<<FALL' : '>>HAUL'); } }
  if (x.haul || x.demo) { await sleep(40); continue; }
  const key = s.i + s.id + s.kind; if (key !== lastI) { lastI = key; guess = 0; path.push((s.kind === 'secret' ? '*' : s.kind === 'card' ? '\n   ## ' : s.kind === 'finale' ? '# ' : '') + s.id); if (only && s.kind === 'card' && s.act >= only) break; if (s.live) st.met++; if (path.length > (act === 't' ? 90 : 130)) { say('GOING ROUND IN CIRCLES'); break; } }
  if (x.last) { await wait(1); continue; }
  if (s.kind === 'ending') { await wait(8); await shot('ending'); await R.swipe(380, 120); await sleep(300); continue; }
  if (s.kind === 'finale') { if (only && only < 4) break; await R.until(() => game.stay.state === 'panic' || game.ended, null, 9000).catch(() => {}); if (await R.until(() => game.ended, null, 30000).catch(() => null)) break; say('LAST POST DID NOT END'); bad++; break; }
  let r = '';
  if (s.live) {
    await wait(name === 'waiter' ? 25 : name === 'skimmer' ? 0.2 : 2.5); if (pre) await shot(`${s.id}-0`); const q = await R.s(); if (!q.live && !q.revealed) continue; if (q.state !== 'search') { say('NOT SEARCHING:', q.state, s.id); bad++; }
    if (name === 'finder' || name === 'careless') { if (name === 'careless' && rand() < 0.5 && !guess) { guess = 1; await hold(R.w * (0.2 + rand() * 0.6), R.h * (0.15 + rand() * 0.4)); await wait(0.6); if ((await extra()).haul || (await R.s()).i !== s.i || (await R.s()).revealed) continue; } const p = await R.where(); r = await hold(...p); if (!r) { say('RIGHT PLACE, NOTHING HAPPENED', s.id, p); bad++; } }
  } else await wait(s.kind === 'card' ? 2.5 : name === 'waiter' ? 20 : name === 'skimmer' ? 0.2 : 3);
  if (pre && !s.live) await shot(s.kind === 'card' ? 'act' + (s.act + 1) : s.id);
  if (x.does === 'strike' && !x.ok && !['skimmer', 'waiter'].includes(name)) { await hold(R.w * 0.5, R.h * 0.55); if (pre) for (const k of [0.6, 2.4, 4]) { await wait(k > 1 ? 1.8 : k); await shot('strike-' + k); } continue; }
  if (s.kind !== 'card' && (name === 'random' || name === 'grid')) for (let k = 0; k < (name === 'grid' ? 6 : 1); k++) { const p = name === 'grid' ? [R.w * (k % 2 ? 0.72 : 0.28), R.h * (0.2 + 0.2 * Math.floor(k / 2))] : [R.w * (0.1 + rand() * 0.8), R.h * (0.1 + rand() * 0.62)]; r = await hold(...p); if (r || (await extra()).haul) break; await wait(0.3); }
  if (r === 'turn' || r === 'revealed') { st.found++; if (pre) for (const k of [0.3, 0.6]) { await R.until(k => game.stay.r >= k, k).catch(() => {}); await shot(`${s.id}-r${k * 100}`); } await R.until(() => game.stay.state === 'revealed', null, 15000).catch(() => {}); await wait(2.2); await shot(`${s.id}-z`); }
  else if (r === 'lost') { st.slipped++; path[path.length - 1] += '✗'; await sleep(200); continue; }
  const i = s.i; for (let k = 0; k < 6; k++) { const q = await R.s(), e = await extra(); if (q.i !== i || q.ended || e.haul || e.demo) break; await R.settled(); await R.swipe(330 + rand() * 80, 90 + rand() * 60); await sleep(k ? 250 : 40); if (k === 5) { say('SWIPES DO NOTHING on', s.id, q.state); bad++; } }
}
const s = await R.s(); say(path.join(' ')); if (act === 't') say('tips:\n   ' + (await R.page.evaluate(() => tips)).join('\n   ')); say(JSON.stringify(Object.assign({}, st, { tips: undefined })), 'found keys', Object.keys(s.found || {}).join(' '));
if (s.ended && !only && act !== 't') { await sleep(900); await R.until(() => app.cut, null, 6000).catch(() => {}); say('ENDING:', await R.page.evaluate(() => app.cut && app.cut.def.title)); for (let k = 0; k < 24 && !(await R.page.$('#end.on')); k++) { await R.page.mouse.click(200, 300); await sleep(500); } await sleep(700); await shot('zz-recap'); say('recap:', await R.page.evaluate(() => document.querySelector('#end').innerText.split('\n').filter(Boolean).slice(0, 12).join(' / '))); }
if (s.ended && act === 't') { await sleep(1500); await shot('zz-end'); }
say(Date.now() - t0 >= LIMIT ? 'RAN OUT OF TIME' : 'finished', `${s.i + 1} posts, game time ${(s.time / 60).toFixed(1)} min, real ${((Date.now() - t0) / 1000).toFixed(0)}s, problems ${bad}, errors ${R.errors.length}`); await R.close(); process.exit(bad || R.errors.length ? 1 : 0);
