// The four ways it can end. Each one's built out of something different:
//   end-a      your room, seen through a torn black page, and you peeling the black off
//   end-b      a pinboard of fake photos, and one real person climbing out of hers
//   end-true   a stand-up card, with a sun that opens like a paper fan
//   end-death  a window made of tissue paper, and something the size of a bun
// v: k (how far along, 0..1), at (where your finger is), tap (seconds since you last tapped)
import { lerp, rnd, seg, ease, out, back as pop, clamp01, poly, W, H, TAU } from '../ink.js';
import { juno, soup, shadow, hand, mo, pigeon } from '../cast.js';
import { cloud, phone, gerald } from '../props.js';
import { card, cutout, ripped, tape, pin, under, shift } from '../paper.js';
import { outline, piece, splitpin } from '../folds.js';
import { yourRoom, back, soupBack } from './room.js';
const S = Math.sin, cos = Math.cos;
const K = v => v.k === undefined ? 1 : v.k, T12 = (P, t) => P.still ? 1 : Math.floor(t * 12) / 12;

// A sheet of paper with a big ragged hole in it. Everything so far shows through.
function torn(P, x, y, rx, ry, col, sd) {
  const g = P.g, n = 60, ring = (grow, q) => { g.moveTo(x + rx + grow, y); for (let i = 0; i <= n; i++) { const a = i / n * TAU, j = (rnd(sd * 50 + i % n) - 0.5) * 17 + S(a * 3 + sd * 2) * 10 + (i % 2 ? 3 : -3) + q * (rnd(sd * 90 + i % n) - 0.05) * 7; g.lineTo(x + cos(a) * (rx + grow + j), y + S(a) * (ry + grow + j)); } g.closePath(); }, sheet = (grow, dy, c, al, q = 0) => { g.save(); g.translate(0, dy); g.globalAlpha *= al; g.beginPath(); g.rect(-80, -120, W + 160, H + 240); ring(grow, q); g.fillStyle = P.C[c] || c; g.fill('evenodd'); g.restore(); };
  sheet(-6, 15, '#17111c', 0.3); sheet(-5, 0, 'white', 1); sheet(0, 0, col, 1, 1);
}
// You, from behind, all in one piece again. The hand goes wherever yours does.
function meAgain(P, x, y, s, t, v) {
  const C = P.C, at = v.at, w = S(t * 4) * 7, st = 1 + 0.035 * S(seg(K(v), 0.56, 0.72) * Math.PI); P.at(x, y, [s, s * st], 0, () => {
    P.limb('-15,-150 -18,-70 -17,-6', [31, 27, 24], C.t('teal', -0.35), { shade: 4, ink: 3 }); P.limb('15,-150 19,-70 19,-6', [31, 27, 24], C.t('teal', -0.35), { shade: 4, ink: 3 }); P.shape('-34,4 -30,-12 -6,-11 -4,4', 'red', { ink: 2.6 }); P.shape('6,4 8,-11 32,-12 36,4', 'red', { ink: 2.6 });
    P.limb('-44,-256 -62,-200 -54,-140', [30, 26, 22], 'navy', { shade: 5 }); P.shape('-40,-138 -44,-200 -50,-262 -26,-288 26,-288 50,-262 44,-200 40,-138 0,-130', 'navy', { shade: 9, dark: 0.45 });
    let hx = 88 + w, hy = -308, ex = 82, ey = -250; if (at) { const dx = (at[0] - x) / s - 44, dy = (at[1] - y) / s + 256, l = Math.hypot(dx, dy) || 1, q = Math.min(l, 92); hx = 44 + dx / l * q; hy = -256 + dy / l * q; ex = 44 + dx / l * q * 0.5 + 14 * (1 - q / 92); ey = -256 + dy / l * q * 0.5 + 16 * (1 - q / 92); }
    P.limb([44, -256, ex, ey, hx, hy], [30, 26, 22], 'navy', { shade: 5 }); hand(P, hx + (hx - ex) * 0.08, hy + (hy - ey) * 0.22, Math.atan2(hy - ey, hx - ex) + (at ? 0 : 0.1), C.skinP, 'open', 1.1);
    P.shape('-38,-284 -44,-326 -28,-360 2,-371 30,-358 44,-326 38,-284 0,-274', 'navy', { shade: 7, dark: 0.45 }); P.stroke('-2,-366 0,-320 -4,-280', 2, C.t('navy', -0.4)); P.stroke('-30,-282 0,-270 32,-282', 2.4);
  });
}
// A bird, folded out of what was left over.
const bird = (P, x, y, s, a, f, c) => P.at(x, y, s, a, () => { P.shape([[-4, 2, true], [-20, -20 * f - 4, true], [6, -4, true]], P.C.t(c, 0.2), { ink: 2.4, line: 'cream' }); P.shape([[-22, 6, true], [-2, -4, true], [18, -2, true], [30, -9, true], [20, 5, true], [0, 10, true]], c, { ink: 2.4, line: 'cream' }); P.shape([[-2, 0, true], [10, -26 * f, true], [12, 1, true]], P.C.t(c, 0.1), { ink: 2.4, line: 'cream' }); });

