// Renders every sound to numbers, since a robot can't listen: how loud, does it
// clip, how much survives a small phone speaker, and is it unlike the others?
//   node tests/play/sound.mjs
import { open } from './robot.mjs';
const R = await open({ w: 412, h: 915, dpr: 1, level: null });
const out = await R.page.evaluate(async () => {
  const { sound } = await import('/js/audio.js'), SR = 22050, K = sound.constructor, one = async (dur, fn, tick) => {
    const real = window.AudioContext; let c; window.AudioContext = function () { c = new OfflineAudioContext(1, SR * dur, SR); return c; }; const s = new K(); Object.defineProperty(s, 'ready', { get: () => true }); s.build(); window.AudioContext = real;
    if (tick) for (let i = 1; i < dur * 12; i++) c.suspend(i / 12).then(() => { tick(s, i / 12); s.frame(1 / 12); c.resume(); }); fn(s); return (await c.startRendering()).getChannelData(0);
  };
  // 20 bands from 100 Hz to 9 kHz, 40 ms at a time.
  const bands = Array.from({ length: 20 }, (_, i) => 100 * Math.pow(90, i / 19)), look = d => {
    const L = 882, rows = []; for (let o = 0; o + L < d.length; o += L) { const r = bands.map(f => { const w = 2 * Math.PI * f / SR, k = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < L; i++) { const x = d[o + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / L)) + k * a - b; b = a; a = x; } return Math.max(0, a * a + b * b - k * a * b); }); rows.push(r); }
    let peak = 0, e = 0; for (const x of d) { peak = Math.max(peak, Math.abs(x)); } const en = rows.map(r => r.reduce((a, b) => a + b, 0)), top = Math.max(...en), on = en.filter(x => x > top * 0.02), all = rows.reduce((a, r) => r.map((x, i) => a[i] + x), bands.map(() => 0)), sum = all.reduce((a, b) => a + b, 0) || 1, small = all.reduce((a, x, i) => a + (bands[i] > 260 ? x : 0), 0) / sum;
    let sq = 0, n = 0; for (let k = 0; k < rows.length; k++) if (en[k] > top * 0.02) for (let i = 0; i < L; i++) { sq += d[k * L + i] ** 2; n++; } return { peak: +peak.toFixed(2), db: +(10 * Math.log10(sq / n)).toFixed(1), secs: +(on.length * L / SR).toFixed(1), phone: Math.round(small * 100), mark: all.map(x => Math.log10(x / sum + 1e-4)), env: en };
  };
  const res = { mood: {}, dist: {}, reveal: {}, small: {} };
  for (const m of ['home', 'bounce', 'sea', 'night', 'town', 'rain', 'juno', 'mo', 'quiet', 'act', 'title', 'dread', 'finale', 'dawn']) res.mood[m] = look(await one(8, s => s.play(m), () => {}));
  res.mood['home, all wrong'] = look(await one(8, s => s.play('home', 0.9), () => {})); res.mood['home, full panic'] = look(await one(6, s => { s.play('home', 0.5); }, (s, t) => { s.tension = Math.min(1, t / 3); s.pull = t > 3 ? 0.8 : 0; }));
  for (const d of ['loading', 'notice', 'cute', 'hands', 'rewind', 'sleepy']) res.dist[d] = look(await one(1.2, s => s.enter(d)));
  for (const r of ['stepout', 'drain', 'tear', 'blind', 'pullout', 'stop', 'wash', 'pier', 'kitchen', 'moons', 'flour', 'pancakes', 'mirror', 'flats', 'prints', 'party', 'wall', 'note', 'bed']) res.reveal[r] = look(await one(6, s => s.reveal(r, 4.5)));
  for (const [k, f] of Object.entries({ swipe: s => s.swipe(3, 1), land: s => s.land(), tap: s => s.tap(), like: s => s.like(true), grab: s => s.grab(0.5), slip: s => s.slip(), save: s => s.save(), lose: s => s.lose(1), yank: s => s.yank(1), begin: s => s.begin(), letGo: s => s.letGo(), act: s => s.act(1) })) res.small[k] = look(await one(3, f));
  return res;
});
let bad = 0; const cos = (a, b) => { const m = v => v.reduce((x, y) => x + y, 0) / v.length, A = m(a), B = m(b); let p = 0, q = 0, r = 0; a.forEach((x, i) => { p += (x - A) * (b[i] - B); q += (x - A) ** 2; r += (b[i] - B) ** 2; }); return p / Math.sqrt(q * r || 1); };
for (const g in out) { console.log('── ' + g); const k = Object.keys(out[g]); for (const n of k) { const x = out[g][n]; let near = ['', -1]; for (const o of k) if (o !== n) { const c = cos(x.mark, out[g][o].mark); if (c > near[1]) near = [o, c]; } if (x.peak > 0.98 || !(x.db > -60)) bad++; console.log(n.padEnd(18), 'peak', String(x.peak).padEnd(5), 'loud', String(x.db).padEnd(6), 'dB  lasts', String(x.secs).padEnd(4), 's  on a phone speaker', String(x.phone).padStart(3) + '%', ' closest:', near[0], near[1].toFixed(2)); } }
await R.close(); console.log(bad ? `${bad} BAD` : 'ok', R.errors);
