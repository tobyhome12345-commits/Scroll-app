// The difficulty slider. Four stops, and it snaps to them. Mo rides along the
// line, and the further you push him the less he looks like a friend.
import { MODES, rank } from '../config.js';
import { lerp, clamp01, ease, rnd, mix, TAU } from '../art/ink.js';
import { eye } from '../art/cast.js';
import { feedling, hooks } from '../art/creature.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Toy, el } from './toy.js';
import { card } from '../art/paper.js';

const W = 340, H = 214, X0 = 60, X1 = W - 62, Y = 168, S = Math.sin;
export const ROOM = 52;
const at = k => lerp(X0, X1, k / 3);

export class ModeSlider extends Toy {
  // change(id) fires when it settles on a new stop.
  constructor(id, change, { calm = false } = {}) {
    super(W, H, { over: [30, 24, 4, 12], cls: 'ride' }); this.n = rank(id); this.at0 = this.n; this.change = change; this.calm = calm; this.h3 = el('h3'); this.p = el('p'); this.el = el('div', { className: 'modes' }, this.box, this.h3, this.p);
    const c = this.c; c.setAttribute('role', 'slider'); c.setAttribute('aria-label', 'Difficulty'); c.setAttribute('aria-valuemin', 0); c.setAttribute('aria-valuemax', 3); c.tabIndex = 0;
    const move = ([x]) => { const k = clamp01((x - X0) / (X1 - X0)) * 3; this.pulled = k; const n = Math.round(k); if (n !== this.n) this.pick(n); };
    this.drag({ down: p => { sound.unlock(); move(p); }, move, up: () => { this.pulled = null; if (this.sent !== this.n) { this.sent = this.n; this.change(this.mode); } } });
    c.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); this.pick(Math.max(0, Math.min(3, this.n + d))); this.sent = this.n; this.change(this.mode); } });
    this.sent = this.n; this.words(); this.start();
  }
  // On a short phone the picture gives up some of its empty sky. (Never the line, or anybody on it.)
  trim(n) { n = Math.max(0, Math.min(ROOM, Math.round(n))); if (n === (this.cut || 0)) return; this.cut = n; this.h = H - n; const [t, r, b, l] = this.over, c = this.c, k = this.k; c.height = Math.round((this.h + t + b) * k); this.box.style.aspectRatio = W + ' / ' + this.h; Object.assign(c.style, { top: -t / this.h * 100 + '%', height: (this.h + t + b) / this.h * 100 + '%' }); this.draw(); }
  get mode() { return MODES[this.n].id; }
  pick(n) { if (n === this.n) return; this.n = n; sound.stop(n); haptics.thud(0.25 + n * 0.22, 14 + n * 16); this.words(); }
  words() { const m = MODES[this.n]; this.h3.textContent = m.name; this.p.textContent = m.line; this.el.dataset.mode = m.id; this.c.setAttribute('aria-valuenow', this.n); this.c.setAttribute('aria-valuetext', m.name); }
  // Whichever stop has the most to say, there's room for it. (So nothing jumps when you slide.)
  settle() { const p = this.p, n = this.n; p.style.minHeight = ''; let m = 0; for (let i = 0; i < MODES.length; i++) { this.n = i; this.words(); m = Math.max(m, p.offsetHeight); } this.n = n; this.words(); p.style.minHeight = m + 'px'; }
  move(dt) { const to = this.pulled === null || this.pulled === undefined ? this.n : lerp(this.n, this.pulled, 0.55); this.at0 += (to - this.at0) * Math.min(1, dt * 14); }

  get wrong() { return 0.55 * ease((this.at0 - 1.4) / 1.6); }
  paint(P, t) { if (this.cut) P.at(0, -this.cut, 1, 0, () => this.scene(P, t, this.cut)); else this.scene(P, t, 0); }
  // u: how much sky's been cut off the top.
  scene(P, t, u) {
    const g = P.g, k = this.at0, d = clamp01(k / 3), C = P.C, bad = clamp01(k - 1), dead = clamp01(k - 2), box = `6,${8 + u}! 120,${5 + u} 334,${9 + u}! 336,${110 + u / 2} 333,206! 170,209 7,205! 4,${100 + u / 2}`, sun = 48 + k * 34 + u * 0.7;
    const bg = k < 1 ? mix(C.sage, C.teal, k * 0.75) : k < 2 ? mix(mix(C.sage, C.teal, 0.75), C.navy, k - 1) : mix(C.navy, C.ink, (k - 2) * 0.9);
    card(P, box, bg, { ink: 4.4, t: 5, lift: 6 }); P.clip(box, () => {
      // Sunny hills that dry up, then something behind them opening its eyes.
      if (k < 2) { g.save(); g.globalAlpha = 1 - k / 2; P.oval(286, sun, 21, 21, 'gold', { ink: 0 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.1; P.stroke([286 + Math.cos(a) * 27, sun + S(a) * 27, 286 + Math.cos(a) * 34, sun + S(a) * 34], 2.6, 'gold'); } g.restore(); }
      P.flat('-10,150 60,118 130,140 210,112 290,136 350,116 350,220! -10,220!', mix(C.t('teal', 0.1), C.t('navy', -0.5), d), 0.9);
      const eyes = [[36, 40, 11], [92, 66, 8], [150, 34, 13], [206, 72, 8], [252, 38, 11], [310, 78, 12], [62, 92, 7], [122, 98, 6], [284, 106, 7], [186, 104, 5]]; eyes.forEach(([x, y0, r], i) => { const y = u + y0 * (1 - u / 170), o = clamp01((k - 1.55 - i * 0.1) * 2.4), bl = !this.calm && S(t * 1.3 + i * 2.1) > 0.985 ? 0.1 : 1; if (o > 0.02) { const h = r * 0.95 * o * bl; P.shape([[x - r * 1.35, y, true], [x, y - h, false], [x + r * 1.35, y, true], [x, y + h, false]], C.t('cream', -0.06), { ink: 2 }); if (h > r * 0.4) { const kx = (at(k) - x) * 0.02, ky = (Y - y) * 0.02; P.dot(x + kx, y + ky, r * 0.46, i % 3 ? 'ink' : 'red'); P.dot(x + kx, y + ky, r * 0.2, 'ink'); } } });
      if (dead > 0) for (let i = 0; i < 7; i++) { const x = 20 + i * 52 + rnd(i) * 14, l = (28 + rnd(i * 3) * 30) * dead; P.flat([[x - 6, u, true], [x + S(t + i) * 1.5, u + l, true], [x + 7, u, true]], 'ink'); }
    });
    // The line: a friendly wobble, then thorns.
    const q = [], jag = i => (i % 2 ? -1 : 1) * 5.5 * dead * (0.6 + rnd(i) * 0.9); for (let i = 0; i <= 28; i++) { const x = lerp(X0 - 10, X1 + 10, i / 28), far = clamp01((x - at(0.8)) / 160); q.push([x, Y + S(i * 0.7) * 1.6 + jag(i) * far + (this.calm ? 0 : S(t * 22 + i * 1.7) * 0.8 * dead * far), dead * far > 0.3]); }
    P.pen(P.line(q, false), 13, 'ink', { flat: true }); P.pen(P.line(q, false), 6.5, k > 1.6 ? 'red' : 'cream', { flat: true });
    if (bad > 0.02) for (let i = 0; i < 9; i++) { const u = 0.36 + i * 0.072, x = lerp(X0, X1, u), up = i % 2 ? 1 : -1, l = (5 + 7 * rnd(i + 3)) * clamp01(bad * 1.6 - i * 0.08 + dead); if (l > 1) P.shape([[x - 4, Y + up * 4, true], [x + 3, Y + up * (4 + l), true], [x + 5, Y + up * 4, true]], k > 1.6 ? 'red' : 'cream', { ink: 2.4 }); }
    // Four stops
    for (let i = 0; i < 4; i++) { const x = at(i), on = Math.abs(i - k) < 0.5; if (i === 3) { P.shape([[x - 11, Y - 7], [x, Y - 13], [x + 11, Y - 7], [x + 8, Y + 5], [x + 5, Y + 11, true], [x - 5, Y + 11, true], [x - 8, Y + 5]], C.t('cream', -0.08), { ink: 3 }); P.dot(x - 4.4, Y - 2, 2.9, 'ink'); P.dot(x + 4.4, Y - 2, 2.9, 'ink'); P.stroke([x - 2, Y + 7, x - 2, Y + 11], 1.5); P.stroke([x + 2, Y + 7, x + 2, Y + 11], 1.5); } else P.oval(x, Y, 9 - i * 0.6, 9 - i * 0.6, ['gold', 'gold', 'red'][i], { ink: 3 }); if (on) P.stroke([x - 6, Y + 25, x, Y + 27, x + 6, Y + 25], 3, k > 1.2 ? 'cream' : 'ink'); }
    // Mo
    const x = at(k), sh = this.calm ? 0 : dead * S(t * 31) * 1.3; P.at(x + sh, Y - 7, 0.52 + 0.1 * dead, S(t * 2) * 0.05 * (1 - dead), () => {
      feedling(P, 0, 0, 1, { t: this.calm ? 1 : t * (1 - 0.6 * dead), bad, dead, look: [this.calm ? 0 : dead * S(t * 0.9) * 2.7, dead * 3], armL: 0.35 + 0.4 * dead, armR: k < 0.5 ? 1 : 0.35 });
    });
    if (dead > 0.5) for (const [X, sd] of [[42, 1], [W - 78, -1]]) P.at(0, this.low ? u + 15 : u, 1, 0, () => hooks(P, X, sd, (dead - 0.5) * 2, t)); // someone looking over the top (lower down when there's writing just above)
  }
}