// ── a wall of her ────────────────────────────────────────
const FAKES = [[52, 196, -0.09], [152, 176, 0.05], [254, 184, -0.04], [352, 200, 0.08], [38, 332, 0.06], [364, 340, -0.07], [44, 470, -0.05], [358, 482, 0.06], [58, 606, 0.08], [344, 612, -0.09]];
const mini = (P, i) => { const C = P.C; card(P, poly(-44, -54, 44, -55, 45, 54, -44, 55), 'white', { t: 3, lift: 6, ink: 2.8 }); P.clip(poly(-36, -46, 36, -46, 36, 28, -36, 28), () => { P.fill([C.t('teal', 0.35), C.t('pink', 0.1), C.t('gold', 0.2)][i]); juno(P, 0, 24, 0.44, { t: 1, mood: 'smile', eyes: 1, look: [0, 0] }); }); P.shape(poly(-36, -46, 36, -46, 36, 28, -36, 28), null, { ink: 2.4 }); P.letters('FAKE', 0, 48, 19, 'red', { weight: 900 }); P.stroke([-28, -36, 27, 18], 6, 'red', { flat: true }); P.stroke([27, -37, -27, 19], 6, 'red', { flat: true }); };

// ── a sun that opens ─────────────────────────────────────
function fan(P, x, y, r, f, t) {
  const C = P.C, n = 16, A = Math.PI * f; if (f <= 0.02) return; P.flat([[x - r, y + 6, true], ...Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 - A / 2 + i / 12 * A; return [x + cos(a) * r + 5, y + S(a) * r + 10]; }), [x + r, y + 6, true]], '#17111c', 0.18);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 - A / 2 + i / n * A, b = a + A / n, m = (a + b) / 2, p = (q, w) => [x + cos(w) * q, y + S(w) * q, true]; P.shape([p(4, m), p(r, a), p(r * 1.05, m), p(r, b)], i % 2 ? 'gold' : C.t('gold', 0.24), { ink: 2.4 }); for (const q of [0.42, 0.62, 0.8]) P.stroke([...p(r * q, a).slice(0, 2), ...p(r * (q + 0.07), m).slice(0, 2), ...p(r * q, b).slice(0, 2)], 2, C.t('gold', -0.28), { flat: true }); }
}
const strip = (P, y, col, ph, x0, o = {}) => { const N = 10, w = 520 / N, d = [[-60, 720, true], [-60, y, true]]; for (let i = 0; i <= N; i++) { const x = -60 + x0 + i * w; d.push([x - w * 0.5, y + 7, false], [x, y - 8, true]); } d.push([470, y, true], [470, 720, true]); P.flat(shift(d, 0, -7), '#17111c', 0.16); P.shape(d, col, { ink: 3 }); if (o.foam) for (let i = 0; i < N; i++) P.stroke([-60 + x0 + i * w - w * 0.72, y + 19, -60 + x0 + i * w - w * 0.5, y + 22, -60 + x0 + i * w - w * 0.24, y + 18], 3, P.C.t(col, 0.4), { flat: true }); };
// Everybody on the pier. (who, where, how big)
const ALL = [['pell', 38, 1.12], ['nana', 94, 0.88], ['ros', 144, 0.94], ['juno', 198, 0.98], ['you', 256, 1], ['dez', 312, 1.08], ['marg', 364, 1]];

