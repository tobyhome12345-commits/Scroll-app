// Does the music make scrolling stutter?   node tests/play/smooth.mjs [slowdown=4]
// Swipes up and down on a processor made several times slower, with the music off and then with each style's busiest track.
import { open, sleep } from './robot.mjs';
const slow = +process.argv[2] || 4, R = await open({ w: 396, h: 858, dpr: 2, settings: { mode: 'death', music: true }, opts: { act: 3 } }), p = R.page, cdp = await p.context().newCDPSession(p); await p.mouse.click(200, 60); await sleep(1500);
const styles = await p.evaluate(async () => { const m = await import('/js/music/index.js'); window.music = m.music; return m.STYLES.map(s => s.id); });
await p.evaluate(() => { window.F = []; let l = performance.now(); const f = n => { F.push(n - l); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); window.J = []; const t = music.tick.bind(music); music.tick = () => { const a = performance.now(); t(); J.push(performance.now() - a); }; clearInterval(music.timer); music.timer = setInterval(() => music.tick(), 30); });
for (const s of [null, ...styles, null]) {
  await p.evaluate(async s => { music.on = !!s; if (s) { music.style = s; music.preview(s, 'death'); music.pv && (music.pv.left = 60); } music.sync(); }, s); await sleep(1800); if (s) await p.evaluate(() => music.deck.go('panic', { kind: 'storm', at: 'beat' })); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow }); await sleep(400); await p.evaluate(() => { F.length = 0; J.length = 0; window.late = 0; window.lt = setInterval(() => { const d = music.deck; if (d && !d.stopped && d.t - music.c.currentTime < 0.02) late++; }, 25); });
  for (let i = 0; i < 5; i++) { await p.mouse.move(200, 640); await p.mouse.down(); for (let k = 1; k <= 8; k++) { await p.mouse.move(200, 640 - k * 42 * (i % 2 ? -0.4 : 0.5)); await sleep(14); } await p.mouse.up(); await sleep(420); }
  const r = await p.evaluate(() => { clearInterval(lt); const f = F.slice().sort((a, b) => a - b), j = J.slice().sort((a, b) => a - b), q = (x, k) => x.length ? +x[Math.floor((x.length - 1) * k)].toFixed(1) : 0; return { frames: f.length, usual: q(f, 0.5), slow95: q(f, 0.95), worst: q(f, 1), over34: f.filter(x => x > 34).length, tick: q(j, 0.5), tick95: q(j, 0.95), tickMax: q(j, 1), late, voices: music.deck ? music.deck.voices.length : 0 }; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); console.log((s || 'no music').padEnd(9), JSON.stringify(r));
}
console.log('errors', R.errors.length, R.errors.slice(0, 2)); process.exit(0);
