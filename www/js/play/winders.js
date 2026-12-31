// The things you wind a looping post with. Each one's a round thing that really
// rolls along: a ship's wheel on the sea, a button on a sewing thread, a beach
// ball on the sand. (The marks along them are evenly spaced. They never say where to stop.)
import { poly, lerp, TAU } from '../art/ink.js';
import { card, under, stitches } from '../art/paper.js';
import { mitten } from '../ui/distractview.js';
const S = Math.sin, K = Math.cos, X0 = 46, X1 = 354;
const wave = (y, a, l, ph) => { const d = []; for (let x = X0 - 24; x <= X1 + 25; x += l / 2) d.push([x, y + S((x + ph) / l * TAU) * a, false]); return d; };
const strip = (P, y, fill, h = 21, o = {}) => card(P, poly(X0 - 25, y - h, 140, y - h - 2, 270, y - h + 1, X1 + 24, y - h - 1, X1 + 23, y + h, 250, y + h + 2, 130, y + h - 1, X0 - 23, y + h + 1), fill, Object.assign({ t: 4, lift: 6, ink: 3 }, o));
// Two little paper arrowheads: "this slides". They go once you've had a go.
const chevs = (P, x, y, r, t, k) => { if (k <= 0) return; const o = P.still ? 0 : Math.abs(S(t * 3.2)) * 5; for (const s of [-1, 1]) P.at(x + s * (r + 11 + o), y, [s * k, k], 0, () => { P.shape(poly(-5, -10, 8, 0, -5, 10), 'cream', { ink: 3 }); }); };

const wheel = (P, x, y, a, on) => {
  const C = P.C, r = on ? 23 : 20; P.flat(poly(x - 15, y + r - 1, x + 18, y + r - 1, x + 12, y + r + 6, x - 9, y + r + 6), '#17111c', 0.28);
  P.at(x, y, r / 20, a, () => { for (let i = 0; i < 8; i++) { const b = i / 8 * TAU; P.stroke([K(b) * 5, S(b) * 5, K(b) * 24, S(b) * 24], 8, 'ink', { flat: true }); } for (let i = 0; i < 8; i++) { const b = i / 8 * TAU; P.stroke([K(b) * 5, S(b) * 5, K(b) * 23.4, S(b) * 23.4], 3.6, i ? 'wood' : 'gold', { flat: true }); }
    const ring = (R, w, c) => { const d = []; for (let i = 0; i <= 16; i++) { const b = i / 16 * TAU; d.push(K(b) * R, S(b) * R); } P.stroke(d, w, c, { flat: true }); }; P.dot(0, 0, 14, C.t('teal', -0.45)); for (let i = 0; i < 4; i++) { const b = i / 4 * Math.PI; P.stroke([-K(b) * 14, -S(b) * 14, K(b) * 14, S(b) * 14], 5, 'ink', { flat: true }); P.stroke([-K(b) * 14, -S(b) * 14, K(b) * 14, S(b) * 14], 2.4, 'wood', { flat: true }); }
    ring(14.6, 11, 'ink'); ring(14.6, 6.4, on ? 'gold' : 'red'); P.oval(0, 0, 4.6, 4.6, 'gold', { ink: 2.6 }); });
};
const button = (P, x, y, a, on) => {
  const C = P.C, r = on ? 24 : 21; P.oval(x + 2, y + 6, r, r, '#17111c', { ink: 0, alpha: 0.3 }); P.at(x, y, r / 21, a, () => { P.at(1, 3, 1, 0, () => P.oval(0, 0, 21, 21, C.t('red', -0.4), { ink: 3 })); P.oval(0, 0, 21, 21, on ? 'gold' : 'red', { ink: 3, lit: 3 }); P.oval(0, 0, 14.6, 14.6, on ? C.t('gold', -0.12) : C.t('red', -0.12), { ink: 1.8 });
    for (const [u, v] of [[-4.6, -4.6], [4.6, -4.6], [4.6, 4.6], [-4.6, 4.6]]) P.dot(u, v, 2.7, 'ink'); P.stroke([-4.6, -4.6, 4.6, 4.6], 2.2, 'cream', { flat: true }); P.stroke([4.6, -4.6, -4.6, 4.6], 2.2, 'cream', { flat: true }); });
};
const ball = (P, x, y, a, on) => {
  const C = P.C, r = on ? 24 : 21; P.oval(x + 3, y + r - 1, r * 0.8, 5, '#17111c', { ink: 0, alpha: 0.32 });
  P.at(x, y, r / 21, a, () => { P.oval(0, 0, 21, 21, 'cream', { ink: 3 }); const R = 19.6, seg = [on ? 'gold' : 'red', 'cream', 'teal', 'cream', 'gold', 'cream']; seg.forEach((c, i) => { if (c === 'cream') return; const b = i / 6 * TAU, e = b + TAU / 6, m = (b + e) / 2; P.flat([[0, 0, true], [K(b) * R, S(b) * R, true], [K(b + 0.35) * R * 1.02, S(b + 0.35) * R * 1.02, false], [K(m + 0.18) * R * 1.02, S(m + 0.18) * R * 1.02, false], [K(e) * R, S(e) * R, true]], c); });
    for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; P.stroke([K(b) * 4, S(b) * 4, K(b + 0.12) * 12, S(b + 0.12) * 12, K(b) * 19, S(b) * 19], 1.8); } P.oval(0, 0, 4.4, 4.4, 'cream', { ink: 2.2 }); P.pen(P.line([[21, 0], [14.8, 14.8], [0, 21], [-14.8, 14.8], [-21, 0], [-14.8, -14.8], [0, -21], [14.8, -14.8]], true), 3); });
  P.stroke([x - 11, y - 10, x - 6, y - 14.5], 3.4, 'white', { flat: true });
};