// ── tissue paper ─────────────────────────────────────────
const SUN = [146, 462];
const panes = C => { const L = [], cols = [C.t('pink', 0.12), C.t('gold', 0.24), C.t('red', 0.18), C.t('gold', 0.05), C.t('pink', 0.32), C.t('red', 0.34), C.t('gold', 0.36), C.t('teal', 0.42), C.t('pink', 0.06), C.t('teal', 0.3)], n = 9; for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const a = -Math.PI * 1.02 + i / n * Math.PI * 1.06, b = -Math.PI * 1.02 + (i + 1) / n * Math.PI * 1.06, R = [58, 150, 262, 560], p = (q, w) => [SUN[0] + cos(w) * q, SUN[1] + S(w) * q, true]; L.push([[p(R[r], a), p(R[r + 1], a), p(R[r + 1] * 1.03, (a + b) / 2), p(R[r + 1], b), p(R[r], b)], cols[(i * 3 + r * 4) % cols.length], r]); } return L; };
const ARCH = [[56, 560, true], [56, 262, true], [66, 212], [112, 170], [200, 152], [288, 170], [334, 212], [344, 262, true], [344, 560, true]], CAT = poly(262, 470, 336, 470, 336, 556, 262, 556);

export default {
  'end-a': {
    bg(P, o) { yourRoom(P, { time: 'dawn', left: 0, hoodie: false }); P.light('36,160! 164,160! 430,760! 90,760!', 0.12, P.C.t('gold', 0.8)); const C = P.C; [[178, 296, C.t('gold', 0.12)], [196, 330, C.t('red', 0.05)], [212, 364, 'teal'], [226, 398, C.t('navy', 0.06)], [240, 432, C.t('ink', 0.02)]].forEach(([rx, ry, c], i) => torn(P, 200, 432, rx, ry, c, i + 2)); },
    live(P, t, v, o, St) {
      const C = P.C, k = K(v), x = 206, y = 716, s = 1.24, q = P.still ? (k > 0.4 ? 1 : 0) : k; P.dark([x - 70, y - 4, x, y - 14, x + 76, y - 2, x, y + 12], 0.3); meAgain(P, x, y, s, t, v);
      // It comes off in pieces, like wrapping paper.
      const suit = St.keep('suit', Q => { cutout(Q, x - 110, y - 480, 250, 500, () => shadow(Q, x, y, s, { t: 0, still: true, wake: 1, solid: 1, wave: 1, color: '#14131f' }), { rim: 4, torn: true, lift: 0, seed: 4 }); }), X0 = x - 100, Y0 = y - 474, cw = 72, ch = 80, J = (i, j, n) => (rnd(i * 13 + j * 7 + n) - 0.5) * 30, pt = (i, j) => [X0 + i * cw + J(i, j, 1), Y0 + j * ch + J(i, j, 2), true];
      for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const n = j * 4 + i, a0 = 0.05 + rnd(n * 3) * 0.12 + j * 0.052, u = seg(q, a0, a0 + 0.15); if (u >= 1) continue; const c = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], mx = X0 + (i + 0.5) * cw, my = Y0 + (j + 0.5) * ch, sd = rnd(n) - 0.5, e = Math.floor(u * 9) / 9; P.at(mx + sd * e * 190 + (i - 1.5) * e * 40, my + e * e * 560 - S(e * Math.PI) * 36, 1, sd * e * 5, () => P.at(-mx, -my, 1, 0, () => P.clip(c, () => St.put(P, suit)))); }
      for (let i = 0; i < 20; i++) { const on = seg(q, 0.14 + i * 0.016, 0.17 + i * 0.016); if (on > 0) P.at(60 + rnd(i) * 290, 748 + rnd(i * 3) * 60 - Math.abs(rnd(i) - 0.5) * 30 - (1 - on) * 60, 0.8 + rnd(i * 7) * 0.7, rnd(i * 5) * 6 + (1 - on), () => P.shape([[-24, -8, true], [-4, -15, true], [20, -10, true], [26, 6, true], [4, 14, true], [-20, 10, true]], '#1d1b2b', { ink: 3, line: 'cream' })); }
      // The bits fold themselves into birds, and leave.
      const run = v.tap !== undefined && v.tap < 1.6 ? S(clamp01(v.tap / 1.6) * Math.PI) : 0; for (let i = 0; i < 7; i++) { const u = seg(k, 0.24 + i * 0.03, 0.5 + i * 0.03); if (u <= 0) continue; const tt = T12(P, t), a = tt * (0.34 + rnd(i) * 0.16) + i * 0.9, R = lerp(20, 1, 1 - u), cx = 200 + cos(a) * (118 + rnd(i * 3) * 40 + run * 90), cy = 274 + S(a * 1.3 + i) * 84 - run * 60, X = lerp(x, cx, out(u)), Y = lerp(y - 200, cy, out(u)); bird(P, X, Y, (0.7 + rnd(i * 5) * 0.35) * Math.min(1, u * 2), S(a) * 0.3, 0.5 + 0.5 * S(tt * 11 + i * 2), '#1d1b2b'); }
    },
    fg(P, o) {},
  },
  'end-b': {
    bg(P, o, St) {
      const C = P.C; P.fill(C.t('gold', 0.06)); P.brush(null, C.t('brown', 0.32), { n: 90, len: 14, w: 5, alpha: 0.42, seed: 8, box: [0, 0, 400, 888] }); P.brush(null, C.t('gold', 0.36), { n: 70, len: 10, w: 4, alpha: 0.5, seed: 18, box: [0, 0, 400, 888] });
      for (const [x, y, a] of FAKES) { P.at(x, y, 1, a, () => { P.flat(poly(-42, -52, 43, -53, 44, 53, -42, 54), C.t('gold', 0.3), 0.8); P.dot(0, -46, 3, C.t('brown', -0.1)); }); }
      P.shape(poly(-14, 712, 414, 706, 414, 736, -14, 742), 'wood', { ink: 4, shade: [0, 6] }); P.shape(poly(-14, 740, 414, 734, 414, 910, -14, 910), C.t('teal', -0.2), { ink: 4 });
    },
    live(P, t, v, o, St) {
      const C = P.C, k = K(v), fakes = [0, 1, 2].map(i => St.keep('fake' + i, Q => Q.at(200, 440, 1, 0, () => mini(Q, i))));
      FAKES.forEach(([x, y, a], i) => { const u = seg(k, 0.4 + i * 0.045, 0.62 + i * 0.045); if (u >= 1) return; const e = P.still ? (u > 0.5 ? 1 : 0) : u, tt = T12(P, t), sway = P.still ? 0 : S(tt * 1.4 + i) * 0.02; if (e >= 1) return; P.at(x + (x - 200) * e * 0.25, y + e * e * 720, 1, a + sway + e * (x < 200 ? -1.4 : 1.4), () => P.at(-200, -440, 1, 0, () => piece(P, St, fakes[i % 3], 140, 374, 120, 138))); if (u <= 0) pin(P, x, y - 48, ['red', 'teal', 'navy'][i % 3]); });
      // Hers. It's on one pin, so it swings.
      const at = v.at, tt = T12(P, t), tw = v.tap !== undefined && v.tap < 1.2 ? S(v.tap * 14) * 0.07 * (1 - v.tap / 1.2) : 0, a = -0.035 + (P.still ? 0 : S(tt * 1.2) * 0.012) + (at ? (at[0] - 200) / 200 * 0.05 : 0) + tw, u = ease(seg(k, 0.12, 0.34)), look = at ? [Math.max(-4, Math.min(4, (at[0] - 210) / 34)), Math.max(-3, Math.min(4, (at[1] - 400) / 60))] : [0, 0];
      const me = (Q, m, l) => juno(Q, 200, 520, 1.16, { t: 1, mood: m, tilt: 0.05, look: l || [0, 0], eyes: 1 }), gap = outline(St, 'gone', St.keep('there', Q => me(Q, 'smile')), '#120e18');
      P.at(200, 208, 1, a, () => P.at(-200, -208, 1, 0, () => {
        const F = poly(66, 206, 334, 202, 337, 640, 63, 645), I = poly(84, 224, 316, 221, 318, 566, 82, 569); under(P, F, 18, 0.4); P.shape(F, 'white', { ink: 4.6, shade: 7 }); P.clip(I, () => { P.fill(C.t('navy', 0.04)); for (let i = 0; i < 9; i++) P.flat([[200, 420, true], [200 + cos(i / 9 * TAU) * 400, 420 + S(i / 9 * TAU) * 400, true], [200 + cos((i + 0.5) / 9 * TAU) * 400, 420 + S((i + 0.5) / 9 * TAU) * 400, true]], C.t('navy', 0.16)); P.letters('more.', 200, 254, 26, 'red', { weight: 900 }); if (u > 0.02) { P.at(0, 0, 1, 0, () => { P.g.save(); P.g.globalAlpha *= 1; St.put(P, St.keep('edge', Q => cutout(Q, 60, 200, 290, 400, () => St.put(Q, gap), { rim: 5, torn: true, lift: 0, seed: 3 }))); P.g.restore(); }); } if (u < 0.3) juno(P, 200, 520, 1.16, { t, mood: 'o', tilt: 0.05, look, eyes: 1 }); }); P.shape(I, null, { ink: 4 }); P.text(k > 0.36 ? 'gone out' : 'juno (real??)', 200, 618, 27, 'ink', { weight: 700 }); pin(P, 200, 212, 'red', 1.5);
      }));
      if (u >= 0.3) { const e = pop(seg(k, 0.18, 0.4)), br = S(t * 1.4) * 1.5; P.at(206, 640 - 30 * e, 0.86 + 0.24 * e, 0.02 + tw * 0.5, () => juno(P, 0, -60, 1.16, { t, mood: k > 0.5 || tw ? 'grin' : 'smile', tilt: 0.05, look, eyes: 1, armsFront: b => { P.limb([-66, 62, -92, 110, -34, 134 + b], [40, 38, 30], 'gold', { shade: 7, ink: 3.4 }); gerald(P, 0, 150 + b, 0.96, { t }); P.limb([68, 62, 94, 112, 36, 136 + b], [40, 38, 30], 'gold', { shade: 7, ink: 3.4 }); hand(P, -24, 132 + b, 0.1, C.skinJ, 'hold', 1.1); P.at(26, 132 + b, [-1.1, 1.1], -0.1, () => hand(P, 0, 0, 0, C.skinJ, 'hold', 1)); } })); }
    },
    fg(P, o) { P.shape(poly(-14, 712, 414, 706, 414, 736, -14, 742), 'wood', { ink: 4, shade: [0, 6] }); P.shape(poly(-14, 740, 414, 734, 414, 910, -14, 910), P.C.t('teal', -0.2), { ink: 4 }); soup(P, 344, 712, 0.66, { t: 1, pose: 'loaf', eyes: 1 }); P.at(62, 706, 0.9, -1.45, () => { P.dark(poly(-20, -44, 32, -46, 34, 58, -18, 60), 0.35); phone(P, 0, 0, 1, { down: true }); }); },
  },
  'end-true': {
    bg(P, o) {
      const C = P.C; P.fill(C.t('gold', 0.46)); const hill = (y, c, n) => { const d = [[-20, -80, true]]; for (let i = 0; i <= 8; i++) d.push([-20 + i * 56, y + S(i * 1.9 + n) * 13]); d.splice(1, 0, [-20, y, true]); d.push([430, y, true], [430, -80, true]); P.flat(shift(d, 0, 11), '#17111c', 0.18); P.shape(d, c, { ink: 3 }); }; hill(264, C.t('gold', 0.24), 1); hill(208, C.t('pink', 0.12), 4); hill(146, C.t('red', 0.18), 2); hill(70, C.t('red', -0.04), 6);
      P.flat(poly(-10, 384, 410, 384, 410, 900, -10, 900), C.t('teal', 0.12));
    },
    live(P, t, v, o) {
      const C = P.C, k = K(v), tt = T12(P, t), at = v.at, lean = at ? (at[0] - 200) / 200 : P.still ? 0 : S(tt * 0.5) * 0.4, f = pop(seg(k, 0.01, 0.12)), up = i => { const u = seg(k, 0.09 + i * 0.017, 0.17 + i * 0.017); return P.still ? 1 : u <= 0 ? 0 : pop(u); };
      // the sun, its rays, and a lighthouse on a tab
      const g = seg(k, 0.07, 0.15); if (g > 0) for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI + (P.still ? 0 : Math.floor(tt * 3) % 2 * 0.05), r = 132, R = 132 + (58 + (i % 2) * 22) * g; P.shape([[200 + lean * 7 + cos(a - 0.085) * r, 388 + S(a - 0.085) * r, true], [200 + lean * 7 + cos(a) * R, 388 + S(a) * R, true], [200 + lean * 7 + cos(a + 0.085) * r, 388 + S(a + 0.085) * r, true]], i % 2 ? C.t('red', 0.22) : C.t('gold', -0.06), { ink: 2.6 }); }
      fan(P, 200 + lean * 7, 392, 120, Math.min(1.02, f), tt); const lh = up(0); if (lh > 0) P.at(350 + lean * 11, 408, [0.78, 0.78 * lh], 0, () => { P.shape(poly(-28, 0, -18, -150, 18, -150, 28, 0), 'cream', { shade: 8 }); P.flat(poly(-25, -42, 25, -42, 22, -76, -22, -76), 'red'); P.flat(poly(-21, -100, 21, -100, 19, -126, -19, -126), 'red'); P.shape(poly(-14, -150, 14, -150, 14, -176, -14, -176), C.t('gold', 0.4), { ink: 2.6 }); P.shape(poly(-20, -176, 0, -198, 20, -176), 'red', {}); });
      // three strips of sea, sliding past each other
      [[404, C.t('teal', 0.2), 1, 0], [446, C.t('teal', 0.02), -1, 1], [494, C.t('teal', -0.16), 1.5, 1]].forEach(([y, c, s, foam], i) => strip(P, y + (P.still ? 0 : S(tt * 1.3 + i * 2) * 3), c, i, ((P.still ? 0 : S(tt * 0.7 * Math.abs(s) + i) * 14) + lean * 16 * s), { foam }));
      // the pier
      P.flat(poly(-10, 546, 410, 540, 410, 900, -10, 900), '#17111c', 0.2); P.shape(poly(-14, 560, 414, 554, 414, 910, -14, 910), 'wood', { ink: 4 }); P.shape(poly(-14, 556, 414, 550, 414, 566, -14, 572), C.t('wood', 0.3), { ink: 3.4 }); for (let i = 0; i < 8; i++) P.stroke([200 + (i - 3.5) * 44, 570, 200 + (i - 3.5) * 92, 900], 2.6, C.t('brown', -0.4), { flat: true });
      const L = (x, w, h, a = 0.34) => P.flat([[x - w, 590, true], [x + w, 588, true], [x + w * 1.5 + (x - 200) * 0.35, 590 + h, false], [x + (x - 200) * 0.35, 606 + h, false], [x - w * 1.5 + (x - 200) * 0.35, 590 + h, false]], P.deep('navy'), a); ALL.forEach(([, x, s], i) => { const u = up(i + 1); if (u > 0) L(x, 23 * s, (x === 256 ? 176 : 160) * Math.min(1, u)); });
      // you've got two shadows. one waves.
      if (up(5) > 0.8) { const wv = S(t * 4) * 6; P.flat([[242, 590, true], [274, 588, true], [350, 742, false], [320, 760, false], [296, 750, false]], P.deep('navy'), 0.5); P.g.save(); P.g.globalAlpha *= 0.5; P.limb([306, 712, 344, 706, 364 + wv, 676], [13, 11, 9], 'navy', { ink: 0 }); for (const b of [-7, 0, 7]) P.limb([364 + wv, 676, 366 + wv + b, 660], [5, 3], 'navy', { ink: 0 }); P.g.restore(); }
      // Tap, and a wave goes all the way along the row.
      const hop = x => { if (v.tap === undefined || P.still) return 0; const u = v.tap * 1.5 - Math.abs(x - (v.tapX || 200)) / 330; return u > 0 && u < 0.42 ? S(u / 0.42 * Math.PI) : 0; };
      ALL.forEach(([w, x, s], i) => { const u = up(i + 1); if (u <= 0) return; const h = hop(x); P.at(x, 596 - h * 26, [1, Math.max(0.04, u)], 0, () => { if (h > 0.1) for (const d of [-1, 1]) P.limb([d * 24 * s, -40 * s, d * 44 * s, -74 * s, d * 36 * s, (-86 - h * 40) * s], [15 * s, 13 * s, 11 * s], { pell: 'cream', nana: 'teal', ros: 'pink', juno: 'gold', you: 'navy', dez: C.skinD, marg: 'navy' }[w], { ink: 3 }); back(P, 0, 0, s, w, P.still ? 1 : t); }); });
      const c = up(8); if (c > 0) { P.at(226, 648, [1, c], 0, () => soupBack(P, 0, 0, 0.5, t)); P.at(330, 654, [1, c], 0, () => pigeon(P, 0, 0, 0.72, { t, hat: true })); }
      // gulls, on threads
      for (let i = 0; i < 3; i++) { const X = [64, 128, 290][i] + lean * (6 + i * 3), Y = [226, 278, 246][i] + S(tt * 1.6 + i * 2) * 4 * (P.still ? 0 : 1), w = P.still ? 9 : S(tt * 4 + i * 2) * 13; P.stroke([X - lean * 8, -40, X, Y - 4], 1.4, C.t('ink', 0.3), { flat: true }); for (const d of [-1, 1]) P.shape([[X, Y - 5, true], [X + d * 17, Y - 12 - w, true], [X + d * 34, Y - 5 - w * 0.6, true], [X + d * 6, Y + 5, true]], d > 0 ? C.t('white', -0.1) : 'white', { ink: 2.6 }); P.shape([[X - 8, Y - 4, true], [X, Y - 10], [X + 8, Y - 4, true], [X, Y + 17, true]], 'white', { ink: 2.6 }); P.shape([[X - 2, Y - 10, true], [X + 3, Y - 10, true], [X, Y - 17, true]], 'red', { ink: 1.6 }); }
    },
    fg(P, o) { P.at(104, 668, 0.72, -0.5, () => { P.dark(poly(-20, -44, 30, -46, 32, 56, -18, 58), 0.3); phone(P, 0, 0, 1, { down: true }); }); },
  },
  // Only for beating Death Wish. It has run out of ideas.
  'end-death': {
    bg(P, o) {
      const C = P.C; P.fill(C.t('navy', -0.14)); for (let i = 0; i < 9; i++) P.flat(poly(i * 50 - 12, -60, i * 50 + 9, -60, i * 50 + 9, 660, i * 50 - 12, 660), C.t('navy', -0.06)); const big = ARCH.map(([x, y, c]) => [200 + (x - 200) * 1.16, 360 + (y - 360) * 1.1, c]); under(P, big, 14, 0.5); P.shape(big, 'ink', { ink: 4, line: C.t('navy', 0.24) });
      P.clip(ARCH, () => {
        P.fill('#fff3d6'); for (const [d, c, r] of panes(C)) { P.flat(d, c, 0.96); } P.brush(null, 'white', { n: 46, len: 120, w: 15, alpha: 0.16, seed: 6, a: 0.9, box: [50, 150, 300, 420] }); for (const [d] of panes(C)) P.stroke([...d.flatMap(p => p.slice(0, 2)), ...d[0].slice(0, 2)], 6.4, 'ink', { flat: true });
        P.oval(SUN[0], SUN[1], 58, 58, C.t('gold', 0.08), { ink: 0 }); P.oval(SUN[0] - 10, SUN[1] - 12, 34, 32, C.t('gold', 0.34), { ink: 0 }); P.oval(SUN[0], SUN[1], 59, 59, null, { ink: 7 });
        [[56, 500, 50, 'navy'], [104, 522, 44, 'teal'], [146, 494, 52, C.t('red', -0.14)], [196, 516, 66, C.t('navy', 0.16)]].forEach(([x, y, w, c], i) => { const d = poly(x, 580, x, y, x + w * 0.5, y - 22, x + w, y, x + w, 580); P.flat(d, c); P.flat(poly(x + w * 0.24, y + 10, x + w * 0.48, y + 10, x + w * 0.48, y + 28, x + w * 0.24, y + 28), 'gold'); P.stroke([x, 580, x, y, x + w * 0.5, y - 22, x + w, y, x + w, 580], 6, 'ink', { flat: true }); });
        P.flat(poly(256, 464, 350, 464, 350, 570, 256, 570), 'ink'); P.flat(CAT, C.t('gold', 0.5)); P.oval(300, 566, 60, 20, C.t('teal', 0.2), { ink: 0 });
      }); P.shape(ARCH, null, { ink: 9 });
      P.shape('-10,592! 410,586! 410,628! -10,634!', 'cream', { shade: [0, 7], ink: 4 }); P.flat('-10,634! 410,628! 410,900! -10,900!', C.t('navy', -0.26)); P.dark('-10,634! 410,628! 410,652! -10,658!', 0.25);
    },
    live(P, t, v, o) {
      const C = P.C, k = K(v), tt = T12(P, t), at = v.at, lean = at ? (at[0] - 200) / 200 : P.still ? 0 : S(tt * 0.4) * 0.5;
      // The light comes through in colours, and moves when you do.
      P.g.save(); P.g.beginPath(); P.g.rect(-20, 588, 440, 320); P.g.clip(); [[62, 'pink'], [106, 'gold'], [150, 'red'], [196, 'gold'], [240, 'teal'], [284, 'pink'], [326, 'gold']].forEach(([x, c], i) => { const s = lean * 40, y = 604 + (i % 3) * 9; P.flat([[x, y, true], [x + 36, y - 1, true], [x + 60 + s, y + 78, true], [x + 14 + s, y + 82, true]], C.t(c, 0.12), 0.34); P.flat([[x + 18 + s, y + 90, true], [x + 62 + s, y + 86, true], [x + 84 + s * 2, y + 168, true], [x + 34 + s * 2, y + 172, true]], C.t(['gold', 'red', 'teal'][i % 3], 0.12), 0.26); }); P.g.restore();
      // In through the little pane at the bottom.
      const open = pop(seg(k, 0.26, 0.36)), inn = ease(seg(k, 0.36, 0.52)), tap = k < 0.26 && !P.still ? Math.pow(Math.max(0, S(tt * 5)), 5) : 0, ok = k > 0.86, x = lerp(300, 292, inn) - ease(seg(k, 0.82, 0.94)) * 26, y = lerp(562, 596, inn), sc = lerp(0.36, 0.46, inn), hid = at && inn >= 1 && Math.hypot(at[0] - x, at[1] - (y - 24)) < 74 ? 1 : 0; this.duck = lerp(this.duck || 0, hid, 0.4);
      const flag = () => { const fx = lerp(x + 43, x + 6, this.duck), a = lerp(1.5, 0.06, ease(seg(k, 0.46, 0.6))) * (1 - this.duck) + S(tt * 3) * 0.05; if (inn < 0.5) return; P.at(fx, 562 + this.duck * 24, 1, a, () => { P.limb('0,10 0,-86', [4.6, 4.6], 'wood', { ink: 2.2 }); const w = S(tt * 5) * 5, z = S(tt * 5 + 1.4) * 6; card(P, [[-2, -84, true], [-26, -88 + w], [-58, -82 + z, true], [-55, -62 + z], [-58, -46 + z, true], [-28, -52 + w], [-2, -48, true]], 'white', { ink: 2.8, t: 2, lift: 4 }); P.letters('ok', -30, -58 + (w + z) / 2, 22, 'red', { weight: 900 }); }); };
      const him = () => mo(P, x, y - tap * 3, sc, { t: P.still ? 1 : tt, mood: ok ? 'happy' : 'sad', look: at ? [Math.max(-6, Math.min(6, (at[0] - x) / 20)), Math.max(-4, Math.min(5, (at[1] - y) / 40))] : ok ? [-5, 0] : [-3, 5], armL: 0, armR: inn >= 1 ? 0.9 * (1 - this.duck) : 0, tilt: S(tt * 1.6) * 0.03 });
      if (inn < 1) { if (inn > 0.02) { P.shape(CAT, null, { ink: 7 }); P.clip(poly(262, 470, 336, 470, 336, 700, 262, 700), him); P.stroke([262, 470, 262, 548], 7); P.stroke([336, 470, 336, 548], 7); } else { P.clip(CAT, him); P.shape(CAT, null, { ink: 7 }); } if (open < 1) { P.at(299, 470, [1, Math.max(0.03, 1 - open)], 0, () => { P.shape(poly(-37, 0, 37, 0, 37, 86, -37, 86), C.t('teal', 0.36), { ink: 6 }); P.g.save(); P.g.globalAlpha *= 0.5; P.oval(1, 60 - tap * 4, 25, 23, C.t('gold', -0.3), { ink: 0 }); P.g.restore(); for (const e of [-1, 1]) P.dot(1 + e * 9, 58 - tap * 4, 3.4, 'ink', 4.4); P.oval(0, 78, 6, 5, 'gold', { ink: 2.4 }); }); if (tap > 0.4) for (const [a, b, c, d] of [[250, 506, 236, 496], [246, 528, 230, 528], [348, 504, 360, 494]]) P.stroke([a, b, c, d], 5, 'cream', { flat: true }); } else P.at(299, 470, [1, -0.16], 0, () => P.shape(poly(-37, 0, 37, 0, 41, 86, -41, 86), C.t('teal', 0.2), { ink: 5 })); }
      const sx = 150 - ease(seg(k, 0.78, 0.9)) * 24; P.dark([sx - 72, 590, sx + 4, 578, sx + 80, 588, sx + 90, 600, sx + 4, 608, sx - 76, 602], 0.28); soup(P, sx, 596, 1.16, { t: P.still ? 1 : t, pose: 'loaf', lid: ok ? 0.75 : k < 0.26 ? 0.1 : 0.35, look: [5, 2] });
      if (inn >= 1) { P.shape(CAT, null, { ink: 7 }); P.at(299, 470, [1, -0.16], 0, () => P.shape(poly(-37, 0, 37, 0, 41, 86, -41, 86), C.t('teal', 0.2), { ink: 5 })); P.dark([x - 34, 594, x, 588, x + 36, 594, x, 601], 0.28); if (this.duck > 0.4) { him(); flag(); } else { flag(); him(); } }
    },
    fg(P, o) { P.at(196, 676, 0.62, 1.4, () => { P.dark(poly(-20, -44, 30, -46, 32, 56, -18, 58), 0.3); phone(P, 0, 0, 1, { down: true }); }); },
  },
};
