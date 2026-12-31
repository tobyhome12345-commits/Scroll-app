// The toys in Settings. Every one of them is a proper control, and every one of
// them does something daft when you use it.
import { lerp, clamp01, ease, rnd, poly, mix, TAU } from '../art/ink.js';
import { card, nudge, shift } from '../art/paper.js';
import { mo, soup } from '../art/cast.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Toy, el } from './toy.js';
import { endcard } from '../art/endcards.js';
import { whitepen } from './whitepen.js';
const S = Math.sin, BOX = '6,8! 120,5 334,9! 336,74 333,138! 170,141 7,137! 4,66';
const note = (P, x, y, s, a, c, kind) => P.at(x, y, s, a, () => { if (kind) { P.limb([-9, 6, -9, -18], [3.4, 3.4], 'ink', { ink: 0 }); P.limb([9, 3, 9, -21], [3.4, 3.4], 'ink', { ink: 0 }); P.shape(poly(-11, -20, 11, -25, 11, -17, -11, -12), c, { ink: 2.2 }); P.oval(-13, 8, 6.4, 5, c, { ink: 2.4 }); P.oval(5, 5, 6.4, 5, c, { ink: 2.4 }); } else { P.limb([5, 4, 5, -22], [3.4, 3.4], 'ink', { ink: 0 }); P.shape('4,-23 15,-15 14,-4 11,-11 4,-13', c, { ink: 2.2 }); P.oval(0, 6, 7.4, 5.8, c, { ink: 2.4 }); } });
const burst = (P, x, y, r, c, a = 0) => { const p = []; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + a; p.push([x + Math.cos(b) * r, y + S(b) * r, true], [x + Math.cos(b + TAU / 18) * r * 0.56, y + S(b + TAU / 18) * r * 0.56, true]); } P.shape(p, c, { ink: 2.6, shade: 2 }); };

