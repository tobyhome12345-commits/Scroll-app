// Sound effects, all made on the spot with WebAudio. No files.
// (The music lives in music/. When an effect has a tune in it, it asks the band what key they're in.)
import { cfg } from './config.js';
import { music } from './music/index.js';
import { safety } from './music/deck.js';

const N = m => 440 * Math.pow(2, (m - 69) / 12), R = Math.random;
// Tunes in here are written in D minor (or D major), then moved to fit whatever's playing.
let low = 0, high = 0; const K = m => N(m + low), KM = m => N(m + high), wrap = n => ((n % 12) + 18) % 12 - 6;
const inKey = ([t, sad]) => { low = wrap((sad ? t : t + 9) - 2); high = wrap((sad ? t + 3 : t) - 2); };
// Juno's tune. The feed only ever plays the first five notes.
const JUNO = [84, 72, 74, 76, 77], JUNO_ALL = [84, 72, 74, 76, 77, 79, 81, 77, 72, 82, 70, 72, 74];
// Weather and rooms you can hear behind a picture.
const AIR = { sea: { sea: 1 }, rain: { rain: 1 }, night: { hum: 0.6 } };

// Which little noise belongs to which picture.
const PLACES = { doorbell: 'moo', 'clock-tower': 'stuck', 'soup-window': 'purr', 'nana-asleep': 'snore', 'nana-scarf': 'needles', 'nana-chess': 'clock', 'nana-jigsaw': 'cards', bakery: 'bread', 'bakery-burnt': 'bread', 'bakery-flour': 'flap', 'bakery-queue': 'coo', 'bakery-closed': 'leaves', 'pigeon-council': 'coo', 'garage-toaster': 'toaster', 'garage-fan': 'fan', 'garage-tug': 'rope', laundrette: 'wash', 'tin-cans': 'ring', 'juno-gull': 'gull', pier: 'gull', 'pier-bench': 'boat', 'lost-board': 'flap', lighthouse: 'boat', 'harbour-dusk': 'boat', 'beach-prints': 'boat', 'bus-lost': 'boat', 'rain-street': 'drip', 'bus-stop': 'drip', 'night-bus': 'bus', 'bus-empty': 'bus', 'juno-kitchen': 'spoon', 'juno-pancakes': 'munch', 'letter-box': 'letters', 'park-bench': 'leaves', 'roof-moons': 'crickets', 'flats-night': 'crickets', 'town-blackout': 'crickets', 'washing-line': 'flap', lantern: 'rope', 'juno-birthday': 'party', 'juno-booth': 'shutter', 'juno-wall': 'cards', 'juno-drawer': 'cards', 'mo-eye': 'breath', 'juno-mirror': 'hum', 'juno-door': 'letters', gerald: 'drip', 'soup-door': 'scratch', 'your-room': 'clock' };
class Sound {
  constructor() { this.on = true; this.ctx = null; this.tension = 0; this.pull = 0; this.air = {}; this.wrong = 0; this.vol = 0.8; this.duck = 1; this.up = this.even = 1; this.run = 0; this.still = 0; }

