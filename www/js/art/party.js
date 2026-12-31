// The feed's own posts. It throws itself a party, and never the same one twice.
//   party   a pleated paper rosette, a popper, a hat
//   swirl   WHEEEE!
//   frames  a picture of it, with a picture of it, with a picture of it…
//   crumbs  oops. It ate something.
//   guess   a very good disguise
import { rnd, seg, clamp01, poly, TAU } from './ink.js';
import { mo } from './cast.js';
import { card, peg, crease, step, spring, under } from './paper.js';
import { boing } from './folds.js';
const S = Math.sin, K = Math.cos;

const star = (x, y, r, c = 0, n = 5, q = 0.45) => Array.from({ length: n * 2 }, (_, i) => { const a = c + i / n * Math.PI - TAU / 4, m = i % 2 ? r * q : r; return [x + K(a) * m, y + S(a) * m, true]; });
const wheel = (P, x, y, r0, r1, n, a, b, o = {}) => { const g = [], C = P.C; for (let i = 0; i < n; i++) { const m = (i + 0.5) / n * TAU, e = i / n * TAU; g.push([x + K(e) * r1 * 0.965, y + S(e) * r1 * 0.965, true], [x + K(m) * r1 * 1.03, y + S(m) * r1 * 1.03, true]); } under(P, g, o.lift || 12, 0.4); P.shape(g, a, { ink: 3.4 });
  for (let i = 0; i < n; i++) { const e = i / n * TAU, m = (i + 0.5) / n * TAU, f = (i + 1) / n * TAU, p = (t, r) => [x + K(t) * r, y + S(t) * r, true]; P.flat([p(e, r0), p(e, r1 * 0.965), p(m, r1 * 1.03), p(m, r0)], b); if (S(m + 0.9) < 0) P.flat([p(m, r0), p(m, r1 * 1.03), p(f, r1 * 0.965), p(f, r0)], 'white', 0.12); P.stroke([...p(m, r0).slice(0, 2), ...p(m, r1 * 1.02).slice(0, 2)], 1.6, C.t(a, -0.4), { flat: true }); } };
const bits = (P, n, at, cols = ['red', 'gold', 'teal', 'cream']) => { for (let i = 0; i < n; i++) { const [x, y] = at(i), c = cols[i % cols.length], k = i % 3; P.at(x, y, 1, rnd(i * 3) * 6, () => { P.flat(k ? poly(-6, -2.4, 7, -3.4, 7, 4.4, -6, 4.4) : star(1, 2, 7.6, 0, 4, 0.5), '#17111c', 0.2); if (k === 0) P.flat(star(0, 0, 7, 0, 4, 0.5), c); else if (k === 1) P.flat(poly(-6, -3.4, 6, -3, 6, 3.4, -6, 3), c); else { P.flat(poly(-9, -3, 0, -4, 0, 3, -9, 4), c); P.flat(poly(0, -4, 9, -1, 9, 6, 0, 3), P.C.t(c, -0.25)); } }); } };
const floor = (P, c, y = 640) => { const C = P.C; P.dark(poly(-10, y - 12, 410, y - 20, 410, y + 6, -10, y + 8), 0.22); P.shape(poly(-10, y, 410, y - 8, 410, 910, -10, 910), C.t(c, -0.14), { ink: 4 }); P.flat(poly(-10, y + 3, 410, y - 5, 410, y + 4, -10, y + 12), C.t(c, 0.16)); };
// A sheet pegged on a string. (tear: one of the pegs has given up)
const pegged = (P, text, tear) => { P.stroke('-10,92 90,112 200,118 310,110 410,88', 3); const sheet = () => { card(P, [[-154, 2, true], [0, 6, true], [154, 0, true], [157, 82, true], [2, 88, true], [-156, 84, true]], 'cream', { t: 4, lift: 9, ink: 3.6 }); for (const x of [-78, 0, 78]) crease(P, x, 6, x + 1, 82, 0.5); P.letters(text, 0, 64, 56, 'red', { weight: 900 }); }; P.at(200, 112, 1, 0, () => { if (tear) P.at(-140, 0, 1, 0.19, () => P.at(140, 0, 1, 0, sheet)); else sheet(); peg(P, -132, 2, 'teal', -0.06); if (!tear) peg(P, 132, 0, 'gold', 0.08); else P.at(132, -4, 1, 0.7, () => peg(P, 0, 0, 'gold')); }); };
const sign = (P, text, x, y, z, a, c = 'cream', ink = 'red') => P.at(x, y, 1, a, () => { const w = text.length * z * 0.27 + 24; card(P, poly(-w, -z * 0.62, w, -z * 0.7, w + 3, z * 0.6, -w - 2, z * 0.66), c, { t: 5, lift: 10, ink: 3.6 }); P.letters(text, 0, z * 0.36, z, ink, { weight: 900 }); });