// ── how loud? ────────────────────────────────────────────
// Two strings to pull, and Mo, who has opinions. Loud: paws over its ears.
// Quiet: out come two enormous paper ears, folded like fans.
export class Ears extends Toy {
  // get(): {music (0..1), fx (0..1), on}   set(which, v, done)
  constructor(get, set) {
    super(340, 144, { over: [46, 14, 4, 14], cls: 'ears' }); this.get = get; this.set = set; this.v = Object.assign({}, get()); this.shown = Object.assign({}, this.v); this.loud = this.how(); this.jump = 0; this.lookY = 0;
    // (For screen readers and keyboards: two ordinary sliders, out of sight.)
    const range = (which, name) => { const i = el('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(this.v[which] * 100), className: 'hush0' }); i.setAttribute('aria-label', name); i.oninput = () => this.to(which, i.value / 100, false); i.onchange = () => this.to(which, i.value / 100, true); this.box.append(i); return i; }; this.i = { music: range('music', 'Music volume'), fx: range('fx', 'Effects volume') };
    this.drag({ down: ([x, y]) => { if (x > 212) { this.poke(); return; } this.on = y < 74 ? 'music' : 'fx'; sound.unlock(); this.pull(x); }, move: ([x]) => { if (this.on) this.pull(x); }, up: () => { const w = this.on; this.on = null; if (w) this.to(w, this.v[w], true); } });
  }
  how() { return Math.max(this.v.on ? this.v.music : 0, this.v.fx * 0.98); }
  pull(x) { const v = Math.round(clamp01((x - 30) / 146) * 20) / 20; if (v !== this.v[this.on]) this.to(this.on, v, false); }
  to(which, v, done) { const was = this.v[which]; this.v[which] = v; this.i[which].value = Math.round(v * 100); if (was !== v) { haptics.tick(0.15 + v * 0.35); if ((was > 0.85) !== (v > 0.85) || !was !== !v) this.jump = 1; } this.set(which, v, done); }
  refresh() { Object.assign(this.v, this.get()); this.i.music.value = this.v.music * 100; this.i.fx.value = this.v.fx * 100; }
  poke() { this.jump = 1; this.poked = this.t; sound.unlock(); sound.prod('mo', Math.floor(this.t)); haptics.tick(0.4); }
  move(dt) { const f = Math.min(1, dt * 12); for (const k of ['music', 'fx']) this.shown[k] += (this.v[k] - this.shown[k]) * f; this.loud += (this.how() - this.loud) * Math.min(1, dt * 7); this.jump = Math.max(0, this.jump - dt * 2.6); }
  paint(P, t, q) {
    const C = P.C, L = this.loud, g = P.g, cover = ease((L - 0.84) / 0.12), hush = 1 - ease(L / 0.34), mute = !this.v.on || !this.shown.music;
    // the box it lives in
    card(P, BOX, mix(C.t('gold', 0.34), C.t('red', 0.1), cover * 0.85), { t: 5, lift: 5, ink: 3.6 });
    P.clip(BOX, () => { const r = mix(C.t('gold', 0.52), C.t('red', 0.26), cover * 0.85); for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, b = a + Math.PI / 17; P.flat([[266, 138, true], [266 + Math.cos(a) * 340, 138 + S(a) * 340, true], [266 + Math.cos(b) * 340, 138 + S(b) * 340, true]], r); }
      P.flat('-10,122 90,116 200,124 350,114 350,170! -10,170!', mix(C.t('gold', 0.05), C.t('red', -0.22), cover), 1); });
    // rings of noise coming off the strings
    if (cover > 0.05) for (let i = 0; i < 3; i++) { const u = P.still ? i / 3 : (t * 1.6 + i / 3) % 1, X = 224 + u * 12, r = 26 + u * 30; g.save(); g.globalAlpha *= cover * (1 - u) * 0.9; P.stroke([X - r * 0.5, 92 - r, X + r * 0.1, 92 - r * 0.4, X + r * 0.1, 92 + r * 0.4, X - r * 0.5, 92 + r], 3.4, 'cream', { flat: true }); g.restore(); }
    this.string(P, t, q, 'music', 51, 'MUSIC', this.v.on ? this.shown.music : 0.001 + this.shown.music, !this.v.on); this.string(P, t, q, 'fx', 112, 'EFFECTS', this.shown.fx, false);
    P.clip(poly(-14, -60, 360, -60, 360, 138.4, -14, 137), () => this.creature(P, t, q, L, cover, hush, mute)); P.stroke([176, 140, 260, 140.6, 333, 138.4], 3.4, 'ink', { flat: true });
  }
  string(P, t, q, which, y, name, v, off) {
    const C = P.C, x0 = 30, x1 = 176, X = lerp(x0, x1, v), m = which === 'music', amp = off || P.still ? 0 : v, on = this.on === which; P.letters(name, x0 - 9, y - 21, 20, 'ink', { align: 'left', neat: true });
    if (off) P.letters('(off)', x0 + 52, y - 21, 17, 'ink', { align: 'left', neat: true });
    const line = (dy, w, c) => { const p = []; for (let i = 0; i <= 26; i++) { const x = lerp(x0 - 6, x1 + 6, i / 26), live = x < X ? amp : 0, s = m ? S(i * 0.62 - q * 7 + dy) * 4.6 * live : (i % 2 ? 1 : -1) * (2 + 7 * rnd(i + Math.floor(q * 8))) * live * (i ? 1 : 0); p.push([x, y + dy + s, !m && live > 0]); } P.pen(P.line(p, false), w, c, { flat: true }); };
    line(0, 13, 'ink'); line(0, 6.6, off ? C.t('stone', 0.3) : m ? 'teal' : 'red'); const over = []; if (X < x1 + 4) { for (let i = 0; i <= 6; i++) over.push([lerp(X, x1 + 5, i / 6), y]); P.pen(P.line(over, false), 7, C.t('cream', -0.06), { flat: true }); }
    // what's hanging about on it
    for (let i = 0; i < 3; i++) { const x = lerp(x0 + 84, x1 - 4, i / 2), up = clamp01((v - (x - x0) / (x1 - x0)) * 9); if (up <= 0 || off) continue; const h = P.still ? 0 : Math.abs(S(q * 5 + i * 1.4)) * 9 * v; if (m) nudge(P, x, y - 13 - h, 0.72 * up * (0.8 + 0.3 * v), 0.15 * S(q * 3 + i), () => note(P, 0, 0, 1, 0, ['cream', 'red', 'gold', 'cream'][i], i % 2), i + 3); else burst(P, x, y - 14 - h * 0.4, (5 + i * 2.6) * up * (0.7 + 0.5 * v), ['cream', 'gold', 'cream', 'gold'][i], q * 2 + i); }
    nudge(P, X, y, on ? 1.16 : 1, -0.08 + (on ? 0.12 : 0), () => { card(P, m ? '-17,-17! 0,-19 17,-16! 19,2 16,18! -1,19 -18,17! -19,0' : [0, -22, 7, -10, 20, -13, 13, 0, 21, 11, 7, 11, 1, 22, -7, 11, -20, 13, -13, 0, -21, -12, -7, -10], m ? 'gold' : 'red', { t: 4, lift: 5, shade: 3 }); if (m) note(P, 1, 3, 0.62, 0, 'ink', 0); else { P.limb([0, -8, 0, 2], [6, 4], 'cream', { ink: 0 }); P.dot(0, 8, 3, 'cream'); } }, m ? 1 : 2);
  }
  creature(P, t, q, L, cover, hush, mute) {
    const C = P.C, X = 271, Y = 156, s = 0.72, bop = P.still ? 0 : Math.abs(S(q * (3 + L * 3))) * 5 * clamp01(L * 1.6) * (1 - cover), shake = P.still ? 0 : cover * S(t * 40) * 1.2, j = this.jump, up = j * S(j * 3.1) * 12;
    const out = hush * (1 - cover);
    P.at(X + shake, Y - bop - up, [s * (1 + cover * 0.05 + j * 0.05), s * (1 - cover * 0.05 - j * 0.05)], cover * S(t * 9) * 0.02, () => {
      // Ears: folded paper fans. They open when there's nothing to hear.
      const ear = sd => { const k = Math.max(0.16, out), n = 5, a0 = sd * lerp(0.62, 0.42, k), w = lerp(0.14, 0.52, k), l = lerp(30, 86, k) * (1 - cover * 0.6), x = sd * 40, y = -122; for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1) - 0.5) * w * 2 + (P.still ? 0 : S(q * 2 + sd) * 0.05 * k), b = a + w * 0.44, z = l * (0.86 + 0.14 * S(i / (n - 1) * Math.PI)); P.shape([[x, y, true], [x + S(a) * z, y - Math.cos(a) * z, true], [x + S(b) * z * 0.96, y - Math.cos(b) * z * 0.96, true]], i % 2 ? C.t('gold', -0.14) : C.t('pink', 0.1), { ink: 2.8 }); } }; ear(-1); ear(1);
      const mood = 'happy', look = this.on ? [-9, this.on === 'music' ? -4 : 4] : hush > 0.6 ? [S(t * 1.3) * 9, -5] : [S(t * 0.8) * 5, 1];
      mo(P, 0, 0, 1, { t: P.still ? 1 : t, mood, want: cover * 0.35, look, eyes: cover > 0.5 ? 0 : hush > 0.6 || j ? 1 : undefined, noArms: true, still: P.still });
      // paws: resting on the edge of the box, or clamped over its ears
      for (const sd of [-1, 1]) { const hx = lerp(sd * 62, sd * 66, cover), hy = lerp(-16, -110 + (P.still ? 0 : S(t * 13 + sd) * 2), cover), c = C.t('gold', -0.1); P.limb([sd * 74, lerp(-30, -46, cover), sd * lerp(80, 96, cover), lerp(-20, -80, cover), hx, hy], [24, 21, 22], c, { ink: 3 }); P.at(hx, hy, 1, sd * lerp(0.2, -0.5, cover), () => { P.oval(0, 0, 22, 20, c, { ink: 3.2, shade: 3 }); for (const b of [-9, 0, 9]) P.stroke([b, lerp(4, -4, cover), b, lerp(15, -14, cover)], 2.4); }); }
      if (hush > 0.75 && mute && this.shown.fx < 0.02) { const u = P.still ? 0.4 : (q * 0.5) % 1; P.letters('?', 84 + S(u * 6) * 5, -170 - u * 24, 40, 'cream', { edge: 7, weight: 900, alpha: S(u * Math.PI) }); }
    });
  }
}

