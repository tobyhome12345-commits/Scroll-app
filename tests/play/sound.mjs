// Listens to every sound the game can make, without a speaker: draws each one into memory and measures it.
//   node tests/play/sound.mjs
// peak = the loudest moment (1 = clipping) · loud = how loud it feels (dB) · phone = how much of it is above 200 Hz, which is all a phone speaker can do.
import { open } from './robot.mjs';
const R = await open({ opts: { act: 0 }, settings: { mode: 'easy' } });
const out = await R.page.evaluate(async () => {
  const { sound } = await import('/js/audio.js'); const lvl = await (await fetch('/data/levels/next-week.json')).json(); const Sound = sound.constructor, rows = [];
  const listen = async (name, len, fn) => {
    const s = new Sound(), O = new OfflineAudioContext(2, 24000 * len, 24000), real = window.AudioContext; window.AudioContext = function () { return O; }; s.build(); window.AudioContext = real; Object.defineProperty(s, 'ready', { get: () => true });
    fn(s, len); const b = await O.startRendering(), d = b.getChannelData(0); let pk = 0, best = 0, first = -1, end = 0; for (let i = 0; i < d.length; i += 2400) { let q = 0; for (let j = i; j < Math.min(d.length, i + 2400); j++) { q += d[j] * d[j]; pk = Math.max(pk, Math.abs(d[j])); } q = Math.sqrt(q / 2400); best = Math.max(best, q); if (q > 0.004) { if (first < 0) first = i / 24000; end = i / 24000 + 0.1; } }
    let y = 0, x0 = 0, hi = 0, all = 0; const a = Math.exp(-2 * Math.PI * 200 / 24000); for (let i = 0; i < d.length; i++) { y = a * (y + d[i] - x0); x0 = d[i]; hi += y * y; all += d[i] * d[i]; }
    rows.push({ name, peak: +pk.toFixed(2), loud: +(20 * Math.log10(best + 1e-6)).toFixed(0), from: +first.toFixed(1), to: +end.toFixed(1), phone: +Math.sqrt(hi / (all + 1e-9)).toFixed(2) });
  };
  const ids = new Set(); JSON.stringify(lvl, (k, v) => { if (v && v.enc && typeof v.enc === 'string') ids.add(v.enc); return v; });
  for (const e of Object.values(lvl.encounters || lvl.secrets || {})) ids.add(e.id || e); for (const k of Object.keys(lvl.encounters || {})) ids.add(k);
  for (const id of ids) if (typeof id === 'string') await listen('reveal ' + id, 7, s => { s.reveal(id, 4.4); });
  for (const m of ['home', 'bounce', 'sea', 'night', 'town', 'rain', 'juno', 'mo', 'quiet', 'act', 'title', 'dread', 'finale', 'dawn']) await listen('music ' + m, 12, (s, len) => { s.play(m); s.at = 0.02; while (s.at < len - 0.5) { s.beat(s.mood, 0); s.at += 60 / s.mood.bpm / 4; s.step++; } });
  for (const a of [0, 3, 4]) await listen('quiet music, act ' + a, 24, (s, len) => { s.play('home', 0.1 * a, a); s.at = 0.02; while (s.at < len - 0.5) { s.beat(s.mood, 0); s.at += 60 / s.mood.bpm / 4; s.step++; } });
  const one = { swipe: [2, 1], land: [], stop: [3], found: [], nope: [], tap: [], comment: [], like: [1], prod: ['mo', 1], heart: [1], hush1: [], yank: [1], grab: [1], save: [], slip: [], lose: [1], chalk: [], act: [1], page: [1], dive: [], wheel: [1], ding: [], bip: [1], angry: [], squeak: [1], clap: [], shake: [], rewind: [], lullaby: [0.5], blink: [], wind: [1], stick: [1], boing: [], whisk: [1], slap: [], gotcha: [], creakOnce: [], stare: [], crack: [2], lock: [2], snapString: [], tug: [], footstep: [1], steps: [], pass: [], highfive: [1], gull: [], flap: [], eek: [1], flop: [], buzz: [], crunch: [], pick: [], mumble: [20], scribble: [], rip: [], begin: [], plead: [2, 9], begOff: [], letGo: [] };
  for (const k in one) await listen(k, k === 'letGo' ? 7 : 3, s => s[k](...one[k])); for (const n of ['loading', 'notice', 'cute', 'hands', 'rewind', 'sleepy']) await listen('trick ' + n, 3, s => s.enter(n));
  for (const w of ['juno', 'fake', 'mo', 'nana.bo', 'dez.fixes.it']) await listen('voice ' + w, 3, s => s.voice(w, 'hello! how are you today?')); for (const n of [1, 4, 8]) await listen('clue ' + n, 5, s => s.clue(n, 8)); await listen('music chase', 12, (s, len) => { s.play('town'); s.run = 1; s.at = 0.02; while (s.at < len - 0.5) { s.beat(s.mood, 0); s.at += 60 / 104 / 4; s.step++; } });
  for (const p of ['soup-window', 'nana-asleep', 'nana-scarf', 'nana-chess', 'nana-jigsaw', 'bakery', 'bakery-queue', 'garage-toaster', 'garage-fan', 'garage-tug', 'laundrette', 'pier', 'lighthouse', 'rain-street', 'night-bus', 'juno-kitchen', 'juno-pancakes', 'letter-box', 'park-bench', 'roof-moons', 'washing-line', 'juno-birthday', 'juno-booth', 'mo-eye', 'juno-mirror', 'soup-door']) await listen('place ' + p, 4, s => s.place(p));
  return rows;
});
for (const r of out) { const w = []; if (r.peak > 0.98) w.push('CLIPS'); if (r.loud < -42) w.push('TOO QUIET'); if (r.loud > -6) w.push('LOUD'); if (r.phone < 0.45) w.push('MOSTLY BELOW A PHONE SPEAKER'); if (/reveal/.test(r.name) && r.to < 3.4) w.push('ENDS EARLY'); console.log(r.name.padEnd(22), 'peak', String(r.peak).padEnd(5), 'loud', String(r.loud).padEnd(4), 'sec', r.from + '-' + r.to, 'phone', r.phone, w.join(' · ')); }
await R.close();