// o: u where you are (0..1), on: a finger's on it, t, tug: the feed's pulling, fresh 1..0: nobody's touched it yet
export function winder(P, kind, y, o) {
  const C = P.C, x = lerp(X0, X1, o.u), t = o.t, dist = x - X0, tick = fn => { for (let i = 0; i <= 14; i++) fn(lerp(X0, X1, i / 14), i % 7 === 0, i); };
  if (kind === 'sea') {
    const ph = P.still ? 0 : (P.pose || 0) * 3, back = wave(y - 8, 3.4, 44, 14 + ph), front = wave(y + 3, 3.6, 38, -ph); under(P, poly(X0 - 26, y - 8, X1 + 26, y - 8, X1 + 26, y + 24, X0 - 26, y + 24), 7);
    P.shape([...back, [X1 + 26, y + 18, true], [X0 - 26, y + 18, true]], C.t('teal', 0.4), { ink: 2.8 }); P.shape([...front, [X1 + 27, y + 25, true], [180, y + 27, false], [X0 - 27, y + 25, true]], C.t('teal', -0.06), { ink: 3, shade: [0, 4] });
    tick((X, big) => P.stroke([X, y + (big ? 11 : 14), X, y + (big ? 22 : 20)], big ? 3.2 : 2.2, 'cream', { flat: true })); wheel(P, x, y - 6 + S((x - ph) / 38 * TAU) * 1.5, dist / 20, o.on); chevs(P, x, y - 6, 22, t, o.fresh);
  } else if (kind === 'sand') {
    strip(P, y, C.t('cream', 0), 20, { shade: [0, 5], dark: 0.12 }); P.brush(null, C.t('gold', 0.55), { n: 10, len: 60, w: 7, alpha: 0.4, seed: 5, box: [X0 - 18, y - 13, X1 + 18, y + 13] });
    tick((X, big, i) => P.at(X, y + (i % 2 ? 7 : -6), big ? 1.15 : 0.92, 0, () => { const c = C.t('brown', 0.12); P.oval(-2.4, 0, 5.4, 3.2, c, { ink: 0 }); P.oval(5.6, 0.2, 2.5, 2.5, c, { ink: 0 }); })); ball(P, x, y - 5, dist / 21, o.on); chevs(P, x, y - 5, 22, t, o.fresh);
  } else {
    strip(P, y, 'cream', 20, { shade: [0, 4], dark: 0.12 }); const slack = (o.on && o.tug ? S(t * 9) * 1.4 : 0), th = []; for (let i = 0; i <= 12; i++) { const X = lerp(X0 - 14, X1 + 14, i / 12); th.push(X, y + S(i * 1.7) * 1 + slack * (i % 2 ? 1 : -1)); }
    tick((X, big) => P.stroke([X, y + (big ? 6 : 9), X, y + 15], big ? 3 : 2, C.t('ink', 0.35), { flat: true })); P.stroke(th, 5, 'ink', { flat: true }); P.stroke(th, 2.4, 'teal', { flat: true }); stitches(P, [X0 - 15, y - 12, X0 - 15, y + 13], { gap: 8, len: 6 }); stitches(P, [X1 + 15, y - 12, X1 + 15, y + 13], { gap: 8, len: 6 });
    button(P, x, y - 2, dist / 21, o.on); chevs(P, x, y - 2, 22, t, o.fresh);
    // The feed's got the other end of the thread, and it's pulling: hand over hand.
    if (o.tug > 0) for (const i of [0, 1]) { const q = P.still ? i * 0.5 : (t * 1.5 + i / 2) % 1, X = lerp(X1 - 18, X1 + 34, q), up = S(q * Math.PI); P.at(X + (1 - o.tug) * 70, y - 3 - (1 - up) * 13, 1, 0, () => mitten(P, 0, 0, [-0.52, 0.52], 0.1, up > 0.35)); }
  }
}