// ── three switches ───────────────────────────────────────
// Each one's a picture in a frame with a paper tab along the bottom that slides.
const W = 106, H = 112, FR = '4,5! 54,3 102,6! 104,36 101,70! 52,72 5,69! 3,36';
class Switch extends Toy {
  constructor(name, on, set, look) {
    super(W, H, { over: [22, 10, 6, 10], cls: 'switch', tag: 'button' }); this.on = on; this.s = on ? 1 : 0; this.since = 9; this.name = name; this.art = look; const b = this.box; b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', name); b.setAttribute('aria-checked', on);
    b.onclick = () => { this.on = !this.on; this.since = 0; b.setAttribute('aria-checked', this.on); sound.slide(this.on); haptics.tick(0.45); set(this.on); };
  }
  force(on) { if (this.on !== on) { this.on = on; this.since = 0; this.box.setAttribute('aria-checked', on); } }
  move(dt) { this.since += dt; const to = this.on ? 1 : 0; this.s += (to - this.s) * Math.min(1, dt * 16); if (Math.abs(to - this.s) < 0.01) this.s = to; }
  paint(P, t, q) {
    const C = P.C, k = this.s, pop = this.since < 0.4 && !P.still ? S(this.since * 20) * (0.4 - this.since) * 0.3 : 0; card(P, FR, this.bg(C, k), { t: 4, lift: 4, ink: 3.2 }); P.clip(FR, () => this.back(P, t, q, k)); P.at(53, 68, [1 + pop, 1 - pop], 0, () => { P.g.translate(-53, -68); this.scene(P, t, q, k); });
    // the tab: pull it along its slot
    P.shape('6,80! 54,79 100,81! 101,94 100,108! 52,109 6,107! 5,94', C.t(k > 0.5 ? 'teal' : 'stone', k > 0.5 ? -0.12 : 0.16), { ink: 3 }); P.flat(poly(8, 82, 98, 82, 98, 87, 8, 87), '#17111c', 0.28);
    P.letters('ON', 27, 102, 22, 'cream', { neat: true, alpha: clamp01(k * 2 - 1), weight: 900 }); P.letters('OFF', 78, 102, 21, 'ink', { neat: true, alpha: clamp01(1 - k * 2) * 0.72, weight: 900 });
    P.at(lerp(27, 79, k), 94, 1, (k - 0.5) * 0.1 + S(k * Math.PI) * 0.1, () => { card(P, poly(-20, -15.5, 20, -16, 21, 14, -21, 15), 'cream', { t: 3, lift: 4, ink: 3 }); for (const x of [-7, 0, 7]) P.stroke([x, -7, x, 7], 2.2, C.t('brown', 0.35), { flat: true }); });
  }
  bg(C, k) { return mix(C.t('stone', 0.12), C.t('sage', 0.1), k); } back() {} scene() {}
}
// Music: a gramophone. Off: somebody's put a sock in it.
export class MusicSwitch extends Switch {
  bg(C, k) { return mix(C.t('stone', 0.2), C.t('pink', 0.22), k); }
  back(P, t, q, k) { const C = P.C; P.flat(poly(-5, 52, 115, 52, 115, 80, -5, 80), C.t('brown', 0.18)); P.stroke([-5, 52, 115, 52], 2.4); }
  scene(P, t, q, k) {
    const C = P.C, b = P.still ? 0 : k * S(q * 9) * 0.05; P.shape(poly(24, 46, 70, 46, 73, 66, 21, 66), 'wood', { ink: 2.8, shade: 3 }); P.oval(47, 45, 24, 6, 'ink', { ink: 2 }); P.oval(47, 44.4, 8, 2.4, 'red', { ink: 0 }); P.limb([72, 56, 80, 56, 80, 62], [3, 3], 'ink', { ink: 0 }); P.oval(80, 62 + (P.still ? 0 : k * S(q * 7) * 3), 3.4, 3.4, 'gold', { ink: 2 });
    P.at(50, 40, [1 + b, 1 - b], lerp(0.22, 0, k), () => { P.limb([0, 4, 3, -8, -4, -16], [6, 7, 9], 'gold', { ink: 2.6 }); P.shape([-3, -12, -14, -22, -34, -28, -30, -48, -12, -58, 12, -52, 18, -34, 8, -16], 'gold', { ink: 3.2, shade: 5 }); P.oval(-9, -40, 21, 13, C.t('brown', -0.2), { ink: 2.6 }); if (k < 0.5) { P.at(-9, -42, 1 - k, -0.15, () => { P.shape([-13, 4, -14, -14, -2, -22, 10, -16, 13, 4, 0, 8], 'red', { ink: 2.6, shade: 3 }); P.stroke([-13, -6, 11, -8], 4, 'cream', { flat: true }); P.shape([-4, -20, -10, -34, 4, -40, 14, -32, 9, -18], 'red', { ink: 2.6 }); P.stroke([-9, -27, 11, -28], 3.4, 'cream', { flat: true }); }); } });
    if (k > 0.5) for (let i = 0; i < 3; i++) { const u = P.still ? 0.3 + i * 0.25 : (q * 0.55 + i / 3) % 1; note(P, 30 - u * 22 + S(u * 7 + i) * 6, 8 - u * 24, 0.5 * S(u * Math.PI) * k, S(u * 5) * 0.4, ['red', 'teal', 'cream'][i], i === 1); }
  }
}
// Buzz: a bee. Off: fast asleep on its back.
export class BuzzSwitch extends Switch {
  bg(C, k) { return mix(C.t('navy', 0.28), C.t('sage', 0.3), k); }
  back(P, t, q, k) { const C = P.C; P.flat('-5,56 30,50 70,56 115,50 115,80! -5,80!', mix(C.t('navy', 0.1), C.t('teal', 0.2), k)); for (const [x, c] of [[18, 'red'], [92, 'pink']]) { P.stroke([x, 62, x + 1, 40], 2.4, 'teal'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; P.oval(x + 1 + Math.cos(a) * 6 * (0.5 + 0.5 * k), 38 + S(a) * 6, 4, 4, C.t(c, 0.1), { ink: 1.6 }); } P.dot(x + 1, 38, 3, 'gold'); } }
  scene(P, t, q, k) {
    const C = P.C, z = P.still ? 0 : k * S(t * 60) * 1.6, X = 54 + k * S(q * 2.2) * 15, Y = lerp(58, 32 + S(q * 4.4) * 7, k); if (k > 0.6 && !P.still) { const p = []; for (let i = 0; i < 9; i++) { const T = q - i * 0.09; p.push(54 + S(T * 2.2) * 15 - Math.cos(T * 2.2) * 5, 34 + S(T * 4.4) * 7); } for (let i = 1; i < 8; i += 2) P.stroke(p.slice(i * 2, i * 2 + 4), 1.8, 'ink', { flat: true }); }
    P.at(X + z, Y, [Math.cos(q * 2.2) < 0 && k > 0.5 ? -1 : 1, lerp(-1, 1, clamp01(k * 1.6 - 0.3)) || 0.05], S(q * 3) * 0.12 * k, () => {
      const f = P.still ? 0.5 : k * (0.5 + 0.5 * S(t * 47)); for (const s of [0, 1]) P.at(-2 + s * 7, -11, 1, lerp(-1.7, -0.5 - f * 0.7, k) + s * 0.5, () => P.shape([0, 0, 6, -10, 3, -23, -7, -22, -8, -9], 'white', { ink: 2.2 }));
      P.shape([-20, 0, -14, -11, 2, -14, 17, -9, 22, 0, 16, 10, 0, 13, -14, 10], 'gold', { ink: 3, shade: 3 }); for (const x of [-8, 2]) P.pen(P.line([x, -12, x + 2, 0, x, 12], false), 6, 'ink', { flat: true }); P.shape([-20, -2, -28, 0, -20, 4], 'ink', { ink: 1.4 }); if (k < 0.5) P.stroke([12, -2, 15, 1, 19, -2], 2.4); else { P.dot(14, -2, 3.2, 'ink'); P.dot(13, -3.2, 1, 'white'); } P.stroke([12, 5, 15, 7, 18, 5], 2); P.stroke([14, -9, 18, -19, 23, -20], 2); P.dot(23, -20, 2.4, 'ink'); });
    if (k < 0.4) { const u = P.still ? 0.5 : (q * 0.4) % 1; P.letters('z', 78 + S(u * 5) * 4, 38 - u * 22, 17 + u * 9, 'cream', { edge: 4, alpha: S(u * Math.PI) }); }
  }
}
// Less flashing: the sun stops showing off, and turns out to be the moon.
export class CalmSwitch extends Switch {
  bg(C, k) { return mix(C.t('gold', 0.42), C.t('navy', 0.08), k); }
  back(P, t, q, k) { const C = P.C; if (k < 0.6) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + (P.still ? 0 : Math.floor(q * 6) % 2 * 0.31) * (1 - k); P.flat([[53, 36, true], [53 + Math.cos(a) * 90, 36 + S(a) * 90, true], [53 + Math.cos(a + 0.3) * 90, 36 + S(a + 0.3) * 90, true]], C.t('gold', 0.1), 1 - k); } else for (let i = 0; i < 9; i++) P.dot(8 + rnd(i) * 92, 8 + rnd(i * 3) * 40, 1 + rnd(i * 2), 'cream'); P.flat('-5,60 30,54 60,60 115,53 115,80! -5,80!', mix(C.t('red', 0.1), C.t('navy', -0.35), k)); }
  scene(P, t, q, k) {
    const C = P.C, r = 20, n = 12, d = [], tw = P.still ? 0 : S(q * 11) * 4; for (let i = 0; i < n; i++) { const a = i / n * TAU + (P.still ? 0 : q * 0.8 * (1 - k)); d.push([53 + Math.cos(a) * r, 36 + S(a) * r, true], [53 + Math.cos(a + 0.26) * (r + (13 + (i % 2 ? tw : -tw)) * (1 - k)), 36 + S(a + 0.26) * (r + (13 + (i % 2 ? tw : -tw)) * (1 - k)), true]); }
    P.shape(d, mix(C.gold, C.t('cream', -0.04), k), { ink: 3, shade: 4 }); if (k > 0.5) { P.stroke([42, 35, 46, 38, 50, 35], 2.6); P.stroke([57, 35, 61, 38, 65, 35], 2.6); P.stroke([50, 45, 54, 47, 58, 45], 2.2); P.shape([36, 26, 44, 13, 58, 11, 80, 26, 70, 28, 71, 22, 60, 20, 71, 27], 'teal', { ink: 2.8, shade: 3 }); P.limb([35, 27, 53, 18, 71, 27], [6, 7, 6], 'cream', { ink: 2.2 }); P.oval(80, 29, 5, 5, 'cream', { ink: 2.2 }); }
    else { P.oval(46, 33, 5.4, 6, 'white', { ink: 2.2 }); P.oval(61, 33, 5.4, 6, 'white', { ink: 2.2 }); P.dot(47 + tw * 0.4, 34, 2.8, 'ink'); P.dot(62 + tw * 0.4, 34, 2.8, 'ink'); P.shape([45, 42, 53, 44, 62, 42, 58, 50, 49, 50], 'ink', { ink: 1.6 }); }
  }
}

