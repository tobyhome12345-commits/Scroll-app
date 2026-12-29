// The difficulty slider. Four stops, and it snaps to them. Mo rides along the
// line, and the further you push him the less he looks like a friend.
import { MODES, rank } from '../config.js';
import { Ink, lerp, clamp01, ease, rnd, mix, TAU } from '../art/ink.js';
import { mo, eye } from '../art/cast.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';

const W = 340, H = 214, X0 = 60, X1 = W - 62, Y = 168, S = Math.sin;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const at = k => lerp(X0, X1, k / 3);

export class ModeSlider {
  // change(id) fires when it settles on a new stop.
  constructor(id, change, { calm = false } = {}) {
    this.n = rank(id); this.k = this.n; this.change = change; this.calm = calm; this.t = 0;
    this.c = el('canvas'); this.h = el('h3'); this.p = el('p'); this.el = el('div', { className: 'modes' }, this.c, this.h, this.p);
    const c = this.c; c.width = W * 2.5; c.height = H * 2.5; c.setAttribute('role', 'slider'); c.setAttribute('aria-label', 'Difficulty'); c.setAttribute('aria-valuemin', 0); c.setAttribute('aria-valuemax', 3); c.tabIndex = 0;
    const move = e => { const r = c.getBoundingClientRect(), k = clamp01(((e.clientX - r.left) / r.width * W - X0) / (X1 - X0)) * 3; this.drag = k; const n = Math.round(k); if (n !== this.n) this.pick(n); };
    c.addEventListener('pointerdown', e => { e.preventDefault(); this.id = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch {} sound.unlock(); move(e); });
    c.addEventListener('pointermove', e => { if (this.id === e.pointerId) move(e); });
    const up = e => { if (this.id !== e.pointerId) return; this.id = null; this.drag = null; if (this.sent !== this.n) { this.sent = this.n; this.change(this.mode); } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); this.pick(Math.max(0, Math.min(3, this.n + d))); this.sent = this.n; this.change(this.mode); } });
    this.sent = this.n; this.words(); this.loop();
  }
  get mode() { return MODES[this.n].id; }
  pick(n) { if (n === this.n) return; this.n = n; sound.stop(n); haptics.thud(0.25 + n * 0.22, 14 + n * 16); this.words(); }
  words() { const m = MODES[this.n]; this.h.textContent = m.name; this.p.textContent = m.line; this.el.dataset.mode = m.id; this.c.setAttribute('aria-valuenow', this.n); this.c.setAttribute('aria-valuetext', m.name); }
  loop() { let last = 0; const f = now => { if (this.seen && !this.el.isConnected) return; if (this.el.isConnected) this.seen = true; requestAnimationFrame(f); if (now - last < 45) return; const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now; this.t += dt; const to = this.drag === null || this.drag === undefined ? this.n : lerp(this.n, this.drag, 0.55); this.k += (to - this.k) * Math.min(1, dt * 14); this.paint(); }; requestAnimationFrame(f); }

  paint() {
    const g = this.c.getContext('2d'), k = this.k, d = clamp01(k / 3), t = this.calm ? 0.6 + Math.round(this.t * 0.5) * 0.01 : this.t; g.setTransform(2.5, 0, 0, 2.5, 0, 0); g.clearRect(0, 0, W, H);
    const P = new Ink(g, 0.55 * ease((k - 1.4) / 1.6)), C = P.C, bad = clamp01(k - 1), dead = clamp01(k - 2), box = '6,8! 120,5 334,9! 336,110 333,206! 170,209 7,205! 4,100'; P.boil = Math.floor(t * 5) % 3;
    const bg = k < 1 ? mix(C.sage, C.teal, k * 0.75) : k < 2 ? mix(mix(C.sage, C.teal, 0.75), C.navy, k - 1) : mix(C.navy, C.ink, (k - 2) * 0.9);
    P.shape(box, bg, { ink: 4.4 }); P.clip(box, () => {
      // Sunny hills that dry up, then something behind them opening its eyes.
      if (k < 2) { g.save(); g.globalAlpha = 1 - k / 2; P.oval(286, 48 + k * 34, 21, 21, 'gold', { ink: 0 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.1; P.stroke([286 + Math.cos(a) * 27, 48 + k * 34 + S(a) * 27, 286 + Math.cos(a) * 34, 48 + k * 34 + S(a) * 34], 2.6, 'gold'); } g.restore(); }
      P.flat('-10,150 60,118 130,140 210,112 290,136 350,116 350,220! -10,220!', mix(C.t('teal', 0.1), C.t('navy', -0.5), d), 0.9);
      const eyes = [[36, 40, 11], [92, 66, 8], [150, 34, 13], [206, 72, 8], [252, 38, 11], [310, 78, 12], [62, 92, 7], [122, 98, 6], [284, 106, 7], [186, 104, 5]]; eyes.forEach(([x, y, r], i) => { const o = clamp01((k - 1.55 - i * 0.1) * 2.4), bl = !this.calm && S(t * 1.3 + i * 2.1) > 0.985 ? 0.1 : 1; if (o > 0.02) { const h = r * 0.95 * o * bl; P.shape([[x - r * 1.35, y, true], [x, y - h, false], [x + r * 1.35, y, true], [x, y + h, false]], C.t('cream', -0.06), { ink: 2 }); if (h > r * 0.4) { const kx = (at(k) - x) * 0.02, ky = (Y - y) * 0.02; P.dot(x + kx, y + ky, r * 0.46, i % 3 ? 'ink' : 'red'); P.dot(x + kx, y + ky, r * 0.2, 'ink'); } } });
      if (dead > 0) for (let i = 0; i < 7; i++) { const x = 20 + i * 52 + rnd(i) * 14, l = (28 + rnd(i * 3) * 30) * dead; P.flat([[x - 6, 0, true], [x + S(t + i) * 1.5, l, true], [x + 7, 0, true]], 'ink'); }
    });
    // The line: a friendly wobble, then thorns.
    const q = [], jag = i => (i % 2 ? -1 : 1) * 5.5 * dead * (0.6 + rnd(i) * 0.9); for (let i = 0; i <= 28; i++) { const x = lerp(X0 - 10, X1 + 10, i / 28), far = clamp01((x - at(0.8)) / 160); q.push([x, Y + S(i * 0.7) * 1.6 + jag(i) * far + (this.calm ? 0 : S(t * 22 + i * 1.7) * 0.8 * dead * far), dead * far > 0.3]); }
    P.pen(P.line(q, false), 13, 'ink', { flat: true }); P.pen(P.line(q, false), 6.5, k > 1.6 ? 'red' : 'cream', { flat: true });
    if (bad > 0.02) for (let i = 0; i < 9; i++) { const u = 0.36 + i * 0.072, x = lerp(X0, X1, u), up = i % 2 ? 1 : -1, l = (5 + 7 * rnd(i + 3)) * clamp01(bad * 1.6 - i * 0.08 + dead); if (l > 1) P.shape([[x - 4, Y + up * 4, true], [x + 3, Y + up * (4 + l), true], [x + 5, Y + up * 4, true]], k > 1.6 ? 'red' : 'cream', { ink: 2.4 }); }
    // Four stops
    for (let i = 0; i < 4; i++) { const x = at(i), on = Math.abs(i - k) < 0.5; if (i === 3) { P.shape([[x - 11, Y - 7], [x, Y - 13], [x + 11, Y - 7], [x + 8, Y + 5], [x + 5, Y + 11, true], [x - 5, Y + 11, true], [x - 8, Y + 5]], C.t('cream', -0.08), { ink: 3 }); P.dot(x - 4.4, Y - 2, 2.9, 'ink'); P.dot(x + 4.4, Y - 2, 2.9, 'ink'); P.stroke([x - 2, Y + 7, x - 2, Y + 11], 1.5); P.stroke([x + 2, Y + 7, x + 2, Y + 11], 1.5); } else P.oval(x, Y, 9 - i * 0.6, 9 - i * 0.6, ['gold', 'gold', 'red'][i], { ink: 3 }); if (on) P.stroke([x - 6, Y + 25, x, Y + 27, x + 6, Y + 25], 3, k > 1.2 ? 'cream' : 'ink'); }
    // Mo
    const x = at(k), sh = this.calm ? 0 : dead * S(t * 31) * 1.3; P.at(x + sh, Y - 7, 0.52 + 0.1 * dead, S(t * 2) * 0.05 * (1 - dead), () => {
      mo(P, 0, 0, 1, { t: this.calm ? 1 : t * (1 - 0.6 * dead), want: bad, mood: 'happy', look: [0, dead * 3], eyes: dead > 0.4 ? 1 : undefined, armL: 0.35 + 0.4 * dead, armR: k < 0.5 ? 1 : 0.35, still: dead > 0.6 });
      if (dead > 0.05) { g.save(); g.globalAlpha *= dead; for (const sd of [-1, 1]) { P.oval(sd * 25 + 2, -88, 22, 25, 'ink', { ink: 3 }); P.dot(sd * 25 + 2 + S(t * 0.9) * 3, -86, 4.6, 'red'); } g.restore(); } // eyes gone out
      if (bad > 0.3) { const o = clamp01((bad - 0.3) * 1.5), w = lerp(26, 40, dead), h = lerp(5, 23, dead) * o; P.shape([-w, -56, 0, -52 + h * 0.2, w, -56, w * 0.72, -52 + h * 0.75, 0, -50 + h, -w * 0.72, -52 + h * 0.75], 'ink', { ink: 3 }); const n = 7; for (let i = 0; i < n; i++) { const X = lerp(-w * 0.78, w * 0.78, i / (n - 1)), l = h * 0.42 * (0.7 + 0.5 * rnd(i)); if (l > 2) P.flat([[X - w / n, -54, true], [X, -52 + l, true], [X + w / n, -54, true]], 'cream'); } }
    });
    if (dead > 0.5) for (const [X, sd] of [[40, 1], [W - 40, -1]]) for (let i = 0; i < 4; i++) { const l = (dead - 0.5) * 2; P.limb([X + (i - 1.5) * 13, -8, X + (i - 1.5) * 12 + sd * 2, 12 + l * (12 + (i % 3) * 3) + (this.calm ? 0 : S(t * 2 + i) * 1.5)], [11, 7], '#14111a', { ink: 2, line: C.t('sage', -0.3) }); } // someone looking over the top
  }
}
