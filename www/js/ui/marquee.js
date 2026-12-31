// The name of an ending, made out of whatever that ending's made of.
import { Toy } from './toy.js';
import { rnd, lerp, back, clamp01, poly } from '../art/ink.js';
import { card, under, shift, crease } from '../art/paper.js';
const S = Math.sin;
// How wide each letter is.
const measure = (P, s, z) => { const g = P.g; g.save(); g.font = `900 ${z}px "Londrina Solid"`; const w = [...s].map(c => c === ' ' ? z * 0.28 : g.measureText(c).width); g.restore(); return w; };

const looks = {
  // Ripped out of the black. Every letter's its own scrap.
  shadow(P, t, q, s, k) {
    const z = 62, W = measure(P, s, z).map(w => w + 13), all = W.reduce((a, b) => a + b, 0), m = Math.min(1, 356 / all); let x = 186 - all * m / 2; [...s].forEach((c, i) => { const w = W[i] * m, u = clamp01(k * 2.4 - i * 0.17), sd = rnd(i * 3 + 2) - 0.5; if (c !== ' ' && u > 0) P.at(x + w / 2, 58 - (1 - back(u)) * 50 + sd * 7, m, sd * 0.16 + (1 - u) * sd * 3 + (P.still ? 0 : S(q * 1.3 + i * 2) * 0.012), () => { const hw = W[i] / 2 + 1, n = 5, d = []; for (let j = 0; j <= n; j++) d.push([lerp(-hw, hw, j / n), -42 + (rnd(i * 9 + j) - 0.5) * 9, true]); for (let j = 1; j <= n; j++) d.push([hw + (rnd(i * 7 + j) - 0.5) * 6, lerp(-42, 40, j / n), true]); for (let j = n - 1; j >= 0; j--) d.push([lerp(-hw, hw, j / n), 40 + (rnd(i * 5 + j) - 0.5) * 9, true]); for (let j = n - 1; j > 0; j--) d.push([-hw + (rnd(i * 4 + j) - 0.5) * 6, lerp(-42, 40, j / n), true]); under(P, d, 7, 0.4); P.shape(d, 'white', { ink: 2.6 }); P.flat(d.map(([a, b, e], j) => [a * 0.9, b * 0.91 + rnd(j) * 1.5, e]), i % 2 ? '#1d1b2b' : '#26222f'); P.letters(c, 0, z * 0.33, z, 'cream', { weight: 900 }); }); x += w; });
  },
  // Punched into sticky label tape.
  juno(P, t, q, s, k) {
    const cut = s.length > 9 ? s.lastIndexOf(' ') : -1, rows = cut > 0 ? [s.slice(0, cut), s.slice(cut + 1)] : [s], z = 46; rows.forEach((r, i) => { const W = measure(P, r, z).map(w => w + 7), all = W.reduce((a, b) => a + b, 0) + 34, u = clamp01(k * 2 - i * 0.5); if (u <= 0) return; const w = all * u, X = 186 + (i ? 46 : -22) - all / 2; P.at(X, 34 + i * 54, 1, i ? 0.025 : -0.03, () => { const d = [[0, -24, true]]; d.push([w, -24, true]); for (let j = 0; j < 6; j++) d.push([w + (j % 2 ? 0 : -6), -24 + (j + 0.5) * 8, true]); d.push([w, 24, true], [0, 24, true]); for (let j = 5; j >= 0; j--) d.push([j % 2 ? 0 : 6, -24 + (j + 0.5) * 8, true]); under(P, d, 6, 0.4); P.shape(d, i ? 'red' : 'teal', { ink: 3 }); P.flat([[4, -21, true], [w - 6, -21, true], [w - 6, -16, true], [4, -16, true]], 'white', 0.2); let x = 17; [...r].forEach((c, j) => { x += W[j] / 2; if (c !== ' ' && x < w - 12) { P.letters(c, x + 1.6, 18.5, z, P.C.t(i ? 'red' : 'teal', -0.5), { weight: 900 }); P.letters(c, x, 16, z, 'cream', { weight: 900 }); } x += W[j] / 2; }); }); });
  },
  // Bunting. Of course it is.
  true(P, t, q, s, k) {
    const rows = s.split(' '), cols = ['red', 'gold', 'teal', 'pink', 'cream', 'navy']; rows.forEach((r, ri) => { const n = r.length, fw = Math.min(42, 372 / n), wide = fw * n, x0 = 186 - wide / 2, y0 = 12 + ri * 56, sag = 13, y = x => y0 + S((x - x0) / wide * Math.PI) * sag + (P.still ? 0 : S(q * 1.5 + ri) * 1.2); const L = []; for (let i = 0; i <= 12; i++) { const x = lerp(-20, 392, i / 12); L.push(x, x < x0 || x > x0 + wide ? y0 - Math.abs(x - 186) * 0.05 + 6 : y(x)); } P.stroke(L, 3.4, 'cream'); [...r].forEach((c, i) => { const u = clamp01(k * 2.2 - (i + ri * 4) * 0.1); if (u <= 0) return; const x = x0 + (i + 0.5) * fw, sw = P.still ? 0 : S(q * 2.2 + i * 0.9) * 0.07 + (1 - u) * S(u * 14) * 0.8, bg = cols[(i + ri * 2) % 6]; P.at(x, y(x) - 1, [1, back(u)], sw, () => { const d = [[-fw * 0.48, 0, true], [fw * 0.48, 0, true], [fw * 0.4, 34, true], [0, 52, true], [-fw * 0.4, 34, true]]; under(P, d, 5, 0.4); P.shape(d, bg, { ink: 2.8 }); P.flat([[-fw * 0.48, 0, true], [fw * 0.48, 0, true], [fw * 0.46, 7, true], [-fw * 0.46, 7, true]], '#17111c', 0.16); P.letters(c, 0, 35, 35, bg === 'gold' || bg === 'cream' || bg === 'pink' ? 'ink' : 'cream', { weight: 900 }); }); }); });
  },
  // A white flag. A big one.
  death(P, t, q, s, k) {
    const u = back(clamp01(k * 1.4)), w = 300 * u, n = 10, wv = (x, o) => P.still ? 0 : S(q * 3 - x * 0.02 + o) * 5, top = [], bot = []; P.limb([32, 118, 30, -4], [10, 9], 'wood', { ink: 3.4 }); P.dot(30, -8, 8, 'gold'); if (u <= 0.05) return; for (let i = 0; i <= n; i++) { const x = 34 + w * i / n; top.push([x, 8 + wv(x, 0) * i / n, i === 0 || i === n]); bot.unshift([x + (i === n ? -5 : 0), 94 + wv(x, 0.6) * i / n, i === 0 || i === n]); } const d = [...top, ...bot]; under(P, d, 9, 0.4); P.shape(d, 'white', { ink: 4, shade: 6 }); for (const f of [0.34, 0.67]) crease(P, 34 + w * f, 14 + wv(34 + w * f, 0) * f, 34 + w * f, 90 + wv(34 + w * f, 0.6) * f, 0.4); let x = 34 + w / 2; const W = measure(P, s, 62).map(a => a + 3), all = W.reduce((a, b) => a + b, 0), m = Math.min(1, 262 / all) * u; x -= all * m / 2; [...s].forEach((c, i) => { x += W[i] * m / 2; if (c !== ' ') P.at(x, 71 + wv(x, 0.3) * (x - 34) / 300, m, (rnd(i * 3) - 0.5) * 0.12, () => P.letters(c, 0, 0, 62, 'red', { weight: 900 })); x += W[i] * m / 2; });
  },
};

export class Marquee extends Toy {
  constructor(kind, words) { super(372, 118, { over: [30, 14, 24, 14], fps: 14, k: Math.min(3, (window.devicePixelRatio || 1) * 1.3), cls: 'marquee' }); this.look = looks[kind] || looks.shadow; this.words = words; this.u = 0; this.c.style.pointerEvents = 'none'; }
  up() { this.u = this.calm ? 1 : 0.001; this.start(); }
  move(dt) { if (this.u && this.u < 1) this.u = Math.min(1, this.u + dt * 1.5); }
  paint(P, t, q) { if (this.u) this.look(P, t, q, this.words, this.u); }
}