// Tidy menus: a chest of drawers. Everything's hanging out of it, or everything's away.
export class TidySwitch extends Switch {
  bg(C, k) { return mix(C.t('red', 0.42), C.t('cream', -0.05), k); }
  back(P, t, q, k) { const C = P.C, a = (1 - k) * 16; for (let i = 0; i < 9; i++) P.flat([[i * 15 - 8 + a, -4, true], [i * 15 - 1 + a, -4, true], [i * 15 - 1 - a, 60, true], [i * 15 - 8 - a, 60, true]], mix(C.t('red', 0.22), C.t('sage', 0.35), k), 0.8); P.flat(poly(-5, 60, 115, 60, 115, 80, -5, 80), C.t('brown', 0.12)); P.stroke([-5, 60, 115, 60], 2.4); }
  scene(P, t, q, k) {
    const C = P.C, m = 1 - k, w = P.still ? 0 : S(q * 6) * m, d = (i, o, fn) => { const y = 25 + i * 13.5, z = o * m; P.dark(poly(33, y, 75, y, 75, y + 11, 33, y + 11), 0.65); fn(y, z); const g = z * 0.5; P.shape(poly(32 - g, y + z * 0.7, 76 + g, y + z * 0.6, 76 + g, y + 11.5 + z, 32 - g, y + 11.5 + z), ['teal', 'gold', 'red'][i], { ink: 2.5, shade: 2 }); P.oval(54, y + 6 + z * 0.8, 2.8, 2.8, 'cream', { ink: 1.8 }); };
    P.at(54 + w * 0.8, 40, 1, w * 0.02 - m * 0.05, () => { P.g.translate(-54, -40);
      P.limb([34, 64, 33, 69], [4, 3], 'ink', { ink: 0 }); P.limb([74, 64, 75, 69], [4, 3], 'ink', { ink: 0 }); P.shape(poly(28, 19, 80, 18, 78, 66, 30, 66), 'wood', { ink: 3, shade: 4 });
      if (m > 0.05) { P.at(46, 18, m, -0.12 + w * 0.05, () => { P.shape(poly(-14, -6, 14, -7, 14, 0, -14, 0), 'cream', { ink: 2 }); P.at(3, -7, 1, 0.14, () => P.shape(poly(-12, -6, 13, -6, 13, 0, -12, 0), 'pink', { ink: 2 })); P.at(-2, -13, 1, -0.2, () => P.shape(poly(-11, -7, 11, -6, 11, 0, -11, 0), 'teal', { ink: 2 })); P.oval(4, -25, 6, 6, 'gold', { ink: 2 }); }); }
      if (k > 0.3) P.at(54, 18, (k - 0.3) / 0.7, 0, () => { P.stroke([0, -8, 1, -20], 2.6, 'teal'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 0.3; P.oval(1 + Math.cos(a) * 5.4, -23 + S(a) * 5.4, 4.2, 4.2, 'red', { ink: 1.6 }); } P.dot(1, -23, 3, 'gold'); P.shape([[-7, -10, true], [7, -10, true], [5, 0, true], [-5, 0, true]], 'teal', { ink: 2.2 }); });
      d(2, 5, (y, z) => { if (z > 0.3) P.at(68, y + 3, m, 0.2, () => P.shape([[0, 0, true], [10, 2, true], [13, 13, true], [24, 15], [23, 22], [8, 21], [2, 14]], 'cream', { ink: 2 })); });
      d(0, 7, (y, z) => { if (z > 0.3) P.at(38, y + 3, m, 0, () => P.limb([0, 2, -10, -4 + w, -14, 6, -20, 3 + w * 2], [5, 6, 6, 4], 'red', { ink: 2 })); });
      d(1, 11, (y, z) => { if (z > 0.3) { P.at(62, y + 2, m, 0.3, () => P.shape(poly(-6, -9, 7, -11, 9, 4, -5, 5), 'cream', { ink: 2 })); P.at(46, y + 4, m, 0, () => { P.oval(0, -4, 7, 7, 'gold', { ink: 2 }); P.dot(-2.4, -5 , 1.6, 'ink'); P.dot(2.8, -5, 1.6, 'ink'); }); } });
    });
  }
}