export const HOW = {
  party: {
    bg(P, o, c) {
      const C = P.C; P.fill(C.t(c, 0.2)); for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) P.dot(20 + x * 76 + (y % 2) * 38, 40 + y * 72, 6, C.t(c, 0.34)); wheel(P, 200, 430, 60, 232, 26, C.t(c, 0.02), C.t(c, -0.16)); wheel(P, 200, 430, 30, 158, 22, 'cream', C.t('cream', -0.12), { lift: 9 }); wheel(P, 200, 430, 0, 92, 18, C.t('gold', 0.3), C.t('gold', 0.1), { lift: 7 });
      for (const [x, X, m, a, b] of [[-14, 92, 60, 'teal', C.t('teal', 0.25)], [414, 306, -60, 'red', C.t('red', 0.25)]]) boing(P, x, 12, X, o.tear ? 300 : 232, 20, [a, b], { n: 13, bend: m * (o.tear ? 0.4 : 1) }); if (o.banner !== '') pegged(P, o.banner || 'HI FRIEND!!!', o.tear); floor(P, c); P.dark('70,706 200,676 330,706 200,734', 0.3); bits(P, 44, i => [6 + rnd(i) * 390, 656 + rnd(i * 2.7) * 220]);
    },
    // Every so often: pop! (two paper springs and a lot of bits)
    back(P, t, still) {
      const u = still ? 1.4 : step(t % 5.2, 12), k = still ? 1 : u < 0.4 ? 0 : u < 3.6 ? spring((u - 0.4) / 0.6, 6) : Math.max(0, 1 - (u - 3.6) / 0.4); if (k <= 0) return; for (const [x, X, c, d, m] of [[96, 44, 'teal', 'cream', -14], [304, 360, 'red', 'cream', 14]]) { const w = still ? 0 : S(u * 11) * 12 * clamp01(2.4 - u), ex = x + (X - x) * k + w, ey = 560 - 236 * k; boing(P, x, 560, ex, ey, 22, [c, d], { n: 9, bend: m }); P.at(ex, ey - 18, 1, w * 0.03 + (X > 200 ? 0.2 : -0.2), () => { card(P, star(0, 0, 31), 'gold', { t: 4, lift: 6, ink: 3.4 }); P.dot(-6, -3, 2.6, 'ink'); P.dot(7, -3, 2.6, 'ink'); P.stroke('-6,5 0,10 7,5', 2.4); }); }
    },
    front(P, t, still) { if (still) return; const u = step(t % 5.2, 12) - 0.5; if (u < 0 || u > 3.4) return; bits(P, 20, i => { const s = i % 2 ? 1 : -1, v = 0.5 + rnd(i) * 0.7; return [200 + s * (112 + u * 90 * (rnd(i * 5) - 0.3)) + S(u * 5 + i) * 9, 400 - v * u * 330 + u * u * 230 * (0.8 + rnd(i * 7) * 0.5)]; }); },
    hat(P) { const C = P.C; card(P, [[-27, 0, true], [-3, -54, true], [27, -3, true], [0, 7, false]], 'teal', { t: 2.4, lift: 4, ink: 2 }); P.flat([[-20, -15, true], [-14, -29, true], [15, -27, true], [21, -15, true], [0, -9, false]], 'cream'); P.flat([[-9, -40, true], [-6, -47, true], [1, -46, true], [5, -39, true]], 'cream'); P.shape(star(-3, -56, 11, 0, 8, 0.62), 'red', { ink: 1.8 }); P.stroke([-27, 0, 0, 7, 27, -3], 1.8, C.t('teal', -0.45), { flat: true }); },
  },
  swirl: {
    bg(P, o, c) { P.fill(P.C.t(c, 0.2)); },
    back(P, t, still, o, c) {
      // One long strip of card, going round and round and down.
      const C = P.C, spin = still ? 0 : -step(t, 12) * 0.9, x = 200, y = 470, n = 74; for (const [arm, col] of [[0, C.t(c, -0.14)], [Math.PI, C.t(c, 0.46)]]) { const A = [], B = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU * 3.1, r = 14 + Math.pow(i / n, 1.35) * 640, w = 9 + i / n * 74; A.push([x + K(a + spin + arm) * r, y + S(a + spin + arm) * r]); B.push([x + K(a + spin + arm) * (r + w), y + S(a + spin + arm) * (r + w)]); } const d = [...A, ...B.reverse()]; P.flat(d.map(([a, b]) => [a + 4, b + 9]), '#17111c', 0.2); P.flat(d, col); P.stroke(A.flat(), 2.6, C.t(c, -0.5), { flat: true }); }
      P.dark('60,712 200,676 340,712 200,742', 0.26);
    },
    front(P, t, still, o) { const w = still ? 0 : S(step(t, 10) * 5); P.at(200, 166, 1, w * 0.035 - 0.05, () => { let x = -150; [...o.banner].forEach((q, i, L) => { const z = 78 + i * 7, y = -S(i * 1.1 + (still ? 0 : step(t, 10) * 7)) * 13; P.letters(q, x + i * 300 / (L.length - 1), y + 26, z, ['cream', 'gold'][i % 2], { weight: 900, edge: 15 }); }); }); },
    tilt: (t, still) => still ? 0.12 : S(step(t, 12) * 3.1) * 0.3, look: t => [S(t * 7) * 7, K(t * 7) * 5],
  },
  frames: {
    bg(P, o, c) { gallery(P, c); },
    // The one in the picture waves a moment after you'd think. And so does the one in that.
    back(P, t, still, o, c, St) { const wall = St.keep('gallery', Q => gallery(Q, c)), deep = d => { P.g.save(); P.g.translate(200, 226); P.g.scale(0.52, 0.52); P.g.translate(-200, -150); P.clip(poly(2, 152, 398, 152, 398, 736, 2, 736), () => { St.put(P, wall); if (d < 3) deep(d + 1); else P.flat(poly(92, 232, 306, 232, 306, 532, 92, 532), P.C.t(c, -0.3)); me(P, t - d * 0.34, still); }); P.g.restore(); }; deep(1); },
    self(P, t, still) { me(P, t, still); },
    front(P, t, still, o) { sign(P, o.banner, 200, 164, 62, -0.03 + (still ? 0 : S(step(t, 8) * 2) * 0.02)); },
  },
  crumbs: {
    bg(P, o, c) {
      // Somebody's strikes, on a nice big sheet. What's left of it.
      const C = P.C; P.fill(C.t(c, 0.3)); for (let i = 0; i < 12; i++) if (i % 2) P.flat(poly(i * 36 - 20, -10, i * 36 + 16, -10, i * 36 + 16, 700, i * 36 - 20, 700), C.t(c, 0.2)); const e = [[52, 128, true], [352, 118, true], [356, 262, true]], chew = (x, y, r, a, b) => { for (let i = 0; i <= 6; i++) { const q = a + (b - a) * i / 6; e.push([x + K(q) * r, y + S(q) * r, i % 2 === 0]); } }; chew(338, 330, 52, -0.9, -3); chew(236, 372, 54, -0.7, -2.9); chew(142, 384, 46, -0.6, -2.7); chew(66, 408, 38, -0.9, -2.4); const L = card(P, e, 'cream', { t: 4, lift: 14, ink: 3.6 }); P.clip(L, () => { for (let i = 0; i < 9; i++) P.stroke([40, 214 + i * 30, 370, 209 + i * 30], 1.6, C.t('teal', 0.3), { flat: true }); P.stroke([84, 110, 82, 420], 2, C.t('red', 0.3), { flat: true }); for (const [x, y, s] of [[128, 252, 1], [198, 248, 1.05], [268, 250, 1], [122, 322, 1], [196, 326, 0.96], [286, 312, 1]]) for (const k of [-1, 1]) P.stroke([x - 19 * s * k, y - 21 * s, x + 2, y + 2, x + 20 * s * k, y + 20 * s], 9, 'red'); }); P.letters(o.banner, 214, 200, 68, 'ink', { weight: 900 });
      peg(P, 92, 124, 'gold', -0.05); peg(P, 312, 118, 'gold', 0.05); floor(P, c); P.dark('70,706 200,676 330,706 200,734', 0.3); crumbs(P, 26, i => [8 + rnd(i) * 384, 664 + rnd(i * 2.7) * 90]);
    },
    // Munch munch.
    front(P, t, still) { const q = still ? 0 : step(t, 8); for (const s of [-1, 1]) { const f = 1 + S(q * 14 + s) * 0.07; P.at(200 + s * 40, 628, [f, 2 - f], s * -0.12, () => { P.shape([[-24, 2], [-15, -21], [5, -25], [23, -9], [23, 13], [6, 25], [-14, 21]], 'cream', { ink: 3, shade: [0, 5] }); P.stroke([-8, 13, 2, 17, 11, 12], 2, P.C.t('cream', -0.32)); for (const k of [-6, 5]) P.stroke([k, -9, k + 1, -2], 2, 'gold'); }); } P.at(214, 654, 1, 0.5 + S(q * 14) * 0.2, () => { card(P, [[-6, 0, true], [7, -5, true], [13, 4, true], [18, 20, true], [4, 25, true], [-3, 18, true]], 'cream', { t: 2, lift: 3, ink: 2.6 }); P.stroke([0, 6, 11, 19], 4, 'red'); }); if (!still) crumbs(P, 7, i => { const u = (q * 1.1 + i / 7) % 1; return [214 + (rnd(i) - 0.5) * 80 * (0.4 + u), 662 + u * u * 76]; }); },
    mood: 'smug',
  },
  guess: {
    bg(P, o, c) { const C = P.C; P.fill(C.t(c, 0.1)); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) P.at(44 + x * 82 + (y % 2) * 40 - 20, 70 + y * 82, 1, (rnd(x * 7 + y) - 0.5) * 0.5, () => P.letters('?', 0, 18, 58, C.t(c, 0.24), { weight: 900 })); pegged(P, o.banner); floor(P, c); P.dark('60,712 200,676 340,712 200,742', 0.3); },
    // It's behind the moustache.
    front(P, t, still) {
      const u = still ? 2 : step(t % 4.6, 12), up = u < 2.7 ? 1 - spring((u - 0.2) / 0.5, 6) : seg(u, 2.7, 2.95), wob = still ? 0 : S(step(t, 8) * 9) * 0.03; P.at(332, 752, 1, up * 0.98 + wob, () => P.at(-132, -204, 1, 0, () => { const C = P.C; P.limb([92, 46, 116, 120, 140, 260], [8, 8], 'brown', { ink: 3 }); for (const s of [-1, 1]) { const x = s * 56, y = -32, ring = [], hole = []; for (let i = 0; i <= 18; i++) { const q = i / 18 * TAU; ring.push([x + K(q) * 53, y + S(q) * 51]); hole.unshift([x + K(q) * 41, y + S(q) * 39]); } P.shape([...ring, ...hole], 'ink', { ink: 0 }); P.stroke(ring.flat(), 3, C.t('ink', 0.3), { flat: true }); P.stroke([x - 28, y - 34, x - 10, y - 43], 4, 'white'); P.shape([[x - 40 * s, y - 60], [x, y - 84], [x + 50 * s, y - 62], [x + 2 * s, y - 66]], 'ink', { ink: 2 }); }
        P.stroke('-8,-34 0,-39 8,-34', 9); card(P, [[-14, -26], [0, -34], [14, -26], [29, 12], [16, 27], [0, 24], [-16, 27], [-29, 12]], 'pink', { t: 3, lift: 6, ink: 3.4, shade: 5 }); card(P, [[0, 26], [-34, 18], [-66, 34], [-92, 18, true], [-78, 58], [-40, 64], [0, 46], [40, 64], [78, 58], [92, 18, true], [66, 34], [34, 18]], C.t('ink', 0.12), { t: 3, lift: 6, ink: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.stroke([s * (18 + i * 18), 32 + i * 3, s * (30 + i * 18), 50 + i], 2, C.t('ink', 0.42), { flat: true }); }));
    },
  },
};
const crumbs = (P, n, at) => { for (let i = 0; i < n; i++) { const [x, y] = at(i), r = 4 + rnd(i * 5) * 7; P.at(x, y, 1, rnd(i) * 6, () => { const d = [[-r, -r * 0.4, true], [r * 0.3, -r, true], [r, r * 0.3, true], [-r * 0.2, r * 0.8, true]]; P.flat(d.map(([a, b]) => [a + 1, b + 3, true]), '#17111c', 0.24); P.shape(d, i % 4 ? 'cream' : 'red', { ink: 1.8 }); }); } };
const gallery = (P, c) => { const C = P.C; P.fill(C.t(c, 0.22)); for (let i = 0; i < 8; i++) P.flat(poly(i * 58 - 22, -10, i * 58 + 7, -10, i * 58 + 7, 700, i * 58 - 22, 700), C.t(c, 0.08)); P.stroke('200,206 110,190', 2.4); P.stroke('200,206 290,190', 2.4); const F = poly(66, 206, 334, 202, 338, 558, 62, 560); card(P, F, 'red', { t: 6, lift: 14, ink: 4 }); P.stroke(poly(78, 216, 322, 213, 325, 547, 75, 549).concat([[78, 216, true]]).flat().filter(q => typeof q === 'number'), 4, C.t('gold', 0.25), { flat: true }); for (const [x, y] of [[74, 212], [326, 209], [330, 550], [70, 552]]) P.shape(star(x, y, 15, 0.4, 4, 0.55), 'gold', { ink: 2.6 }); P.shape(poly(94, 228, 306, 226, 308, 534, 92, 536), C.t(c, -0.3), { ink: 3 }); P.shape(poly(-10, 646, 410, 640, 410, 910, -10, 910), C.t(c, -0.16), { ink: 4 }); P.dark('90,714 200,690 310,714 200,736', 0.28); };
const me = (P, t, still) => mo(P, 200, 712, 1.34, { t, mood: 'happy', armL: still ? 0.6 : 0.5 + 0.5 * S(step(t, 10) * 5), armR: 1, hands: true, look: [0, still ? 0 : -3 + S(t * 0.9) * 3], tilt: still ? 0 : S(t * 2.4) * 0.07 });
