// Every sound is made on the spot with WebAudio. No files.
import { cfg } from './config.js';

const N = m => 440 * Math.pow(2, (m - 69) / 12);
// Each tune: tempo, chords (midi), a 16-step melody (index into chord, - = rest).
const TUNES = {
  bounce: { bpm: 112, wave: 'triangle', chords: [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]], mel: '0-2-1-2-0-2-12--', bass: 1, hat: 1 },
  sunny:  { bpm: 100, wave: 'triangle', chords: [[62, 66, 69], [67, 71, 74], [59, 62, 66], [69, 73, 76]], mel: '0--1--2--1--0-1-', bass: 1, hat: 1 },
  dream:  { bpm: 72,  wave: 'sine',     chords: [[60, 67, 71], [65, 69, 76], [57, 64, 67], [62, 69, 72]], mel: '0---1---2---1---', bass: 1 },
  rain:   { bpm: 78,  wave: 'sine',     chords: [[57, 60, 67], [53, 57, 64], [60, 64, 71], [55, 62, 65]], mel: '0--2----1--2----', bass: 1, hat: 1 },
  party:  { bpm: 124, wave: 'square',   chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], mel: '0-0-2-1-0-0-12-1', bass: 2, hat: 2 },
  cute:   { bpm: 132, wave: 'triangle', chords: [[72, 76, 79], [77, 81, 84], [69, 72, 76], [79, 83, 86]], mel: '012-012-2-1-0-2-', bass: 1 },
};

class Sound {
  constructor() { this.on = true; this.ctx = null; this.tune = null; this.tension = 0; this.pull = 0; }