// ── the record shelf ─────────────────────────────────────
// One hand-made sleeve for each kind of music. The one that's on slides its
// record out, and whoever lives on the cover starts moving.
const SW = 64, SH = 94;
const covers = {
  // a cardboard box with a handle, and a dancer on a spring
  box(P, t, on) { const C = P.C, a = on ? t * 4 : 0.6, h = on ? 1 : 0.55; P.flat(poly(0, 0, 60, 0, 60, 60, 0, 60), C.t('pink', 0.18)); for (let i = 0; i < 6; i++) P.dot(6 + i * 10, 8 + (i % 2) * 7, 1.6, C.t('pink', 0.6)); P.shape(poly(12, 34, 20, 20, 52, 20, 44, 34), C.t('red', -0.1), { ink: 2.2 }); P.limb([28, 36, 30, 32 - 4 * h, 26, 30 - 8 * h, 29, 27 - 10 * h], [2.4, 2.4], 'stone', { ink: 1.2 }); P.at(29 + (on ? S(t * 5) * 2 : 0), 25 - 12 * h, on ? [Math.cos(t * 5) * 0.4 + 0.7, 1] : 1, 0, () => { P.shape([-9, 8, 0, -4, 9, 8, 0, 11], 'gold', { ink: 2 }); P.limb([-3, 1, -9, -5], [2.4, 2], C.skinN, { ink: 1.2 }); P.limb([3, 1, 9, -6], [2.4, 2], C.skinN, { ink: 1.2 }); P.oval(0, -7, 4.6, 4.8, C.skinN, { ink: 2 }); P.oval(0, -12, 2.6, 2.4, 'ink', { ink: 0 }); }); P.shape(poly(10, 34, 46, 33, 47, 56, 9, 57), 'red', { ink: 2.8, shade: 4 }); P.shape(poly(22, 41, 34, 41, 34, 50, 22, 50), 'gold', { ink: 1.8 }); P.stroke([47, 45, 53, 45, 53 + Math.cos(a) * 5, 45 + S(a) * 7], 2.8); P.dot(53 + Math.cos(a) * 5, 45 + S(a) * 7, 3, 'gold'); },
  // Soup, asleep in headphones, on a warm record
  lofi(P, t, on) { const C = P.C; P.flat(poly(0, 0, 60, 0, 60, 60, 0, 60), C.t('teal', -0.1)); P.oval(44, 14, 8, 8, C.t('gold', 0.4), { ink: 0 }); for (let i = 0; i < 7; i++) { const u = on ? (t * 0.7 + rnd(i)) % 1 : rnd(i); P.stroke([6 + i * 9 - u * 4, u * 40, 4 + i * 9 - u * 4, u * 40 + 6], 1.4, C.t('sage', 0.2), { flat: true }); } P.shape(poly(0, 46, 60, 45, 60, 60, 0, 60), 'wood', { ink: 2.2 }); P.at(29, 53, 0.33, on ? S(t * 2.2) * 0.05 : 0, () => { soup(P, 0, 0, 1, { t: on ? t * 0.6 : 1, pose: 'loaf', lid: 1, eyes: 0 }); }); const nod = on ? S(t * 2.2) * 1.2 : 0; P.stroke([11, 31 + nod, 15, 20 + nod, 24, 18 + nod, 30, 26 + nod], 3.4); P.oval(12, 32 + nod, 4, 5.4, 'red', { ink: 2 }); P.oval(31, 30 + nod, 4, 5.4, 'red', { ink: 2 }); },
  // a paper city that lights up in stripes
  synth(P, t, on) { const C = P.C; P.flat(poly(0, 0, 60, 0, 60, 60, 0, 60), C.t('navy', -0.35)); P.oval(30, 30, 17, 17, 'red', { ink: 0 }); for (let i = 0; i < 4; i++) P.flat(poly(10, 27 + i * 5.4, 50, 27 + i * 5.4, 50, 28.6 + i * 5.8, 10, 28.6 + i * 5.8), C.t('navy', -0.35)); for (let i = 0; i < 7; i++) { const h = 9 + rnd(i + 2) * 8 + (on ? Math.max(0, S(t * 8 - i * 0.9)) * 14 : 4); P.shape(poly(3 + i * 8, 47 - h, 9 + i * 8, 47 - h, 9 + i * 8, 48, 3 + i * 8, 48), ['gold', 'teal', 'pink'][i % 3], { ink: 1.8 }); } P.flat(poly(0, 47, 60, 47, 60, 60, 0, 60), C.t('teal', -0.35)); for (let i = -3; i < 4; i++) P.stroke([30 + i * 5, 47, 30 + i * 15, 61], 1.4, C.t('teal', 0.3), { flat: true }); const y = 49 + (on ? (t * 6) % 6 : 2); for (let i = 0; i < 3; i++) P.stroke([0, y + i * i * 2.4, 60, y + i * i * 2.4], 1.4, C.t('teal', 0.3), { flat: true }); },
  // a little handheld, and something in it that wants feeding
  chip(P, t, on) { const C = P.C, f = on ? Math.floor(t * 4) % 2 : 0; P.flat(poly(0, 0, 60, 0, 60, 60, 0, 60), 'gold'); for (let i = 0; i < 5; i++) P.flat(poly(i * 14, 0, i * 14 + 7, 0, i * 14 + 7, 60, i * 14, 60), C.t('gold', 0.25)); P.at(30, 32, 1, on ? S(t * 6) * 0.05 : -0.05, () => { P.dark(poly(-15, -23, 21, -23, 21, 28, -15, 28), 0.3); P.shape(poly(-18, -26, 17, -26, 18, 20, 11, 26, -18, 26), C.t('cream', -0.1), { ink: 2.8, shade: 3 }); P.shape(poly(-13, -21, 13, -21, 13, 1, -13, 1), C.t('teal', -0.2), { ink: 2.2 }); for (const [x, y] of [[-6, -15], [0, -15], [-9, -12], [-3, -12], [3, -12], [-9, -9], [-6, -9], [0, -9], [3, -9], [-6, -6], [-3, -6], [0, -6], [-9, -3 - f], [3, -3 - f]]) P.g.fillStyle = C.t('sage', 0.3), P.g.fillRect(x + (on ? Math.round(S(t * 2) * 3) : 0) + 2, y - f, 3, 3); P.shape(poly(-13, 9, -9, 9, -9, 5, -5, 5, -5, 9, -1, 9, -1, 13, -5, 13, -5, 17, -9, 17, -9, 13, -13, 13), 'ink', { ink: 0 }); P.oval(5, 14, 3.4, 3.4, 'red', { ink: 1.6 }); P.oval(12, 9, 3.4, 3.4, 'red', { ink: 1.6 }); }); },
  // four cards that can't decide
  shuffle(P, t, on) { const C = P.C; P.flat(poly(0, 0, 60, 0, 60, 60, 0, 60), C.t('sage', -0.12)); const cs = ['red', 'teal', 'navy', 'gold'], u = on ? t * 0.9 : 0.35; for (let j = 0; j < 4; j++) { const i = (j + Math.floor(u)) % 4, k = u % 1, top = j === 0, lift = top ? S(k * Math.PI) : 0; P.at(30 + (j - 1.5) * 8 + (top ? lerp(0, 24, ease(k)) - lift * 4 : -8 * ease(k)), 34 - lift * 15, 1, (j - 1.5) * 0.16 + lift * 0.5, () => { P.shape(poly(-10, -16, 10, -16, 10, 16, -10, 16), 'cream', { ink: 2.4 }); P.shape(poly(-7, -13, 7, -13, 7, 13, -7, 13), cs[i], { ink: 0 }); note(P, 0, 1, 0.42, 0, 'cream', i % 2); }); } P.letters('?', 48, 24, 24, 'cream', { edge: 5, weight: 900, tilt: on ? S(t * 4) * 0.2 : 0.1 }); },
};
export class Sleeve extends Toy {
  constructor(id, name, pick) { super(SW, SH, { over: [24, 6, 4, 6], cls: 'sleeve', tag: 'button', fps: 16 }); this.id = id; this.name = name; this.on = false; this.live = false; this.o = 0; this.box.type = 'button'; this.box.onclick = pick; this.box.setAttribute('role', 'radio'); this.box.setAttribute('aria-label', name); this.box.dataset.id = id; }
  // Only the one that's picked is worth redrawing.
  move(dt) { const to = this.on ? 1 : 0; if (this.o === to && !this.on && this.drawn) return false; this.o += (to - this.o) * Math.min(1, dt * 11); if (Math.abs(to - this.o) < 0.01) this.o = to; }
  paint(P, t, q) {
    const C = P.C, o = this.o, up = o * 7 + (this.live && !P.still ? Math.abs(S(q * 6)) * 2.4 : 0), L = this.name.toUpperCase();
    // the record, on its way out
    if (o > 0.02) P.at(32, 30 - up - o * 9, 1, this.live && !P.still ? q * 3 : 0.4, () => { P.oval(0, 0, 25, 25, 'ink', { ink: 2 }); P.pen(P.line([-19, 0, 0, -19, 19, 0, 0, 19, -19, 0]), 1.2, C.t('stone', -0.3), { flat: true }); P.oval(0, 0, 8, 8, 'red', { ink: 0 }); P.dot(4, -3, 1.6, 'cream'); });
    P.at(32, 44 - up, 1 + o * 0.03, (o ? (P.still ? 0 : S(q * 2) * 0.02) : 0), () => {
      card(P, poly(-30, -31, 30, -31, 30, 46, -30, 46), o > 0.5 ? 'teal' : 'cream', { t: 3, lift: 3 + o * 5, ink: 2.8 }); P.g.save(); P.g.translate(-26, -27); P.g.scale(52 / 60, 46 / 60); P.clip(poly(0, 0, 60, 0, 60, 60, 0, 60), () => covers[this.id](P, this.live && !P.still ? q : 1.2, this.live && !P.still)); P.g.restore(); P.pen(P.line(poly(-26, -27, 26, -27, 26, 19, -26, 19), true), 2.2);
      const w = L === 'CHIPTUNE' ? 'CHIP-\nTUNE' : L.replace(' ', '\n'), two = w.includes('\n'); P.letters(w, 0, two ? 31.5 : 39, two ? 15 : w.length > 6 ? 15.4 : 17, o > 0.5 ? 'cream' : 'ink', { neat: true, weight: 900, lead: 0.8 });
    });
  }
}