  // Browsers only allow sound after a touch.
  unlock() { if (!this.ctx) this.build(); if (this.ctx && this.ctx.state === 'suspended' && (this.on || music.live) && !this.asleep && !document.hidden) this.ctx.resume().catch(() => {}); }
  build() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
    const c = this.ctx, gain = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 10; lim.attack.value = 0.002; const safe = safety(c); lim.connect(safe); this.master = gain(this.loud, lim); music.attach(c, safe);
    const buf = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
    // A small, soft room.
    const ir = c.createBuffer(2, c.sampleRate * 1.7, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); for (let i = 0; i < a.length; i++) a[i] = (R() * 2 - 1) * Math.pow(1 - i / a.length, 3.2) * (i < 600 ? i / 600 : 1); }
    const room = c.createConvolver(); room.buffer = ir; this.wet = gain(0.32, this.master); room.connect(this.wet); this.room = room;
    this.musicLow = c.createBiquadFilter(); this.musicLow.type = 'lowpass'; this.musicLow.frequency.value = 9000; this.musicLow.connect(this.master); this.fx = gain(cfg.sound.effects, this.master); const fs = gain(0.35, room); this.fx.connect(fs); this.dread = gain(cfg.sound.tension, this.master);
    // Tension: strings rubbing against each other. (Phone speakers can't play
    // anything below ~200 Hz, so the menace has to live in the overtones.)
    this.drone = gain(0, this.dread); const lp = this.droneLp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 4; lp.connect(this.drone); this.dr = [220, 222.4, 329.6].map(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); return o; });
    // Strain: rope and wood creaking under load.
    this.creak = gain(0, this.fx); const bp = this.creakBp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 300; bp.Q.value = 5; bp.connect(this.creak); this.loop(bp); const co = this.creakOsc = c.createOscillator(); co.type = 'sawtooth'; co.frequency.value = 40; const cg = gain(0.35, bp); co.connect(cg); co.start();
    // Weather and rooms, always running, faded in and out.
    const bed = (type, f, q) => { const g = gain(0, this.musicLow), b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(g); this.loop(b); g.f = b; return g; }; this.beds = { sea: bed('lowpass', 620, 0.4), rain: bed('highpass', 3400, 0.3), hum: gain(0, this.musicLow) }; const ho = c.createOscillator(), hf = c.createBiquadFilter(); ho.type = 'sawtooth'; ho.frequency.value = 146.8; hf.type = 'lowpass'; hf.frequency.value = 760; ho.connect(hf); hf.connect(this.beds.hum); ho.start();
  }
  loop(to) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; s.connect(to); s.start(0, R() * 1.5); }
  get loud() { return this.on ? cfg.sound.master * Math.pow(this.vol / 0.8, 1.6) : 0; }
  // Effects: on or off, and how loud (0 to 1). The music has its own.
  set(vol) { this.vol = vol; this.on = vol > 0; if (this.ctx) this.master.gain.setTargetAtTime(this.loud, this.ctx.currentTime, 0.02); if (this.on || music.live) this.unlock(); }
  sleep() { this.asleep = true; if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); }
  wake() { this.asleep = false; if (this.ctx && (this.on || music.live)) this.ctx.resume().catch(() => {}); }
  get ready() { return this.ctx && this.on && this.ctx.state === 'running'; }

  // What's in the air behind this picture: rain, the sea. (Just the weather. The music doesn't know what you're looking at.)
  play(mood, wrong = 0) { this.air = AIR[mood] || {}; this.wrong = wrong; }
  frame(dt) {
    if (!this.ctx || this.ctx.state !== 'running') return; const c = this.ctx, now = c.currentTime, T = this.tension, P = this.pull, set = (p, v, k) => p.setTargetAtTime(v, now, k);
    this.duck += (1 - this.duck) * Math.min(1, dt * 0.45); music.level(0.08, (0.3 + 0.7 * this.duck) * (this.ducked || 1)); music.frame(dt); if (this.run !== this.ran) { if (this.run && !this.ran) music.panic('chase'); else if (!this.run && music.state === 'panic' && music.kind === 'chase') music.to('calm', { at: 'bar' }); this.ran = this.run; } if (this.still !== this.stilled) { if (this.still) music.panic('freeze'); else if (music.state === 'panic' && music.kind === 'freeze') music.to('calm', { at: 'bar' }); this.stilled = this.still; }
    if (!this.on) return; inKey(music.key()); set(this.master.gain, this.loud, 0.05); this.fx.gain.value = cfg.sound.effects; this.dread.gain.value = cfg.sound.tension;
    // The strings of dread: they rub against each other, but in the right key.
    const band = music.playing ? 0.5 : 1, root = N(57 + wrap(low - 7)); set(this.drone.gain, (0.13 * Math.pow(T, 1.3) + 0.05 * P) * band, 0.09); set(this.droneLp.frequency, 430 + 760 * T + 620 * P, 0.06); set(this.dr[0].frequency, root, 0.1); set(this.dr[1].frequency, root * (1.011 + 0.04 * T + P * 0.03), 0.1); set(this.dr[2].frequency, root * 1.498 * (1 + 0.05 * T), 0.1);
    set(this.creak.gain, P > 0.02 ? 0.05 + 0.3 * P * P : 0, 0.04); set(this.creakBp.frequency, 220 + 620 * P, 0.04); set(this.creakOsc.frequency, 26 + 46 * P, 0.05);
    const w = 0.5 + 0.5 * Math.sin(now * 0.75), B = this.air, m = 0.6 * this.duck; set(this.beds.sea.gain, (B.sea || 0) * (0.05 + 0.13 * w * w) * m, 0.4); set(this.beds.sea.f.frequency, 380 + 520 * w, 0.3); set(this.beds.rain.gain, (B.rain || 0) * 0.05 * m, 0.5); set(this.beds.hum.gain, (B.hum || 0) * 0.055 * m, 0.6);
  }
  // instruments
  thumb(f, at, v, out) { this.note(f, at, 1.1, 'sine', v, out); this.note(f * 2.01, at, 0.35, 'sine', v * 0.28, out); this.note(f * 5.4, at, 0.05, 'sine', v * 0.16, out); }
  box(f, at, v, out) { this.note(f, at, 1.4, 'sine', v, out); this.note(f * 3, at, 0.5, 'sine', v * 0.22, out); this.note(f * 6.2, at, 0.12, 'sine', v * 0.1, out); }
  pad(f, at, len, v, out = this.fx) { const c = this.ctx; for (const [d, x, y] of f < 420 ? [[-5, 1, 0.85], [6, 1, 0.85], [2, 2, 0.6]] : [[-5, 1, 1], [6, 1, 1]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f * x; o.detune.value = d * (1 + this.wrong * 2); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * y, at + len * 0.35); g.gain.linearRampToValueAtTime(0, at + len); o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.05); } }
  breath(f, at, v, out) { this.hiss(at, 0.7, f * 2, v * 1.6, out, 14); this.note(f, at, 0.9, 'triangle', v, out, f * 0.985); }
  bird(at, v, out = this.fx) { const f = 2300 + R() * 900; for (let i = 0; i < 2 + R() * 3; i++) this.note(f * (1 + (i % 2) * 0.16), at + i * 0.09, 0.07, 'sine', v, out, f * 1.3); }
  note(f, at, len, type, vol, out, slide) { if (f < 175 && vol > 0.07) this.note(f * 3, at, len * 0.7, 'triangle', vol * 0.26, out, slide && slide * 3); const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * this.up, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, at + len); o.connect(g); g.connect(out || this.fx); o.start(at); o.stop(at + len + 0.03); }
  // (Noise squeezed through a narrow filter comes out far quieter than asked, so make up for it.)
  hiss(at, len, freq, vol, out, q = 1, slide, swell) { vol *= Math.max(1, Math.min(3.2, 0.42 * Math.sqrt(15000 * q / freq))); const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, at); if (slide) f.frequency.exponentialRampToValueAtTime(slide, at + len); f.Q.value = q; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * this.up, at + (swell ? len * swell : Math.min(0.02, len / 4))); g.gain.exponentialRampToValueAtTime(0.0006, at + len); s.connect(f); f.connect(g); g.connect(out || this.fx); s.start(at, R() * 1.5); s.stop(at + len + 0.05); }
  // little materials, used by the reveals
  thud(t, v = 0.6, f = 90) { this.note(f, t, 0.2, 'sine', v * 0.62, null, f * 0.45); this.note(f * 4.6, t, 0.1, 'triangle', v * 0.66, null, f * 2.6); this.hiss(t, 0.06, 420, v * 0.5, null, 1); }
  wood(t, v = 0.35, f = 260) { this.note(f, t, 0.07, 'triangle', v, null, f * 0.7); this.note(f * 2.7, t, 0.03, 'square', v * 0.12); this.hiss(t, 0.04, 1500, v * 0.5, null, 2); }
  paper(t, len, v = 0.2, up = 1) { const n = Math.max(3, Math.round(len * 34)); for (let i = 0; i < n; i++) this.hiss(t + i / n * len + R() * 0.01, 0.035, (1500 + 2600 * (up ? i / n : 1 - i / n)) * (0.8 + R() * 0.4), v * (0.5 + R() * 0.6), null, 1.6); }
  down3(t, gap = 0.3, v = 0.16) { if (this.cue('shadow', t)) return; [74, 72, 69].forEach((n, i) => { this.breath(K(n), t + i * gap, v * 0.7); this.thumb(K(n), t + i * gap, v); }); }
  warm(t, v = 0.05, chord = [50, 57, 62, 65, 69]) { if (this.cue('', t)) return; const k = chord.includes(66) ? KM : K; for (const n of chord) this.pad(k(n), t, 3.4, v, this.fx); }
  tune(f, t, v) { if (!this.cue('juno', t)) this.box(f, t, v); }
  // While a secret's coming out, the band takes the tune: this just says who it belongs to, and when.
  cue(who, t) { const q = this.queue; if (!q) return false; q.t = Math.min(q.t, t); if (who === 'juno' || who && !q.who) q.who = who; return true; }

  // ── one-shots ────────────────────────────────────────
  // (up: small sounds that a phone speaker would swallow get a push.)
  fxAt(fn, up = 1) { if (!this.ready) return; inKey(music.key()); this.up = up * this.even; fn(this.ctx.currentTime + 0.002); this.up = 1; }
  swipe(speed, dir) { this.fxAt(t => { const v = Math.min(1, 0.35 + speed * 0.16); this.hiss(t, 0.18, dir > 0 ? 700 : 1500, 0.7 * v, null, 1.2, dir > 0 ? 2300 : 600); }); }
  land() { this.fxAt(t => { this.note(430, t, 0.07, 'triangle', 0.5, null, 210); this.hiss(t, 0.02, 2600, 0.36); }, 2); }
  // The four stops of the difficulty slider: a knock that gets lower and less friendly.
  stop(n) { this.fxAt(t => { this.wood(t, 0.5, [520, 440, 330, 210][n]); if (n > 1) this.note([0, 0, 98, 65][n], t, 0.5 + n * 0.2, 'triangle', 0.35 + 0.1 * n, null, [0, 0, 92, 52][n]); if (n > 2) this.hiss(t + 0.03, 0.5, 700, 0.3, null, 3, 200); }); }
  // A right guess: one low, certain knock. A wrong one: two flat ones and a scribble.
  found() { music.found(); this.fxAt(t => { this.note(110, t, 0.5, 'triangle', 0.85, null, 82); this.wood(t, 0.7, 260); this.hiss(t, 0.05, 900, 0.5); }); }
  nope() { this.fxAt(t => { this.wood(t, 0.7, 190); this.wood(t + 0.09, 0.6, 160); this.hiss(t + 0.02, 0.07, 1900, 0.5); this.hiss(t + 0.12, 0.09, 1500, 0.5); this.note(155, t, 0.2, 'triangle', 0.35, null, 116); }); }
  // A paper tab running along its slot, and stopping.
  slide(on) { this.fxAt(t => { this.hiss(t, 0.09, on ? 1500 : 2600, 0.2, null, 1.6, on ? 3000 : 1300); this.wood(t + 0.08, 0.42, on ? 560 : 380); }, 2); }
  // A lamp switch. And a cardboard letter, flicked: each one's got its own note.
  click(on) { this.fxAt(t => { this.wood(t, 0.4, on ? 900 : 640); this.hiss(t, 0.015, 3200, 0.3); }, 2); }
  ting(i) { this.fxAt(t => { this.wood(t, 0.22, 420 + i * 24); this.box(K([62, 65, 69, 72, 74, 74, 77, 81, 84, 86, 89][i % 11]), t + 0.01, 0.16); }, 1.6); }
  // Everything getting put away (or pulled back out).
  shuffle(neat) { this.fxAt(t => { for (let i = 0; i < 4; i++) { const n = neat ? i : 3 - i; this.paper(t + i * 0.08, 0.05, 0.2, neat); this.wood(t + 0.04 + i * 0.08, 0.3, 280 + n * 70); } }); }
  // Folded card, opening. A bee. And everything going quiet.
  // A shop sign on two chains: a rattle, a knock, a bit of a swing.
  sign(v = 1) { this.fxAt(t => { for (let i = 0; i < 6; i++) this.note(1500 + R() * 1400, t + i * 0.034, 0.06, 'triangle', 0.05 * v, null, 1100); this.wood(t + 0.2, 0.5 * v, 230); this.wood(t + 0.33, 0.24 * v, 260); this.note(1900, t + 0.21, 0.24, 'sine', 0.03 * v); }); }
  // One strip, off a pad.
  paper0() { this.fxAt(t => { this.paper(t, 0.16, 0.4); this.paper(t + 0.12, 0.1, 0.2); }); }
  unfold() { this.fxAt(t => { for (let i = 0; i < 3; i++) { this.paper(t + i * 0.075, 0.05, 0.14 + i * 0.05); this.wood(t + i * 0.075, 0.16, 300 + i * 60); } }); }
  bee() { this.fxAt(t => { for (let i = 0; i < 9; i++) this.note(196 + (i % 2) * 14, t + i * 0.05, 0.055, 'sawtooth', 0.1); }); }
  hushed() { this.fxAt(t => { this.hiss(t, 0.7, 1800, 0.16, null, 1.2, 300, 0.2); [74, 69, 62].forEach((n, i) => this.box(K(n), t + i * 0.16, 0.13)); }); }
  tap() { this.fxAt(t => this.wood(t, 0.5, 440), 2.4); }
  comment() { this.fxAt(t => { this.note(660 + R() * 80, t, 0.06, 'sine', 0.12, null, 880); this.hiss(t, 0.02, 4200, 0.08); }, 6); }
  like(on) { this.fxAt(t => { this.note(on ? 520 : 420, t, 0.1, 'triangle', 0.34, null, on ? 940 : 250); if (on) this.box(1174, t + 0.07, 0.2); }); }
  // Somebody's been prodded. Everyone squeaks their own way. The Juno in the feed is cardboard: tok.
  prod(who, n) { this.fxAt(t => {
    const N1 = (f, d, l, v, to, w = 'triangle') => this.note(f, t + d, l, w, v, null, to), W1 = (d, f, v) => this.wood(t + d, v, f), up = 1 + (n % 3) * 0.09; if (who !== 'juno' && who !== 'shadow') this.hiss(t, 0.03, 1200, 0.12, null, 2);
    ({
      soup: () => { for (let i = 0; i < 5; i++) N1(430 * up, i * 0.03, 0.028, 0.16, 520 * up); N1(560 * up, 0.16, 0.2, 0.2, 800 * up); },
      mo: () => { N1(700 * up, 0, 0.08, 0.26, 1300); N1(980 * up, 0.1, 0.1, 0.2, 1700); },
      pell: () => { N1(150 * up, 0, 0.13, 0.34, 215); N1(140 * up, 0.17, 0.15, 0.3, 190); },
      nana: () => { N1(410 * up, 0, 0.26, 0.24, 640); N1(820 * up, 0.02, 0.2, 0.06, 1280, 'sine'); },
      dez: () => { N1(230 * up, 0, 0.07, 0.3, 480); N1(460 * up, 0.1, 0.09, 0.22, 330); },
      marguerite: () => { N1(205 * up, 0, 0.24, 0.26, 150); this.hiss(t + 0.02, 0.16, 500, 0.14, null, 1.5, 260); },
      pigeon: () => { for (let i = 0; i < 8; i++) N1((350 + (i % 2) * 28) * up, i * 0.035, 0.04, 0.2, 0, 'sine'); },
      gull: () => { N1(1050 * up, 0, 0.2, 0.13, 690, 'sawtooth'); },
      gerald: () => { for (let i = 0; i < 6; i++) this.hiss(t + i * 0.05, 0.06, 2700 + R() * 1300, 0.2, null, 1.6); },
      shadow: () => { this.hiss(t, 0.34, 3600, 0.26, null, 1.6, 2500, 0.3); },
      juno: () => { W1(0, 640, 0.5); if (n % 3 === 1) W1(0.13, 600, 0.4); this.hiss(t, 0.05, 900, 0.16, null, 3); } }[who] || (() => this.thumb(K(62), t, 0.2)))(); }, 3); }
  heart(k) { this.fxAt(t => { for (const [d, f, v] of [[0, 62, 1], [0.13, 54, 0.7]]) { this.note(f, t + d, 0.18, 'sine', 0.6 * k * v, this.dread, 34); this.note(f * 4, t + d, 0.07, 'triangle', 0.3 * k * v, this.dread, f * 2); this.hiss(t + d, 0.045, 320, 0.3 * k * v, this.dread, 1.2, 140); } }); }
  hush1() { this.fxAt(t => this.hiss(t, 0.55, 400, 0.12, this.dread, 2, 3400, 0.85)); }
  yank(k) { this.fxAt(t => { this.note(330, t, 0.2, 'sawtooth', 0.3 * k, null, 130); this.hiss(t, 0.18, 1100, 0.7 * k, null, 2, 360); }); }
  grab(k = 0) { this.fxAt(t => { this.note(270 - 60 * k, t, 0.08 + 0.09 * k, 'triangle', 0.5 + 0.25 * k, null, 440); this.hiss(t, 0.05 + 0.05 * k, 1300, 0.5 + 0.3 * k); }); }
  save() { this.fxAt(t => { this.note(290, t, 0.13, 'triangle', 0.4, null, 560); this.note(700, t + 0.09, 0.2, 'triangle', 0.3, null, 840); }); }
  slip() { this.fxAt(t => { this.hiss(t, 0.24, 2600, 0.9, null, 5, 800); this.note(760, t, 0.2, 'triangle', 0.2, null, 380); }); }
  lose(way) { this.fxAt(t => { this.hiss(t, 0.34, way < 0 ? 2500 : 380, 0.34, null, 1.6, way < 0 ? 380 : 2500); this.note(520, t + 0.02, 0.32, 'triangle', 0.34, null, 130); this.note(247, t + 0.3, 0.12, 'square', 0.05, null, 196); this.thud(t + 0.34, 0.6, 96); }); }
  chalk() { this.fxAt(t => { for (let i = 0; i < 4; i++) this.hiss(t + i * 0.12, 0.075, 2300 + R() * 1600, 0.13, null, 5); }, 2.4); }
  type() { this.fxAt(t => this.note(1100 + R() * 200, t, 0.018, 'square', 0.022)); }
  act(n) { if (music.playing) { this.fxAt(t => this.paper(t, 0.2, 0.09)); return; } this.fxAt(t => { this.note(73.4, t, 2.6, 'sine', 0.4, null, 72); this.warm(t, 0.03, [50, 57, 62 - (n > 1 ? 1 : 0), 65]); this.box(K(74 - n * 2), t + 0.1, 0.16); this.box(K(69 - n * 2), t + 0.7, 0.13); }); }
  page(n) { this.fxAt(t => { this.paper(t, 0.16, 0.07); this.box(K([62, 65, 69, 74][n % 4]), t + 0.12, 0.12); }); }
  dive() { this.duck = 0.3; this.fxAt(t => { this.hiss(t, 0.85, 240, 0.34, null, 1, 3600, 0.8); this.note(110, t, 0.8, 'sine', 0.3, null, 440); this.thud(t + 0.8, 0.5); }); }

  // ── the distractions, each with its own voice ────────
  enter(name) { this.duck = Math.min(this.duck, 0.6); this.fxAt(t => { ({
    loading: () => { [0, 0.09, 0.18].forEach((d, i) => this.note(520 + i * 130, t + d, 0.07, 'triangle', 0.42)); this.hiss(t, 0.24, 900, 0.3, null, 2, 2000); },
    notice: () => { this.note(210, t, 0.35, 'triangle', 0.4, null, 520); for (let i = 0; i < 6; i++) this.note(620 - i * 34, t + 0.12 + i * 0.055, 0.06, 'triangle', 0.36 * (1 - i / 7)); this.wood(t + 0.1, 0.55, 380); },
    cute: () => { this.note(500, t, 0.1, 'triangle', 0.5, null, 1100); this.note(1200, t + 0.11, 0.16, 'sine', 0.42, null, 1800); this.note(1500, t + 0.3, 0.12, 'sine', 0.3, null, 1900); },
    hands: () => { this.hiss(t, 0.45, 500, 0.46, null, 1.3, 1800, 0.7); this.note(240, t, 0.42, 'sawtooth', 0.14, null, 500); this.wood(t + 0.42, 0.6, 330); this.wood(t + 0.5, 0.6, 300); },
    rewind: () => { for (let i = 0; i < 16; i++) this.note(1500 - i * 60, t + i * 0.032, 0.036, 'square', 0.24); this.hiss(t, 0.52, 3000, 0.42, null, 3, 700); },
    sleepy: () => { [81, 77, 74].forEach((n, i) => this.box(K(n), t + i * 0.24, 0.24)); },
  })[name]?.(); }); }
  wheel(k) { this.fxAt(t => { this.note(k > 0.5 ? 1500 : 1050 + R() * 60, t, 0.07, 'sine', 0.05 + k * 0.04, null, k > 0.5 ? 2100 : 1250); this.wood(t + 0.05, 0.07 + 0.1 * k, 300); }); }
  star(i) { this.fxAt(t => { this.box(K([72, 74, 76, 79, 81, 84, 86, 88][i % 8]), t, 0.13); }); }
  ding() { this.fxAt(t => { this.box(K(84), t, 0.15); this.box(K(88), t + 0.1, 0.13); }); }
  bip(up) { this.fxAt(t => this.note(up ? 620 : 540, t, 0.08, 'triangle', 0.12, null, up ? 920 : 760), 9); }
  angry() { this.fxAt(t => { for (let i = 0; i < 4; i++) this.note(320 - i * 34, t + i * 0.06, 0.07, 'square', 0.08); }); }
  squeak(sad) { this.fxAt(t => { const f = 900 + R() * 380; if (sad) this.note(f, t, 0.26, 'sine', 0.12, null, f * 0.55); else { this.note(f, t, 0.1, 'sine', 0.13, null, f * 1.6); this.note(f * 1.35, t + 0.12, 0.12, 'sine', 0.12, null, f * 1.9); } }, 4.5); }
  clap() { this.fxAt(t => { this.hiss(t, 0.05, 1300, 0.4, null, 0.8); this.thud(t, 0.3, 150); this.note(700, t + 0.03, 0.09, 'sine', 0.07, null, 980); }, 1.3); }
  shake() { this.fxAt(t => { for (let i = 0; i < 6; i++) this.note(900 + (i % 2) * 260, t + i * 0.045, 0.045, 'triangle', 0.09); this.note(980, t + 0.1, 0.4, 'sine', 0.1, null, 420); }); }
  rewind() { this.fxAt(t => { for (let i = 0; i < 7; i++) this.note(900 + i * 110 + R() * 60, t + i * 0.04, 0.03, 'square', 0.024); }, 6); }
  lullaby(k) { this.lu = (this.lu || 0) + 1; const n = [74, 72, 69, 72, 74, 74, 69, null][this.lu % 8]; if (n) this.fxAt(t => { this.box(K(n - k * 2.4), t, 0.1 + 0.06 * k); }); }
  // ── every place has its own little noises ───────────
  // Quiet ones, now and then, while you're just looking. Nothing here means anything: it's only a cat.
  place(scene) {
    const p = PLACES[scene]; if (!p || this.still) return false; const c = this.ctx, k = 1 - this.wrong * 0.35;
    this.fxAt(t => { const n = (f, d, len, v, to, w = 'triangle') => this.note(f * (1 - this.wrong * 0.06), t + d, len, w, v * k, null, to), h = (d, len, f, v, q = 1, to, sw) => this.hiss(t + d, len, f, v * k, null, q, to, sw), w = (d, f, v = 0.16) => this.wood(t + d, v * k, f); ({
      purr: () => { for (let i = 0; i < 26; i++) h(i * 0.043, 0.026, i % 13 < 7 ? 420 : 340, 0.27, 2.4); },
      snore: () => { h(0, 0.8, 300, 0.2, 2.6, 520, 0.7); n(760, 1.05, 0.42, 0.075, 470, 'sine'); },
      needles: () => { for (let i = 0; i < 6; i++) w(i * 0.17 + (i % 2) * 0.03, i % 2 ? 1650 : 1980, 0.12); },
      moo: () => { w(0, 520, 0.12); n(172, 0.1, 0.85, 0.13, 128, 'sawtooth'); n(344, 0.12, 0.6, 0.04, 262, 'sine'); },
      stuck: () => { for (let i = 0; i < 3; i++) { w(i * 0.62, 460, 0.16); w(i * 0.62 + 0.1, 390, 0.1); } n(196, 1.9, 1, 0.06, 0, 'sine'); },
      clock: () => { for (let i = 0; i < 4; i++) w(i * 0.5, i % 2 ? 620 : 820, 0.15); },
      bread: () => { for (let i = 0; i < 8; i++) h(R() * 0.9, 0.014, 3200 + R() * 2400, 0.2, 5); n(220, 1, 0.16, 0.09, 262); n(262, 1.18, 0.2, 0.08, 208); },
      coo: () => { for (const [d, f, l] of [[0, 330, 0.16], [0.2, 392, 0.34], [0.6, 330, 0.2]]) for (let i = 0; i < l / 0.04; i++) n(f + (i % 2) * 26, d + i * 0.04, 0.045, 0.12, 0, 'sine'); },
      toaster: () => { w(0, 300, 0.25); n(330, 0.02, 0.22, 0.13, 1180); w(0.52, 210, 0.14); },
      fan: () => { for (let i = 0; i < 7; i++) h(i * 0.2, 0.15, 620, 0.13, 1.6, 980, 0.5); w(1.42, 540, 0.08); },
      rope: () => { for (let i = 0; i < 6; i++) n(210 + i * 13, i * 0.055, 0.05, 0.05, 0, 'sawtooth'); h(0, 0.35, 700, 0.08, 2.4); n(520, 0.5, 0.2, 0.1, 380); },
      wash: () => { for (let i = 0; i < 3; i++) { h(i * 0.55, 0.42, 380, 0.15, 1.2, 900, 0.5); w(i * 0.55 + 0.4, 330, 0.13); } n(2100, 1.3, 0.03, 0.05, 0, 'sine'); },
      gull: () => { for (let i = 0; i < 3; i++) n(980 + i * 40, i * 0.19, 0.15, 0.12, 690, 'sawtooth'); },
      boat: () => { n(196, 0, 0.7, 0.1, 185); n(1568, 0.9, 0.7, 0.05, 0, 'sine'); h(0.2, 0.9, 480, 0.12, 0.9, 260, 0.5); },
      drip: () => { for (const [d, f] of [[0, 900], [0.34, 1150], [0.5, 820], [0.97, 1020]]) n(f, d, 0.05, 0.13, f * 1.6, 'sine'); },
      bus: () => { for (let i = 0; i < 9; i++) h(i * 0.09, 0.05, 300, 0.2, 2); this.box(1318, t + 0.95, 0.09); },
      spoon: () => { for (let i = 0; i < 5; i++) n(2350 + (i % 3) * 210, i * 0.13, 0.11, 0.05, 0, 'sine'); w(0.8, 460, 0.13); },
      letters: () => { w(0, 520, 0.2); h(0.05, 0.12, 1900, 0.2, 1.4, 900); w(0.24, 300, 0.2); },
      leaves: () => { for (let i = 0; i < 9; i++) h(i * 0.08 + R() * 0.04, 0.08, 2600 + R() * 1500, 0.1, 1.6); this.bird(t + 0.9, 0.05); },
      crickets: () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) n(4100, j * 0.42 + i * 0.045, 0.028, 0.085, 0, 'sine'); },
      flap: () => { h(0, 0.12, 700, 0.18, 1, 1300); h(0.2, 0.1, 600, 0.13, 1, 1000); w(0.5, 1300, 0.07); },
      party: () => { n(310, 0, 0.34, 0.09, 460, 'sawtooth'); h(0.45, 0.05, 1800, 0.2); n(700, 0.7, 0.12, 0.07, 1100, 'sine'); },
      shutter: () => { w(0, 700, 0.18); h(0.03, 0.05, 2600, 0.22, 3); h(0.4, 0.4, 1500, 0.1, 6, 2300, 0.5); },
      cards: () => { for (let i = 0; i < 4; i++) { h(i * 0.11, 0.04, 1500, 0.18, 1.3); w(i * 0.11, 560 + i * 60, 0.09); } },
      breath: () => { h(0, 1.1, 340, 0.2, 2.2, 620, 0.6); h(1.3, 1.1, 600, 0.17, 2.2, 300, 0.4); },
      hum: () => { for (let i = 0; i < 5; i++) n(K(JUNO_ALL[i]) / 2, i * 0.26, 0.2, 0.09, 0, 'sine'); },
      munch: () => { for (let i = 0; i < 4; i++) h(i * 0.22, 0.07, 1300 + R() * 500, 0.24, 1.4); },
      ring: () => { for (const d of [0, 0.42]) for (let i = 0; i < 9; i++) n(i % 2 ? 1390 : 1170, d + i * 0.034, 0.032, 0.1, 0, 'triangle'); h(0.95, 0.12, 1400, 0.12, 6); },
      scratch: () => { for (let i = 0; i < 5; i++) h(i * 0.13, 0.08, 1500, 0.17, 2.4, 1100); n(620, 0.95, 0.26, 0.1, 440); } })[p](); }, 1.5); return true;
  }
  blink() { this.fxAt(t => { this.note(480, t, 0.08, 'triangle', 0.14, null, 960); this.hiss(t, 0.05, 2500, 0.08); }, 6); }

  // ── hands on: peeling, winding, running, hiding ─────
  // Tape under your thumb. dir 0 = it stops.
  wind(dir) { this.fxAt(t => { if (!dir) { this.wood(t, 0.3, 300); this.note(500, t, 0.14, 'sine', 0.1, null, 190); return; } const f = dir > 0 ? 900 : 640; this.note(f + R() * 220, t, 0.028, 'square', 0.035, null, f * 0.8); this.hiss(t, 0.02, dir > 0 ? 3400 : 2200, 0.16, null, 4); }, 9); }
  // k: 0 thumb down, 0.4 coming away, 1 off it comes
  snap() { this.fxAt(t => { this.hiss(t, 0.03, 2600, 0.5, null, 2, 1400); this.note(900, t, 0.04, 'square', 0.12, null, 500); this.hiss(t + 0.09, 0.05, 1500, 0.42, null, 1.6, 900); }); }
  stick(k) { this.fxAt(t => { if (k >= 1) { this.paper(t, 0.12, 0.34); this.hiss(t, 0.12, 900, 0.5, null, 1.4, 3600); this.note(300, t + 0.08, 0.1, 'triangle', 0.3, null, 720); } else if (k > 0) this.hiss(t, 0.05, 1700 + R() * 900, 0.24, null, 4); else { this.wood(t, 0.25, 330); this.hiss(t, 0.03, 2400, 0.2); } }); }
  boing() { this.fxAt(t => { for (let i = 0; i < 3; i++) this.note(300 - i * 40, t + i * 0.09, 0.09, 'triangle', 0.24 - i * 0.07, null, 520 - i * 90); }); }
  whisk(k = 1) { this.fxAt(t => this.hiss(t, 0.2, 700, 0.34 * k, null, 1.3, 2800, 0.5)); }
  slap() { this.fxAt(t => { this.hiss(t, 0.05, 1500, 0.6, null, 0.8); this.thud(t, 0.45, 170); this.wood(t + 0.01, 0.4, 420); }); }
  gotcha() { this.fxAt(t => { [440, 660, 880].forEach((f, i) => this.note(f, t + i * 0.05, 0.16, 'square', 0.09, null, f * 1.12)); this.thud(t, 0.6, 120); }); }
  creakOnce() { this.fxAt(t => { for (let i = 0; i < 7; i++) this.note(180 + i * 16 + R() * 14, t + i * 0.045, 0.05, 'sawtooth', 0.075); this.hiss(t, 0.3, 700, 0.12, null, 5, 1100); }, 2.6); }
  stare() { this.fxAt(t => { this.note(233, t, 0.9, 'triangle', 0.2, null, 226); this.note(247, t, 0.9, 'triangle', 0.16, null, 252); this.thud(t, 0.35, 90); }); }
  crack(n = 1) { this.fxAt(t => { for (let i = 0; i < 5 + n * 2; i++) this.hiss(t + i * 0.022 + R() * 0.02, 0.03, 2600 + R() * 2600, 0.42, null, 5); this.wood(t, 0.6, 620 - n * 60); this.note(1300 + n * 160, t + 0.05, 0.5, 'sine', 0.06); }); }
  lock(n) { this.fxAt(t => { this.wood(t, 0.4, 520); this.box(K([62, 65, 69, 72, 74, 77][Math.min(5, n)]), t + 0.05, 0.2); }); }
  snapString() { this.fxAt(t => { this.note(880, t, 0.3, 'triangle', 0.4, null, 170); this.note(1320, t, 0.18, 'sawtooth', 0.09, null, 330); this.hiss(t, 0.05, 3200, 0.4); }); }
  tug() { this.fxAt(t => { this.note(392, t, 0.4, 'triangle', 0.26, null, 440); this.note(784, t, 0.2, 'sine', 0.09, null, 900); }, 1.8); }
  footstep(n) { this.fxAt(t => { this.wood(t, 0.2, n % 2 ? 250 : 215); this.hiss(t, 0.04, 800, 0.14); }, 3.2); }
  steps() { this.fxAt(t => { for (let i = 0; i < 4; i++) this.wood(t + i * 0.09, 0.3, 240 + (i % 2) * 40); }); }
  pass() { this.fxAt(t => this.hiss(t, 0.09, 1300, 0.12, null, 1, 700), 9); }
  highfive(high) { this.fxAt(t => { this.hiss(t, 0.06, 1500, 0.7, null, 0.7); this.thud(t, 0.45, 180); this.note(K(high ? 84 : 72), t + 0.02, 0.3, 'triangle', 0.24); this.box(K(high ? 84 : 72), t + 0.02, 0.12); }); }
  gull() { this.fxAt(t => { for (let i = 0; i < 3; i++) this.note(1050 + R() * 90, t + i * 0.17, 0.15, 'sawtooth', 0.09, null, 700); this.hiss(t, 0.5, 800, 0.18, null, 1, 1600, 0.6); }); }
  flap() { this.fxAt(t => { this.hiss(t, 0.09, 600, 0.26, null, 1, 1200); this.hiss(t + 0.11, 0.08, 500, 0.18, null, 1, 900); }, 2); }
  eek(big) { this.fxAt(t => { this.note(big ? 760 : 880, t, big ? 0.5 : 0.16, 'triangle', big ? 0.4 : 0.22, null, big ? 1500 : 1240); if (big) this.note(765, t + 0.03, 0.45, 'square', 0.05, null, 1480); }); }
  flop() { this.fxAt(t => { this.hiss(t, 0.16, 500, 0.4, null, 0.8, 200); this.thud(t + 0.12, 0.5, 130); this.wood(t + 0.13, 0.4, 200); }); }
  // Somebody else's phone on a wooden bench.
  buzz() { this.fxAt(t => { for (const d of [0, 0.32]) { for (let i = 0; i < 6; i++) this.note(150, t + d + i * 0.035, 0.03, 'sawtooth', 0.2); this.hiss(t + d, 0.22, 340, 0.3, null, 3); } }); }
  crunch() { this.fxAt(t => { for (let i = 0; i < 5; i++) this.hiss(t + i * 0.075, 0.05, 1900 + R() * 1200, 0.5, null, 1.4); }); }
  pick() { this.fxAt(t => { this.wood(t, 0.5, 240); this.note(440, t + 0.04, 0.22, 'triangle', 0.24, null, 660); }); }
  // Everybody talks in their own way. Juno wanders about, a bit like her tune. The fake
  // one says the same two notes, exactly as far apart, and can't help squeaking at the end.
  voice(who, text = '', o = {}) {
    this.fxAt(t => {
      const c = this.ctx; let out = this.fx; if (o.tin) { const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 2.4; g.gain.value = 2.2; f.connect(g); g.connect(this.fx); out = f; } else if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; p.connect(this.fx); out = p; } if (o.wait) t += o.wait;
      const n = Math.max(2, Math.min(o.max || 9, Math.round(text.length / 4.2))), loud = /!/.test(text), ask = /\?\s*$/.test(text), W = this.wrong;
      if (who === 'juno') { let x = t; for (let i = 0; i < n; i++) { const f = N(JUNO_ALL[(i + text.length) % 13] - 12) * (1 + (R() - 0.5) * 0.03), l = 0.07 + R() * 0.05; this.note(f, x, l, 'triangle', 0.24, out, f * (ask && i > n - 3 ? 1.22 : 0.94)); this.note(f * 2.02, x, l * 0.6, 'sine', 0.06, out); x += l + 0.012 + (R() < 0.2 ? 0.07 : 0); } }
      else if (who === 'fake') { for (let i = 0; i < n; i++) { const f = N(i % 2 ? 60 : 63); this.note(f, t + i * 0.09, 0.07, 'triangle', 0.22, out, f); this.note(f * 3, t + i * 0.09, 0.05, 'square', 0.02, out); } if (!o.sly) { const e = t + n * 0.09 + 0.03; this.note(1250, e, 0.09, 'sine', 0.2, out, 1980); } }
      else if (who === 'mo') { const g = 0.062 - 0.014 * W; for (let i = 0; i < n; i++) { const f = 560 * (1 + 0.28 * ((i * 5 + text.length) % 4) / 3) * (1 + (R() - 0.5) * W * 0.5), e = i === n - 1; this.note(f, t + i * g, g * 1.05, 'triangle', 0.24, out, f * (e ? (loud ? 1.9 : ask ? 1.5 : 0.7) : 1.12)); if (i % 2 === 0) this.note(f * 2, t + i * g, g * 0.8, 'sine', 0.1, out); } }
      else { let h = 7; for (const q of who) h = (h * 31 + q.charCodeAt(0)) % 211; const b = 210 + h * 1.5, m = Math.min(4, n); for (let i = 0; i < m; i++) { const f = b * [1, 1.19, 0.94, 1.06][(i + h) % 4]; this.note(f, t + i * 0.075, 0.07, 'triangle', 0.2, out, f * 0.96); this.note(f * 2, t + i * 0.075, 0.04, 'sine', 0.07, out); } }
    }, 1.7);
  }
  // Each big clue adds a note to a tune the feed never finishes. All eight, and it's finished.
  clue(n, all) { this.fxAt(t => { for (let i = 0; i < n; i++) this.tune(K(JUNO_ALL[i]), t + 0.5 + i * 0.17, i === n - 1 ? 0.24 : 0.13); if (n >= all) { [81, 84, 89].forEach((m, i) => this.box(K(m), t + 0.5 + (n + i) * 0.17, 0.2)); this.warm(t + 0.5 + n * 0.17, 0.05, [53, 57, 60, 65, 69]); } }); }
  mumble(n) { this.fxAt(t => { for (let i = 0; i < Math.min(9, 2 + n / 7); i++) this.note(430 + ((i * 7 + n) % 5) * 46, t + i * 0.085, 0.075, 'triangle', 0.15, null, 400 + ((i * 5 + n) % 4) * 60); }); }
  scribble() { this.fxAt(t => { for (let i = 0; i < 9; i++) this.hiss(t + i * 0.055, 0.045, i % 2 ? 3300 : 2500, 0.2, null, 4); this.box(K(74), t + 0.55, 0.13); this.box(K(81), t + 0.66, 0.12); }); }
  rip() { this.fxAt(t => { this.paper(t, 0.16, 0.36); this.wood(t + 0.12, 0.3, 380); }); }

  // ── the last post ────────────────────────────────────
  begin() { this.fxAt(t => { this.note(520, t, 0.7, 'triangle', 0.24, null, 190); this.hiss(t, 0.8, 1800, 0.3, null, 1.5, 240); }); }
  plead(n, of) { this.fxAt(t => { const k = 1 - n / of, f = 520 + 160 * k; [0, 0.13, 0.26].slice(0, 1 + Math.round(k * 2)).forEach((d, i) => this.note(f * (1 - i * 0.12), t + d, 0.16, 'triangle', 0.05 + 0.16 * k, null, f * (0.8 - i * 0.1))); this.note(K(50), t, 0.9, 'sine', 0.12); }); }
  finger(n) { this.fxAt(t => { this.wood(t, 0.34, 330 + n * 22); this.thumb(K([62, 64, 65, 67, 69, 70, 72, 74, 76, 77][n - 1]), t, 0.07 + n * 0.006); }); }
  begOff() { this.duck = 1; this.fxAt(t => { for (let i = 0; i < 6; i++) this.note(440 + i * 120, t + i * 0.03, 0.08, 'square', 0.07); this.thud(t, 0.5); }); }
  letGo() { this.fxAt(t => { this.note(K(76), t, 0.5, 'sine', 0.08, null, K(64)); if (music.playing) return; this.down3(t + 0.9, 0.5, 0.15); this.warm(t + 2.4, 0.04, [50, 57, 62, 66, 69]); }); }

  // ── reveals: every one is its own little scene ───────
  reveal(id, len) {
    const c = this.ctx, live = c && music.playing && music.inGame, t0 = c ? c.currentTime : 0, name = SAME[id] || id; this.duck = live ? 1 : 0.12; const q = this.queue = live ? { t: t0 + len * 0.72, who: null } : null; if (q) q.t = Infinity;
    this.fxAt(t => { const a = k => t + k * len, S = SCENES[name]; if (S) S(this, a, len); else this.down3(a(0.5)); }); this.queue = null;
    if (q) music.cue(q.who || WHO[name] || 'feed', (q.t === Infinity ? t0 + len * 0.72 : q.t) - t0);
  }
}
const count = (n, fn) => { for (let i = 0; i < n; i++) fn(i, i / n); };
const SAME = { date: 'dates', board: 'board', bench: 'bench', found: 'busted', 'b-comment': 'typing', calls: 'calls', photo: 'pier', mirror: 'peel', street: 'stop', hidden: 'cupboard', freeze: 'eye', 'b-freeze': 'tiptoe', machine: 'wash', kitchens: 'kitchen', singer: 'mirror', upstreet: 'flats', drawer: 'wall', nobody: 'outside', sticker: 'note', pairs: 'down1', cans: 'both', 'b-behind': 'coat' };
// Whose tune, when the scene doesn't say.
const WHO = { eye: 'shadow', stepout: 'shadow', down1: 'juno', outside: 'juno', peel: 'juno' };
const SCENES = {
  // The tutorial and the new kinds of encounter.
  dates: (s, a, l) => { s.paper(a(0.02), 0.32, 0.36); s.wood(a(0.13), 0.4, 240); s.wood(a(0.16), 0.3, 300); s.paper(a(0.18), 0.18, 0.28); s.thud(a(0.25), 0.55, 140); count(6, i => { s.wood(a(0.36 + i * 0.05), 0.3, 340 + i * 46); s.paper(a(0.37 + i * 0.05), 0.06, 0.18); }); s.thud(a(0.7), 0.7, 110); s.down3(a(0.74), 0.22, 0.17); },
  board: (s, a) => { s.wood(a(0.1), 0.4, 420); count(5, i => s.hiss(a(0.24 + i * 0.07), 0.07, 2400 + (i % 2) * 900, 0.24, null, 4)); s.note(330, a(0.62), 0.5, 'triangle', 0.18, null, 262); s.warm(a(0.68), 0.04); },
  nana: (s, a) => { s.hiss(a(0.02), 0.9, 500, 0.2, null, 2, 1500, 0.8); [0.1, 0.2, 0.29].forEach((k, i) => { s.note(190 + i * 24, a(k), 0.12, 'sawtooth', 0.09, null, 250 + i * 24); s.hiss(a(k), 0.14, 700, 0.12, null, 5, 1000); }); s.thud(a(0.36), 0.6, 100); s.breath(294, a(0.4), 0.18); [0.52, 0.66].forEach((k, i) => { s.thud(a(k), 0.7, 130 - i * 20); s.wood(a(k), 0.4, 300 - i * 50); }); s.down3(a(0.72), 0.3, 0.2); s.warm(a(0.72), 0.04, [50, 57, 62, 65]); },
  bench: (s, a, l) => { s.hiss(a(0), l * 0.8, 520, 0.2, null, 0.6, 900, 0.5); [0.14, 0.26, 0.38].forEach((k, i) => s.wood(a(k), 0.4, 190 + i * 12)); s.wood(a(0.56), 0.6, 260); s.note(150, a(0.62), 0.3, 'sawtooth', 0.12); s.note(150, a(0.7), 0.3, 'sawtooth', 0.12); s.down3(a(0.78), 0.26, 0.16); },
  busted: (s, a) => { s.paper(a(0.06), 0.4, 0.4); s.thud(a(0.2), 0.6); count(16, (i, k) => s.wood(a(0.28 + k * 0.4), 0.26, 700 + R() * 500)); s.ding(); s.note(700, a(0.74), 0.4, 'triangle', 0.24, null, 340); s.note(320, a(0.86), 0.3, 'triangle', 0.2, null, 240); },
  typing: (s, a) => { s.thud(a(0.08), 0.5, 130); s.wood(a(0.18), 0.45, 240); s.paper(a(0.25), 0.3, 0.38); count(4, i => s.wood(a(0.36 + i * 0.025), 0.22, 420 + i * 60)); count(3, r => { count(7, i => s.wood(a(0.425 + r * 0.066 + i * 0.0078), 0.24, 760 + R() * 420)); s.note(2093, a(0.482 + r * 0.066), 0.35, 'sine', 0.07); }); count(5, i => s.wood(a(0.63 + i * 0.04), 0.4, 560 + R() * 240)); s.down3(a(0.86), 0.2, 0.16); },
  tiptoe: (s, a, l) => { s.wood(a(0.06), 0.3, 300); s.hiss(a(0.12), l * 0.16, 500, 0.22, null, 0.8, 1300, 0.7); s.thud(a(0.3), 0.95, 74); s.paper(a(0.3), 0.4, 0.3); count(9, i => { s.wood(a(0.385 + i * 0.049), 0.2, i % 2 ? 620 : 520); s.note(N([74, 77, 74, 78, 74, 79, 74, 81, 82][i]), a(0.385 + i * 0.049), 0.07, 'triangle', 0.13); }); s.note(330, a(0.5), 0.3, 'triangle', 0.14, null, 440); },
  coat: (s, a, l) => { s.creakOnce(); s.hiss(a(0.05), l * 0.18, 700, 0.18, null, 0.8, 300); s.hiss(a(0.3), 0.35, 500, 0.32, null, 0.9, 1900); s.thud(a(0.36), 0.7, 120); count(8, i => s.note(1300 + R() * 1500, a(0.39 + i * 0.021), 0.16, 'sine', 0.05)); count(4, i => s.wood(a(0.41 + i * 0.03), 0.24, 520 + i * 90)); s.note(260, a(0.6), 0.3, 'triangle', 0.18, null, 380); s.down3(a(0.68), 0.26, 0.17); },
  calls: (s, a) => { count(9, (i, k) => { const t = a(0.06 + 0.56 * (1 - Math.pow(1 - k, 1.6))); s.note(620, t, 0.09, 'triangle', 0.22); s.note(780, t + 0.09, 0.09, 'triangle', 0.2); }); count(5, i => s.tune(K(JUNO[i]), a(0.7 + i * 0.05), 0.15)); },
  peel: (s, a) => { [0.08, 0.2, 0.3, 0.38].forEach(k => { s.paper(a(k), 0.12, 0.34); s.note(300, a(k) + 0.08, 0.1, 'triangle', 0.22, null, 720); }); s.warm(a(0.5), 0.06, [50, 57, 62, 66, 69]); count(6, i => s.tune(KM([62, 66, 69, 74, 78, 81][i]), a(0.5 + i * 0.05), 0.2)); s.thud(a(0.5), 0.6, 110); },
  cupboard: (s, a) => { s.creakOnce(); s.wood(a(0.24), 0.6, 220); count(7, (i, k) => { s.thud(a(0.3 + k * 0.3), 0.36, 130 + i * 12); s.paper(a(0.3 + k * 0.3), 0.1, 0.22); }); s.down3(a(0.72), 0.24, 0.17); },
  eye: (s, a, l) => { s.note(330, a(0), l * 0.5, 'sine', 0.2, null, 180); s.hiss(a(0.1), 0.8, 1400, 0.16, null, 1, 300); [0.4, 0.56].forEach(k => s.note(420, a(k), 0.4, 'triangle', 0.13, null, 300)); s.warm(a(0.62), 0.05, [50, 57, 62, 65, 69]); },
  shake: (s, a, l) => { s.breath(294, a(0.02), 0.16); count(9, (i, k) => s.paper(a(0.1 + 0.29 * Math.pow(k, 0.8)), 0.16, 0.2 + 0.2 * k)); s.hiss(a(0.1), l * 0.3, 900, 0.24, null, 0.8, 3600, 0.7); s.paper(a(0.42), 0.6, 0.4); s.thud(a(0.55), 0.8, 90); s.wood(a(0.61), 0.4, 620); s.wood(a(0.67), 0.4, 760); JUNO_ALL.slice(0, 7).forEach((n, i) => s.tune(K(n - 12), a(0.56) + i * 0.3, 0.2)); s.warm(a(0.7), 0.06, [50, 57, 62, 66, 69]); },
  chat: (s, a) => { count(12, (i, k) => s.hiss(a(0.03 + k * 0.24), 0.04, 2600 + R() * 2400, 0.4, null, 5)); s.wood(a(0.3), 0.7, 500); s.paper(a(0.34), 0.5, 0.3); s.thud(a(0.56), 0.7, 120); s.note(740, a(0.68), 0.5, 'triangle', 0.22, null, 300); count(3, i => s.note(K(JUNO[i]) * (1 - i * 0.02), a(0.76 + i * 0.07), 0.3, 'triangle', 0.12)); },
  door: (s, a) => { [0.05, 0.1, 0.15, 0.32, 0.37, 0.42].forEach(k => s.wood(a(k), 0.75, 170)); s.creakOnce(); count(8, i => s.tune(K(JUNO_ALL[i]), a(0.52) + i * 0.2, 0.15)); s.warm(a(0.52), 0.045); },
  gulls: (s, a) => { count(8, (i, k) => { s.thud(a(0.04 + k * 0.3), 0.5, 130 + i * 10); s.wood(a(0.04 + k * 0.3) + 0.03, 0.3, 200); }); s.note(110, a(0.24), 1.1, 'triangle', 0.12); s.wood(a(0.42), 0.4, 700); s.note(420, a(0.45), 0.2, 'triangle', 0.22, null, 1250); for (const d of [0, 0.05]) s.note(240 + d * 900, a(0.49 + d), 0.42, 'sawtooth', 0.07, null, 620); s.thud(a(0.585), 1, 78); s.hiss(a(0.585), 0.2, 500, 0.4, null, 1); s.pad(K(38), a(0.6), 2.6, 0.12, s.fx); [0, 1, 2].forEach(i => s.tune(K(JUNO_ALL[i]), a(0.68) + i * 0.26, 0.17)); s.wood(a(0.68) + 0.8, 0.45, 210); },
  // One feed, two people. A squeeze, then her tune, all of it.
  both: (s, a) => { s.wood(a(0.04), 0.3, 480); [0.14, 0.2].forEach((k, i) => s.note(300 + i * 90, a(k), 0.24, 'triangle', 0.2, null, 520 + i * 120)); s.note(150, a(0.2), 0.5, 'triangle', 0.18, null, 330); for (const d of [0, 0.03]) s.note(210 + d * 900, a(0.33 + d), 0.4, 'sawtooth', 0.06, null, 470); s.thud(a(0.46), 0.95, 92); s.wood(a(0.46) + 0.03, 0.4, 260); s.warm(a(0.54), 0.06, [50, 57, 62, 66, 69]); JUNO_ALL.forEach((n, i) => s.tune(K(n), a(0.56) + i * 0.22, 0.16)); },
  outside: (s, a) => { s.wood(a(0.04), 0.5, 240); s.creakOnce(); s.warm(a(0.24), 0.06, [50, 57, 62, 66, 69]); [0.13, 0.16, 0.2, 0.28, 0.34, 0.45].forEach((k, i) => { s.paper(a(k), 0.12, 0.2); s.note(KM(62 + [0, 4, 7, 12, 16, 19][i]) * 0.7, a(k) + 0.04, 0.16, 'triangle', 0.13, null, KM(62 + [0, 4, 7, 12, 16, 19][i])); }); [0.38, 0.45, 0.51].forEach((k, i) => s.thud(a(k), 0.55, 130 - i * 14)); count(5, i => s.bird(a(0.3 + i * 0.13), 0.1)); count(6, i => s.tune(KM([69, 74, 78, 81, 78, 74][i]), a(0.52 + i * 0.07), 0.13)); },
  down1: (s, a) => { count(7, (i, k) => s.wood(a(0.03 + k * 0.2), 0.3, 300 + (i % 2) * 90)); [0.285, 0.4, 0.515].forEach((k, i) => { s.thud(a(k), 0.95, 120 - i * 12); s.wood(a(k), 0.7, 270 - i * 24); s.note([587, 740, 880][i], a(k) + 0.03, 0.35, 'sine', 0.12, null, [440, 554, 659][i]); }); s.warm(a(0.62), 0.05, [50, 57, 62, 66, 69]); s.paper(a(0.78), 0.2, 0.2); s.breath(330, a(0.86), 0.12); },
  stepout: (s, a) => { s.hiss(a(0.05), 0.7, 500, 0.2, null, 2, 1500, 0.8); s.paper(a(0.1), 0.6, 0.12); [0.4, 0.52, 0.64, 0.74].forEach((k, i) => s.thud(a(k), 0.45 + i * 0.12, 95 - i * 6)); s.warm(a(0.74), 0.045, [50, 57, 62, 65]); },
  drain: (s, a, l) => { s.note(880, a(0.03), l * 0.55, 'sine', 0.13, null, 130); s.hiss(a(0.03), l * 0.6, 1600, 0.13, null, 1.4, 260); count(14, (i, k) => s.note(700 + R() * 900, a(0.1 + k * 0.55), 0.07, 'sine', 0.1, null, 380)); s.down3(a(0.68), 0.22); },
  tear: (s, a, l) => { s.wood(a(0.03), 0.3); s.paper(a(0.12), l * 0.3, 0.42); s.hiss(a(0.12), l * 0.3, 900, 0.22, null, 0.8, 3800, 0.7); s.thud(a(0.43), 0.7); s.note(196, a(0.45), 1.6, 'triangle', 0.2, null, 193); s.note(207.6, a(0.45), 1.6, 'triangle', 0.13); s.warm(a(0.68), 0.04); },
  blind: (s, a) => { s.wood(a(0.04), 0.4, 500); count(22, (i, k) => s.wood(a(0.16 + 0.42 * Math.pow(k, 0.8)), 0.16 + 0.1 * k, 320 + i * 22)); s.thud(a(0.6), 0.6, 120); count(3, i => s.wood(a(0.64 + i * 0.05), 0.2 - i * 0.05, 240)); s.down3(a(0.72), 0.24); },
  pullout: (s, a, l) => { s.hiss(a(0), l * 0.5, 2600, 0.24, null, 1, 240, 0.3); s.note(520, a(0), l * 0.5, 'sine', 0.12, null, 110); s.note(98, a(0.5), 2.4, 'sawtooth', 0.05); s.wood(a(0.5), 0.35, 700); s.down3(a(0.62), 0.32, 0.2); s.warm(a(0.62), 0.045, [50, 53, 57, 62]); },
  stop: (s, a, l) => { s.hiss(a(0), 0.9, 3400, 0.3, null, 0.8, 700); s.note(1318, a(0.16), 0.9, 'sine', 0.17); s.note(1046, a(0.24), 1.2, 'sine', 0.15); s.note(420, a(0.34), 0.5, 'triangle', 0.07, null, 620); s.hiss(a(0.34), 0.45, 1200, 0.1, null, 3, 2200); s.hiss(a(0.52), l * 0.12, 420, 0.4, null, 0.7, 1500, 0.4); count(15, (i, k) => s.note(980 + R() * 420, a(0.645 + k * 0.215), 0.075, 'triangle', 0.045, null, 1500 + R() * 500)); s.note(1100, a(0.865), 0.24, 'triangle', 0.05, null, 1700); s.note(1500, a(0.92), 0.13, 'triangle', 0.05, null, 1250); s.down3(a(0.66), 0.3, 0.18); s.hiss(a(0.94), 0.16, 1800, 0.14, null, 2, 900); },
  wash: (s, a, l) => { count(9, (i, k) => s.thud(a(0.02 + 0.5 * k * k), 0.42 - k * 0.2, 80)); s.hiss(a(0), l * 0.5, 700, 0.2, null, 1, 200); s.wood(a(0.56), 0.4, 200); s.note(1568, a(0.62), 0.5, 'sine', 0.1); s.down3(a(0.66), 0.28, 0.18); },
  pier: (s, a, l) => { s.thud(a(0.05), 0.4, 160); s.paper(a(0.1), l * 0.24, 0.3); s.hiss(a(0.3), l * 0.6, 500, 0.22, null, 0.7, 1100, 0.4); s.note(77, a(0.36), 0.4, 'sine', 0.5, null, 40); count(5, i => s.note(K(JUNO[i]) * (1 - i * 0.012), a(0.6 + i * 0.07), 0.4, 'triangle', 0.09)); },
  kitchen: (s, a) => { [0.14, 0.27, 0.4, 0.52].forEach((k, i) => { s.hiss(a(k - 0.07), 0.3, 700, 0.14, null, 1, 300); s.thud(a(k), 0.75 - i * 0.08, 100 + i * 14); s.wood(a(k) + 0.04, 0.35, 190 + i * 40); }); s.wood(a(0.62), 0.4, 900); s.note(120, a(0.63), 1.6, 'sawtooth', 0.04); count(3, i => s.tune(K(JUNO[i]), a(0.7 + i * 0.07), 0.12)); s.tune(K(JUNO[2]), a(0.92), 0.12); },
  moons: (s, a, l) => { s.wood(a(0.06), 0.25, 800); s.paper(a(0.12), l * 0.26, 0.28); s.note(392, a(0.36), 0.7, 'sine', 0.16, null, 330); s.note(330, a(0.5), 0.9, 'sine', 0.16, null, 294); count(7, i => s.note(N(74 + [0, 3, 7, 10, 12, 15, 19][i]), a(0.4 + i * 0.03), 0.8, 'sine', 0.04)); s.down3(a(0.68), 0.28, 0.18); },
  flour: (s, a, l) => { s.hiss(a(0), 0.7, 900, 0.2, null, 0.7, 2600, 0.5); count(17, (i, k) => s.hiss(a(0.16 + k * 0.6), 0.09, 1700 + R() * 1300, 0.17, null, 5)); s.breath(294, a(0.1), 0.2); s.breath(262, a(0.5), 0.2); s.down3(a(0.72), 0.24, 0.16); },
  pancakes: (s, a) => { let k = 0.06; count(10, i => { s.wood(a(k), 0.4, 240 + i * 26); s.note(780, a(k), 0.05, 'square', 0.05); k += 0.1 * Math.pow(0.86, i); }); s.note(1046, a(0.72), 0.3, 'square', 0.06); s.note(1046, a(0.78), 0.3, 'square', 0.06); s.note(988, a(0.84), 0.6, 'square', 0.06); },
  mirror: (s, a) => { count(4, i => s.note(N([77, 81, 77, 81][i]), a(i * 0.055), 0.2, 'triangle', 0.14)); s.note(N(77), a(0.22), 1.1, 'triangle', 0.12, null, N(65)); s.note(2637, a(0.3), 1.8, 'sine', 0.08); s.note(3951, a(0.3), 1.2, 'sine', 0.04); s.paper(a(0.42), 0.5, 0.2); s.wood(a(0.6), 0.5, 180); s.thud(a(0.62), 0.4); s.note(N(62), a(0.7), 2, 'sine', 0.14); s.note(N(61), a(0.8), 1.6, 'sine', 0.1); },
  flats: (s, a) => { count(20, (i, k) => { s.wood(a(0.03 + k * 0.28), 0.2, 700 - i * 22); s.note(N(86 - i), a(0.03 + k * 0.28), 0.12, 'sine', 0.045); }); s.hiss(a(0.36), 1.4, 260, 0.2, null, 1, 900, 0.8); s.note(73, a(0.7), 2, 'sine', 0.5); s.down3(a(0.72), 0.34, 0.2); },
  prints: (s, a, l) => { s.hiss(a(0), l * 0.6, 500, 0.24, null, 0.6, 1500, 0.5); count(6, i => { s.hiss(a(0.12 + i * 0.085), 0.12, 1000, 0.26 - i * 0.02, null, 1.2, 500); }); s.hiss(a(0.62), 1.6, 1400, 0.2, null, 0.6, 320); s.down3(a(0.7), 0.3, 0.17); },
  party: (s, a) => { s.note(466, a(0.02), 0.5, 'sawtooth', 0.09, null, 494); s.note(466, a(0.13), 1, 'sawtooth', 0.09, null, 150); [0.26, 0.34, 0.46].forEach((k, i) => { s.paper(a(k), 0.22, 0.24); s.wood(a(k) + 0.24, 0.5, 170 + i * 30); }); s.hiss(a(0.64), 0.3, 3000, 0.2, null, 1, 900); count(5, i => s.box(K([74, 74, 76, 74, 79][i] - i * 0.35), a(0.68 + i * 0.06), 0.11)); },
  wall: (s, a) => { count(9, (i, k) => { s.paper(a(0.05 + k * 0.5), 0.12, 0.2); s.wood(a(0.05 + k * 0.5) + 0.1, 0.18, 600); }); s.hiss(a(0.6), 0.03, 4000, 0.5); s.note(2400, a(0.61), 0.7, 'sine', 0.05, null, 3400); count(5, i => s.tune(K(JUNO[4 - i]), a(0.68 + i * 0.065), 0.12)); },
  note: (s, a) => { [0.03, 0.09, 0.15, 0.21, 0.27].forEach((k, i) => { s.paper(a(k), 0.26, 0.28); s.note(300 + i * 70, a(k) + 0.24, 0.1, 'sine', 0.12, null, 620 + i * 90); }); s.warm(a(0.34), 0.05, [50, 57, 62, 66, 69]); JUNO_ALL.forEach((n, i) => s.tune(K(n), a(0.38) + i * 0.27, 0.15)); },
  bed: (s, a) => { [0.02, 0.1, 0.18, 0.26].forEach(k => { s.thud(a(k), 0.5, 66); s.thud(a(k) + 0.14, 0.35, 58); }); s.hiss(a(0.05), 1.6, 300, 0.2, null, 1, 1200, 0.9); s.thud(a(0.37), 0.8, 130); s.note(1200, a(0.38), 0.3, 'sine', 0.06, null, 900); s.warm(a(0.44), 0.05, [50, 57, 62, 65, 69]); s.thud(a(0.64), 0.6, 140); s.hiss(a(0.74), 0.9, 1700, 0.14, null, 1, 300); s.down3(a(0.78), 0.34, 0.2); s.warm(a(0.86), 0.05, [50, 57, 62, 66, 74]); },
};
export const sound = new Sound();
// Mixed against the music by measuring every one of them (tests/play/sfx.mjs): these were too loud or got lost behind the band.
const EVEN = { prod: 0.5, found: 0.68, act: 0.8, mumble: 0.8, grab: 0.8, bip: 0.62, tap: 0.62, nope: 0.8, squeak: 0.85, tug: 0.85, land: 0.8, rewind: 1.7, shake: 1.8, snap: 1.8, creakOnce: 1.9, flap: 1.8, boing: 2, buzz: 1.9, gull: 1.5, chalk: 1.8, angry: 3, crunch: 1.3, rip: 1.3, hush1: 1.3 };
for (const n in EVEN) { const f = Sound.prototype[n]; sound[n] = function (...a) { const was = this.even; this.even = EVEN[n]; try { return f.apply(this, a); } finally { this.even = was; } }; }