  // Browsers only allow sound after a touch.
  unlock() {
    if (!this.ctx) this.build();
    if (this.ctx && this.ctx.state === 'suspended' && this.on && !document.hidden) this.ctx.resume().catch(() => {});
  }
  build() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
    const c = this.ctx, gain = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 8; lim.connect(c.destination);
    this.master = gain(this.on ? cfg.sound.master : 0, lim);
    this.musicLow = c.createBiquadFilter(); this.musicLow.type = 'lowpass'; this.musicLow.frequency.value = 9000; this.musicLow.connect(this.master);
    this.music = gain(cfg.sound.music, this.musicLow);
    this.fx = gain(cfg.sound.effects, this.master);
    this.dread = gain(cfg.sound.tension, this.master);
    const len = c.sampleRate * 2; this.noise = c.createBuffer(1, len, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // Tension drone: two saws rubbing against each other.
    this.drone = gain(0, this.dread); const lp = this.droneLp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 4; lp.connect(this.drone);
    // (Phone speakers can't play anything below ~200 Hz, so the
    // menace has to live in the overtones.)
    this.dr = [110, 111.4, 165.8].map(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); return o; });
    // Strain: creaking under load.
    this.creak = gain(0, this.fx); const bp = this.creakBp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 300; bp.Q.value = 5; bp.connect(this.creak);
    const ns = c.createBufferSource(); ns.buffer = this.noise; ns.loop = true; ns.connect(bp); ns.start();
    const co = this.creakOsc = c.createOscillator(); co.type = 'sawtooth'; co.frequency.value = 40; const cg = gain(0.35, bp); co.connect(cg); co.start();
  }
  setOn(v) { this.on = v; if (!this.ctx) return; this.master.gain.setTargetAtTime(v ? cfg.sound.master : 0, this.ctx.currentTime, 0.02); if (v) this.unlock(); }
  sleep() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); }
  wake() { if (this.ctx && this.on) this.ctx.resume().catch(() => {}); }
  get ready() { return this.ctx && this.on && this.ctx.state === 'running'; }

  // ── tunes ────────────────────────────────────────────
  play(name) {
    if (this.tune && this.tune.name === name) return;
    this.hush(); if (!TUNES[name]) return;
    this.tune = { name, def: TUNES[name], step: 0, at: 0, out: null };
  }
  hush(fade = 0.07) { const t = this.tune; this.tune = null; if (t && t.out && this.ctx) { t.out.gain.setTargetAtTime(0, this.ctx.currentTime, fade); const o = t.out; setTimeout(() => { try { o.disconnect(); } catch {} }, fade * 8000); } }

  frame(dt) {
    if (!this.ready) return;
    const c = this.ctx, now = c.currentTime, T = this.tension, P = this.pull;
    // As tension builds the tune goes under water and drags.
    this.master.gain.setTargetAtTime(cfg.sound.master, now, 0.05);
    this.music.gain.setTargetAtTime(cfg.sound.music * (1 - 0.6 * T), now, 0.08); this.fx.gain.value = cfg.sound.effects; this.dread.gain.value = cfg.sound.tension;
    this.musicLow.frequency.setTargetAtTime(9000 * Math.pow(0.035, T), now, 0.08);
    this.drone.gain.setTargetAtTime(0.15 * Math.pow(T, 1.3) + 0.05 * P, now, 0.09);
    this.droneLp.frequency.setTargetAtTime(260 + 620 * T + 500 * P, now, 0.06);
    this.dr[1].frequency.setTargetAtTime(111.4 + 6 * T + P * 4, now, 0.1); this.dr[2].frequency.setTargetAtTime(165.8 + 9 * T, now, 0.1);
    this.creak.gain.setTargetAtTime(P > 0.02 ? 0.05 + 0.3 * P * P : 0, now, 0.04);
    this.creakBp.frequency.setTargetAtTime(220 + 620 * P, now, 0.04); this.creakOsc.frequency.setTargetAtTime(26 + 46 * P, now, 0.05);
    const t = this.tune; if (!t) return;
    if (!t.out) { t.out = c.createGain(); t.out.gain.value = 0; t.out.gain.setTargetAtTime(1, now, 0.05); t.out.connect(this.music); t.at = now + 0.03; }
    if (t.at < now - 0.3) t.at = now + 0.02;
    while (t.at < now + 0.16) { this.stepTune(t, T); t.at += (60 / t.def.bpm / 4) * (1 + T * 0.7); t.step++; }
  }
  stepTune(t, T) {
    const d = t.def, s = t.step % 16, ch = d.chords[(t.step >> 4) % d.chords.length], drop = -T * 3.2;
    const m = d.mel[s]; if (m !== '-') this.note(N(ch[+m] + 12 + drop), t.at, 0.26, d.wave, d.wave === 'square' ? 0.075 : 0.2, t.out);
    if (s === 0) for (const n of ch) this.note(N(n + drop), t.at, 60 / d.bpm * 3.6, 'sine', 0.085, t.out);
    if (d.bass && s % (d.bass === 2 ? 4 : 8) === 0) this.note(N(ch[0] - 24 + drop), t.at, 0.32, 'triangle', 0.32, t.out);
    if (d.hat && s % (d.hat === 2 ? 2 : 4) === 2 % (d.hat === 2 ? 2 : 4)) this.hiss(t.at, 0.03, 7000, 0.09, t.out);
  }
  note(f, at, len, type, vol, out, slide) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, at + len);
    o.connect(g); g.connect(out || this.fx); o.start(at); o.stop(at + len + 0.03);
  }
  hiss(at, len, freq, vol, out, q = 1, slide) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, at); if (slide) f.frequency.exponentialRampToValueAtTime(slide, at + len); f.Q.value = q;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + Math.min(0.02, len / 4)); g.gain.exponentialRampToValueAtTime(0.0006, at + len);
    s.connect(f); f.connect(g); g.connect(out || this.fx); s.start(at, Math.random() * 1.5, len + 0.05);
  }

  // ── one-shots ────────────────────────────────────────
  fxAt(fn) { if (this.ready) fn(this.ctx.currentTime); }
  swipe(speed, dir) { this.fxAt(t => { const v = Math.min(1, 0.35 + speed * 0.16); this.hiss(t, 0.17, dir > 0 ? 700 : 1500, 0.16 * v, null, 1.2, dir > 0 ? 2100 : 600); }); }
  land() { this.fxAt(t => { this.note(190, t, 0.045, 'triangle', 0.17, null, 95); this.hiss(t, 0.014, 3600, 0.07); }); }
  like(on) { this.fxAt(t => { this.note(on ? 520 : 420, t, 0.1, 'triangle', 0.2, null, on ? 940 : 250); if (on) this.note(1250, t + 0.07, 0.16, 'sine', 0.11); }); }
  heart(k) { this.fxAt(t => { for (const [d, f, v] of [[0, 62, 1], [0.13, 54, 0.7]]) { this.note(f, t + d, 0.18, 'sine', 0.6 * k * v, this.dread, 34); this.note(f * 4, t + d, 0.07, 'triangle', 0.3 * k * v, this.dread, f * 2); this.hiss(t + d, 0.045, 320, 0.3 * k * v, this.dread, 1.2, 140); } }); }
  hush1() { this.fxAt(t => this.hiss(t, 0.5, 400, 0.1, this.dread, 2, 3400)); }
  yank(k) { this.fxAt(t => { this.note(150, t, 0.2, 'sawtooth', 0.1 * k, null, 62); this.hiss(t, 0.16, 900, 0.1 * k, null, 2, 300); }); }
  grab(k = 0) { this.fxAt(t => { this.note(130 - 40 * k, t, 0.08 + 0.09 * k, 'triangle', 0.32 + 0.2 * k, null, 210); this.hiss(t, 0.05 + 0.05 * k, 1300, 0.13 + 0.12 * k); }); }
  crack(k) { this.fxAt(t => { this.hiss(t, 0.05 + 0.05 * k, 3000, 0.1 + 0.16 * k, null, 1.5, 700); this.note(110 + 60 * k, t, 0.12, 'square', 0.05 + 0.06 * k, null, 50); }); }
  save() { this.fxAt(t => { this.note(290, t, 0.13, 'triangle', 0.24, null, 560); this.note(700, t + 0.09, 0.2, 'triangle', 0.17, null, 840); }); }
  slip() { this.fxAt(t => this.hiss(t, 0.2, 2400, 0.13, null, 7, 900)); }
  lose() { this.fxAt(t => { this.hiss(t, 0.34, 380, 0.36, null, 1.6, 2500); this.note(330, t + 0.02, 0.3, 'triangle', 0.17, null, 82); this.note(96, t + 0.34, 0.13, 'sine', 0.55, null, 48); }); }
  glitch() { this.fxAt(t => { for (let i = 0; i < 20; i++) { const a = t + i * 0.062 + Math.random() * 0.03; Math.random() < 0.5 ? this.note(90 + Math.random() * 1500, a, 0.03 + Math.random() * 0.04, 'square', 0.07) : this.hiss(a, 0.045, 500 + Math.random() * 4200, 0.17, null, 3); } this.note(48, t, 1.2, 'sawtooth', 0.12, null, 30); }); }
  reveal() { this.fxAt(t => { this.note(74, t, 1.1, 'sine', 0.7, null, 34); this.note(220, t, 0.5, 'triangle', 0.3, null, 82); this.hiss(t, 0.4, 500, 0.3, null, 0.8, 120); [57, 64, 69, 72, 76].forEach((n, i) => this.note(N(n), t + 0.05 + i * 0.06, 2.6, 'sine', 0.085)); }); }
  chalk() { this.fxAt(t => { this.hiss(t, 0.075, 2300 + Math.random() * 1600, 0.13, null, 5); this.hiss(t + 0.08, 0.05, 1900, 0.07, null, 5); }); }
  ding() { this.fxAt(t => { this.note(N(84), t, 0.42, 'sine', 0.15); this.note(N(88), t + 0.1, 0.55, 'sine', 0.13); }); }
  bip(up) { this.fxAt(t => this.note(up ? 620 : 540, t, 0.08, 'triangle', 0.12, null, up ? 920 : 760)); }
  angry() { this.fxAt(t => { for (let i = 0; i < 3; i++) this.note(300 - i * 30, t + i * 0.07, 0.07, 'square', 0.1); }); }
  squeak(sad) { this.fxAt(t => { const f = 900 + Math.random() * 380; if (sad) { this.note(f, t, 0.26, 'sine', 0.13, null, f * 0.55); } else { this.note(f, t, 0.1, 'sine', 0.14, null, f * 1.6); this.note(f * 1.35, t + 0.12, 0.12, 'sine', 0.13, null, f * 1.9); } }); }
  type() { this.fxAt(t => this.note(1100 + Math.random() * 200, t, 0.018, 'square', 0.028)); }
  end() { this.fxAt(t => { [45, 52, 57, 60].forEach((n, i) => this.note(N(n), t + i * 0.16, 4, 'sine', 0.15)); }); }
}
export const sound = new Sound();