// ── Mo, looking through a hole in the page ───────────────
// You've stopped playing, and it's noticed. It watches your finger. Ignore it
// for long enough and it sulks, and turns its back. Prod it and it ducks.
export class Peephole extends Toy {
  constructor() {
    super(150, 58, { over: [10, 10, 12, 10], cls: 'peep0', fps: 18, k: 2.8 }); this.up = -0.4; this.duck = 0; this.quiet = 0; this.look = [-6, 4]; this.turn = 0;
    const see = e => { if (!this.box.isConnected) { for (const t of ['pointerdown', 'pointermove']) window.removeEventListener(t, see, true); return; } const [x, y] = this.at(e); this.look = [Math.max(-9, Math.min(9, (x - 75) / 22)), Math.max(-7, Math.min(9, (y - 30) / 34))]; if (e.type === 'pointerdown') { this.quiet = 0; if (this.sulk) { this.sulk = false; this.duck = 0.3; } } }; for (const t of ['pointerdown', 'pointermove']) window.addEventListener(t, see, true);
    this.box.onclick = () => { this.duck = 0.9; sound.unlock(); sound.prod('mo', Math.floor(this.t * 3)); haptics.tick(0.4); };
  }
  move(dt) { this.duck = Math.max(0, this.duck - dt); this.quiet += dt; if (this.quiet > 9 && !this.sulk) { this.sulk = true; if (!this.calm) sound.squeak(true); } const to = this.duck > 0 ? 0 : 1; this.up += (to - this.up) * Math.min(1, dt * (to ? 7 : 20)); this.turn += ((this.sulk ? 1 : 0) - this.turn) * Math.min(1, dt * 6); }
  paint(P, t, q) {
    const C = P.C, k = this.up, w = Math.cos(this.turn * Math.PI); const H = [[4, 30, true], [16, 14, true], [27, 17, true], [40, 6, true], [58, 9, true], [74, 3, true], [93, 8, true], [110, 5, true], [121, 14, true], [136, 15, true], [147, 31, true], [134, 42, true], [126, 53, true], [104, 50, true], [88, 57, true], [66, 52, true], [47, 56, true], [30, 47, true], [15, 46, true]];
    P.shape(H.map(([x, y, c]) => [75 + (x - 75) * 1.045, 30 + (y - 30) * 1.14, c]), 'white', { ink: 2.4 }); P.shape(H, '#17111c', { ink: 2.6 });
    P.clip(H, () => { P.at(75, 78 + (1 - k) * 70, [0.62 * Math.max(0.15, Math.abs(w)), 0.62], P.still ? 0 : S(q * 1.6) * 0.05, () => mo(P, 0, 0, 1, { t: P.still ? 1 : t, back: w < 0, look: this.look, eyes: 1, noArms: true, still: P.still })); P.flat(shift(H, 0, -47), '#17111c', 0.4); });
    if (k > 0.4 && w > 0) for (const x of [20, 128]) P.at(x, 47, 0.42, x < 75 ? 0.3 : -0.3, () => { const c = C.t('gold', -0.1); P.oval(0, 0, 24, 18, c, { ink: 3.4, shade: 3 }); for (const b of [-9, 0, 9]) P.stroke([b, 2, b, 14], 2.8); });
    P.shape([[88, 57, true], [104, 50, true], [108, 66, true], [97, 69, false]], C.t('cream', -0.1), { ink: 2.2, shade: 2 });
  }
}

