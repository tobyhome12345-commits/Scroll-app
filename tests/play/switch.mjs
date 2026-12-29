// Changing the difficulty in the middle of things. node tests/play/switch.mjs [shots-prefix]
import { open, sleep } from './robot.mjs';
const pre = process.argv[2] === '-' ? '' : process.argv[2], which = process.argv[3]; let bad = 0; const ok = (c, ...m) => { console.log(c ? 'ok  ' : 'FAIL', ...m); if (!c) bad++; };
const easyDone = { scroll: 1, fight: 1, loading: 1, notice: 1, cute: 1, hands: 1, rewind: 1, sleepy: 1 }, prog = l => ({ tutorial: true, acts: { 'next-week': 1 }, found: {}, endings: {}, best: {}, learned: l, beaten: {} });
const fast = (R, n) => R.page.evaluate(n => { const f = app.game.frame.bind(game); let v = performance.now(); game.frame = () => { for (let k = 0; k < n; k++) { v += 1000 / 60; f(v); } }; }, n);
const st = R => R.page.evaluate(() => ({ level: game.level && game.level.id, mode: game.feed.mode, practice: !!game.feed.practice, id: game.entry.id, i: game.scroller.index, n: game.feed.entries.length, em: game.entry.mode, strikes: game.feed.strikes, live: !!game.entry.live, state: game.stay.state, ended: game.ended, hidden: getComputedStyle(document.querySelector('#strikes')).display, steps: (game.feed.steps || []).map(s => s.beat || s.strike || s.decoy || 'look').join(' ') }));
const shot = async (R, n) => { if (pre) await R.shot(pre + n); };
async function solve(R) { // play a lesson to its end
  for (let g = 0; g < 80; g++) {
    const s = await st(R), x = await R.page.evaluate(() => ({ does: game.entry.does, ok: game.entry.ok, haul: !!game.haul, demo: !!game.feed.demo, last: !!game.entry.last, lvl: game.level.id })); if (which) console.log('     ..', g, s.id, s.state, JSON.stringify(x)); if (s.ended || x.last || x.lvl !== 'tutorial-find') return true; if (x.haul || x.demo) { await sleep(60); continue; }
    if (s.live) { await sleep(150); const p = await R.where(); await R.down(...p); await sleep(260); const r = await R.until(() => game.stay.state === 'panic' || !game.entry.live, null, 6000).then(() => R.fight({ down: true, x: p[0], y: p[1] })).catch(() => 'none'); if (r === 'turn' || r === 'revealed') await R.until(() => game.stay.state === 'revealed', null, 8000); await sleep(150); }
    else if (x.does === 'strike' && !x.ok) { await sleep(200); await R.down(200, 420); await sleep(400); await R.up(); await sleep(100); continue; } else await sleep(120);
    await R.settled(); await R.swipe(380, 110); await sleep(60);
  } return false;
}
setTimeout(() => { console.log('TOOK TOO LONG'); process.exit(2); }, 62000);
await Promise.all([
  (async () => { if (which && which !== '1') return; // easy → medium, half way through act 2
    const R = await open({ settings: { mode: 'easy' }, level: 'next-week', opts: { act: 1 }, progress: prog(easyDone) }); await fast(R, 5);
    for (let k = 0; k < 4; k++) { await sleep(150); const s = await st(R); if (s.live) break; await R.swipe(380, 110); await R.settled(); }
    await sleep(100); if ((await st(R)).live) { await R.swipe(380, 110); await R.settled(); }
    const a = await st(R); ok(a.level === 'next-week' && a.mode === 'easy' && a.hidden === 'none', 'playing on easy, no strikes on show', a.id, a.i);
    await R.page.evaluate(() => app.settings.show()); await sleep(350); await shot(R, 'set'); await R.page.evaluate(() => { app.setMode('medium'); app.settings.close(); }); 
    await R.until(() => game.level.id === 'tutorial-find', null, 6000).catch(() => {}); await sleep(500); const b = await st(R); ok(b.practice && b.level === 'tutorial-find', 'quick practice starts:', b.steps); ok(!/look/.test(b.steps) && !/first|second|third/.test(b.steps), 'only what is new'); await shot(R, 'practice');
    ok(await solve(R), 'practice finishes'); await shot(R, 'gotit'); await R.until(() => game.level.id === 'next-week', null, 8000).catch(() => {}); await sleep(500);
    const c = await st(R); ok(c.level === 'next-week' && c.mode === 'medium' && c.id === a.id, 'back at the same post', c.id, 'mode', c.mode, 'strikes', c.strikes, c.hidden); await shot(R, 'back');
    const l = await R.page.evaluate(() => Object.keys(JSON.parse(localStorage[Object.keys(localStorage).find(k => /learned/.test(localStorage[k]))]).progress?.learned || {}).join(' ')).catch(e => '?' + e.message.slice(0, 60)); console.log('     learned:', l);
    await R.page.evaluate(() => { app.setMode('hard'); app.settled(); }); await R.until(() => game.feed.practice, null, 6000).catch(() => {}); await sleep(200); const d = await st(R); ok(d.practice && d.steps === 'hard', 'medium → hard practises:', d.steps); ok(await solve(R), 'and that finishes'); await R.until(() => game.level.id === 'next-week', null, 12000).catch(() => {}); await sleep(400); const e = await st(R); ok(e.level === 'next-week' && e.mode === 'hard' && e.strikes === 3, 'back, on hard', e.id, e.strikes);
    await R.page.evaluate(() => { app.setMode('easy'); app.settled(); }); await R.swipe(380, 110); await R.settled(); await sleep(200); const f = await st(R); ok(f.mode === 'easy' && f.em === 'easy' && f.hidden === 'none', 'down to easy again from the next post', f.id, f.em); ok(!R.errors.length, 'no page errors', R.errors[0] || ''); await R.close();
  })(),
  (async () => { if (which && which !== '2') return; // in the tutorial: easy ↔ medium
    const R = await open({ settings: { mode: 'easy' }, level: 'tutorial' }); await fast(R, 4); const a = await st(R); ok(a.level === 'tutorial', 'easy keeps the old tutorial'); await R.swipe(380, 110); await R.settled(); await R.swipe(380, 110); await R.settled(); 
    await R.page.evaluate(() => { app.setMode('medium'); app.settled(); }); await R.until(() => game.level.id === 'tutorial-find', null, 5000).catch(() => {}); await sleep(500); const b = await st(R); ok(b.level === 'tutorial-find' && b.mode === 'medium', 'easy → medium swaps tutorial', b.steps); ok(await solve(R), 'can be finished'); 
    const s = await R.page.evaluate(() => !!app.saved); ok(!R.errors.length, 'no page errors', R.errors[0] || ''); await R.close();
  })(),
  (async () => { if (which && which !== '3') return; // save, quit, come back; then new player on death wish
    const R = await open({ settings: { mode: 'hard' }, level: 'tutorial' }); await fast(R, 4); for (let k = 0; k < 3; k++) { await sleep(120); await R.swipe(380, 110); await R.settled(); } await sleep(300); const a = await st(R); await R.page.evaluate(() => { game.store && game.store(); game.stop(); app.home(); }); await sleep(500); await R.page.evaluate(() => { app.title.hide(); app.resume(app.saved()); }); await sleep(600); const b = await st(R); ok(b.level === 'tutorial-find' && b.id === a.id && b.mode === 'hard', 'tutorial resumes where it was', a.id, b.id, b.steps); 
    // an easy player in level 1 leaves, turns it up from the title screen, comes back
    await R.page.evaluate(e => { const p = JSON.parse(localStorage['dontscroll.progress'] || '{}'); }, 0); await R.page.evaluate(() => { game.stop(); app.home(); app.setMode('easy'); app.title.hide(); app.play('next-week', { act: 0 }); }); await sleep(700); await R.swipe(380, 110); await R.settled(); await sleep(300); const c = await st(R);
    await R.page.evaluate(() => { app.settings.show(); }); await sleep(200); await R.page.evaluate(() => { app.setMode('medium'); [...document.querySelectorAll('#panel button')].find(b => /^Title/.test(b.textContent)).click(); }); await sleep(1500); const t = await R.page.evaluate(() => ({ title: app.title.open, playing: !!app.playing })); ok(t.title && !t.playing, 'leaving with the slider moved goes to the title and stays there', JSON.stringify(t));
    await R.page.evaluate(() => { app.title.hide(); app.resume(app.saved()); }); await sleep(900); const d = await st(R); ok(d.practice, 'coming back: practice first', d.steps); ok(await solve(R), 'finishes'); await R.until(() => game.level.id === 'next-week', null, 8000).catch(() => {}); await sleep(400); const e = await st(R); ok(e.id === c.id && e.mode === 'medium', 'then the same post', c.id, e.id, e.mode);
    ok(!R.errors.length, 'no page errors', R.errors[0] || ''); await R.close();
  })(),
]); console.log(bad ? bad + ' problems' : 'all fine'); process.exit(bad ? 1 : 0);
