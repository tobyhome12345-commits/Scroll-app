// The music's manners:  node tests/play/manners.mjs
// Going away, coming back, phone calls, headphones, somebody else's music, and somebody who can't leave the picker alone.
import { open, sleep } from './robot.mjs';
const R = await open({ w: 396, h: 858, dpr: 1, settings: { mode: 'easy', music: true }, opts: { act: 1 } }), P = f => R.page.evaluate(f); let bad = 0;
const ok = (what, yes, more = '') => { console.log((yes ? '  ok   ' : '  BAD  ') + what, more); if (!yes) bad++; };
const st = () => P(async () => { const { music } = await import('/js/music/index.js'), { sound } = await import('/js/audio.js'); return { ctx: music.c && music.c.state, id: music.deck && music.deck.tag, state: music.state, playing: music.playing, old: music.old.length, voices: music.deck ? (music.deck.live || []).length : 0, hidden: document.hidden, paused: window.game && game.paused, busy: music.busy, t: music.c && music.c.currentTime, ahead: music.deck && music.deck.t - music.c.currentTime }; });
await R.page.mouse.click(200, 60); await sleep(1800); let s = await st(); ok('it plays', s.playing && s.ctx === 'running', JSON.stringify(s));
const hide = h => R.page.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, h);
await hide(true); await sleep(700); s = await st(); ok('put away: everything stops', s.ctx === 'suspended' && s.paused, s.ctx); const t0 = s.t; await sleep(800); s = await st(); ok('…and stays stopped', s.t === t0);
await hide(false); await sleep(900); s = await st(); ok('back again: carries on', s.ctx === 'running' && s.playing && !s.paused, s.ctx + ' ' + s.id);
const ear = w => R.page.evaluate(w => window.onEars(w), w);
await ear('pause'); await sleep(500); s = await st(); ok('a call comes in: stops', s.ctx === 'suspended'); await ear('back'); await sleep(600); s = await st(); ok('call over: starts', s.ctx === 'running' && s.playing); await P(() => app.settings.open && app.back()); await sleep(500);
await ear('lost'); await sleep(900); s = await st(); ok("another app's playing: music waits, effects don't", s.ctx === 'running' && !s.playing); await ear('back'); await sleep(900); s = await st(); ok("…and comes back when it's done", s.playing);
await ear('noisy'); await sleep(500); s = await st(); ok('headphones out: stops', s.ctx === 'suspended'); await ear('back'); await sleep(400); s = await st(); ok("…and doesn't burst out of the speaker", s.ctx === 'suspended'); await P(() => app.settings.open && app.back()); await sleep(400); await R.page.mouse.click(200, 60); await sleep(700); s = await st(); ok('a touch, and it carries on', s.ctx === 'running' && s.playing, s.ctx);
// the fidgeter
const styles = await P(async () => (await import('/js/music/index.js')).styleList().map(x => x.id)); for (let i = 0; i < 24; i++) { await R.page.evaluate(async ([i, styles]) => { const { music } = await import('/js/music/index.js'); if (i % 3 === 0) music.set({ style: styles[i % styles.length] }); else music.preview(styles[(i * 3 + 1) % styles.length], ['easy', 'medium', 'hard', 'death'][i % 4]); if (i % 5 === 4) music.endPreview(); }, [i, styles]); await sleep(i % 4 ? 60 : 260); }
await sleep(3500); s = await st(); ok('24 changes in 3 seconds: one band left', s.playing && s.old <= 1 && s.ahead > 0, JSON.stringify(s));
await P(async () => { (await import('/js/music/index.js')).music.endPreview(); }); await sleep(1500);
// changing style in the middle of a panic keeps the panic going
await P(async () => { const { music } = await import('/js/music/index.js'); music.go('game'); await new Promise(r => setTimeout(r, 1500)); music.panic('chase'); }); await sleep(900);
for (const x of styles) { await R.page.evaluate(async x => { const { music } = await import('/js/music/index.js'); music.set({ style: x }); }, x); await sleep(1500); s = await st(); const d = await P(async () => (await import('/js/music/index.js')).music.deck.state); ok('switch to ' + x + ' mid-panic', s.playing && d === 'panic', s.id + ' ' + d); }
ok('no errors', !R.errors.length, R.errors.slice(0, 3).join(' | ')); await R.close?.(); console.log(bad ? bad + ' BAD' : 'good manners'); process.exit(bad ? 1 : 0);