// ── one ending, on a card ────────────────────────────────
// The big one tips towards your finger, and shows you its back if you flick it.
export class CardToy extends Toy {
  constructor(kind, has, small) { super(...(small ? [70, 96] : [340, 300]), { over: small ? [8, 8, 8, 8] : [20, 0, 10, 0], cls: small ? 'mini' : 'bigcard', tag: small ? 'button' : 'div', fps: small ? 4 : 20 }); this.kind = kind; this.has = has; this.small = small; this.flip = small ? 0 : 1; this.tx = this.ty = this.x = this.y = 0; if (!small) this.drag({ down: p => { this.p0 = p[0]; this.lean(p); sound.unlock(); }, move: p => this.lean(p), up: () => { this.tx = this.ty = 0; } }); else this.box.type = 'button'; }
  lean([x, y]) { this.tx = clamp01(x / 340) * 2 - 1; this.ty = clamp01(y / 300) * 2 - 1; }
  move(dt) { if (this.small) return !this.drawn; const f = Math.min(1, dt * 9); this.x += (this.tx - this.x) * f; this.y += (this.ty - this.y) * f; this.flip = Math.max(0, this.flip - dt * 3.4); if (!this.flip) this.ink = Math.min(1, (this.ink || 0) + dt * 0.9); }
  paint(P, t, q) { if (this.small) { endcard(P, this.kind, 35, 48, 0.62, 0, { found: this.has, dark: true, t }); return; } if (!this.neat) whitepen(P, this.has ? this.kind : 'none', P.still ? 1 : this.ink || 0); const f = P.still ? 0 : Math.floor(this.flip * 6) / 6, w = Math.cos(f * Math.PI); P.at(170 + this.x * 9, 152 + this.y * 5, [Math.max(0.06, Math.abs(w)), 1], this.x * 0.06 + (P.still ? 0 : S(q * 0.9) * 0.012), () => { if (w < 0) card(P, poly(-98, -138, 98, -138, 98, 138, -98, 138), 'red', { t: 4, lift: 9 }); else endcard(P, this.kind, 0, 0, 1.95, 0, { found: this.has, dark: true, t }); }); }
}
