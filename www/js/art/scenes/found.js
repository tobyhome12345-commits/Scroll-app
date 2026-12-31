// The phone: an afternoon on the pier, the morning after, and what's on the
// back of it. (Also the intro, which is a playable picture.)
import { mix, lerp, rnd, seg, ease, out, back, clamp01, poly, TAU } from '../ink.js';
import { juno, hand, shadow, mo, furry, seagull as gull } from '../cast.js';
import { cloud, rain, phone, sign, roofs, mug } from '../props.js';
import { card, cutout, crease, stitches, under, shift } from '../paper.js';
import { held, tag } from '../rips.js';
import { piece } from '../folds.js';
import * as toy from './toypier.js';
const S = Math.sin;

// The lemon. If you see this, it's yours.
export function lemon(P, x, y, s = 1, a = 0, o = {}) {
  const C = P.C; P.at(x, y, s, a, () => {
    if (o.paper !== false) P.shape('-60,2 -54,-30 -26,-46 6,-54 42,-40 60,-12 58,18 38,42 4,50 -30,44 -52,28', 'white', { ink: 3, shade: [2, 4], dark: 0.2 });
    P.shape('14,-34 20,-48 36,-50 46,-44 34,-34 22,-30', 'teal', { ink: 2.6, shade: 2 }); P.stroke('20,-36 32,-42 42,-44', 1.6);
    P.shape('-52,4 -44,-6 -34,-26 -8,-35 20,-30 38,-12 50,0 44,10 34,24 10,34 -16,32 -36,20 -44,12', 'gold', { ink: 3.2, shade: 7, dark: 0.26, lit: 4 });
    for (const [i, j] of [[-24, 12], [-6, 20], [14, 16], [22, 2], [-30, -4]]) P.dot(i, j, 1.6, C.t('gold', -0.3)); P.stroke('-24,-14 -10,-24 6,-25', 4.4, C.t('gold', 0.65));
    if (o.face !== false) { P.dot(-9, -4, 2.8, 'ink', 3.6); P.dot(11, -5, 2.8, 'ink', 3.6); P.stroke('-6,5 1,10 9,4', 2.6); }
  });
}
// The back of a phone. s = 1 is about 150 wide.
export function phoneBack(P, x, y, s, a, o = {}) {
  const C = P.C; P.at(x, y, s, a, () => {
    if (!o.noShade) P.dark('-66,-140! 92,-146! 96,160! -62,166!', 0.36); P.shape('-78,-138 -66,-154 66,-154 78,-138 78,138 66,154 -66,154 -78,138', C.t('teal', -0.18), { ink: 4.6, shade: 8, dark: 0.34, lit: 4 });
    P.shape('-64,-136 -52,-144 -20,-144 -12,-134 -12,-92 -22,-84 -54,-84 -64,-94', C.t('teal', -0.4), { ink: 3 }); for (const [i, j, r] of [[-38, -128, 0], [-38, -114, 13]]) if (r) { P.oval(i, j, r, r, 'ink', { ink: 2.4 }); P.dot(i - 4, j - 4, 3, C.t('teal', 0.5)); } P.dot(-38, -93, 3.6, C.t('gold', 0.3));
    P.stroke('54,-150 40,-120 52,-108 30,-84', 2.2, C.t('teal', 0.35)); P.stroke('40,-120 28,-126', 1.8, C.t('teal', 0.35));
    if (o.lemon !== false) lemon(P, 6, 26, 0.86, -0.12); if (o.hush) for (const [i, j, a, c, w] of [[2, 22, -0.14, 'gold', 'hi!!'], [18, 88, 0.12, 'red', 'more.']]) P.at(i, j, 1, a, () => { P.shape(poly(-58, -34, 58, -36, 60, 33, -57, 35), 'white', { ink: 3 }); P.shape(poly(-51, -27, 51, -29, 53, 27, -50, 28), c, { ink: 0 }); P.letters(w, 0, 16, 44, c === 'red' ? 'cream' : 'ink', { weight: 900 }); });
  });
}
// A phone's front, lit. draw(P) fills the screen, in a box 128 by 268.
export function phoneFront(P, x, y, s, a, draw, o = {}) {
  const C = P.C; P.at(x, y, s, a, () => { if (!o.noShade) P.dark('-66,-140! 92,-146! 96,160! -62,166!', 0.36); P.shape('-78,-138 -66,-154 66,-154 78,-138 78,138 66,154 -66,154 -78,138', 'ink', { ink: 4.6 }); const d = '-68,-140! 68,-140! 68,140! -68,140!'; P.shape(d, o.screen || C.t('gold', 0.62), { ink: 2 }); if (draw) P.clip(d, () => draw(P)); P.light('-68,-140! -20,-140! -54,140! -68,140!', 0.18, 'white'); });
}
const sky = (P, eve) => { const C = P.C; P.fill(eve ? C.t('pink', 0.4) : C.t('sage', 0.42)); P.brush(null, eve ? C.t('gold', 0.4) : C.t('cream', 0.1), { n: 12, len: 300, w: 22, alpha: 0.4, seed: 4, box: [0, 40, 400, 300] }); };
const lighthouse = (P, x, y, s) => P.at(x, y, s, 0, () => { const C = P.C; P.shape(poly(-17, 0, 17, 0, 12, -104, -12, -104), 'white', { ink: 3, shade: 6 }); for (const k of [0, 1]) P.shape(poly(-15.5 + k * 2, -24 - k * 44, 15.5 - k * 2, -24 - k * 44, 14 - k * 2, -46 - k * 44, -14 + k * 2, -46 - k * 44), 'red', { ink: 2.2 }); P.shape(poly(-17, -104, 17, -104, 17, -110, -17, -110), 'ink', { ink: 1 }); P.shape(poly(-10, -110, 10, -110, 10, -128, -10, -128), 'gold', { ink: 2.4 }); P.shape(poly(-14, -128, 0, -144, 14, -128), 'red', { ink: 2.6 }); });
// Sea, rail and boards. The same bit of pier every time.
function boards(P, o = {}) {
  const C = P.C, e = o.eve; sky(P, e); if (!o.grey) { P.oval(e ? 318 : 326, e ? 330 : 150, 42, 42, e ? C.t('red', 0.25) : 'gold', { ink: 0 }); cloud(P, 90, 128, 0.9); cloud(P, 236, 196, 0.5); } else { cloud(P, 90, 128, 0.9); cloud(P, 300, 150, 1.1); cloud(P, 210, 210, 0.6); }
  P.flat(poly(-10, 372, 410, 370, 410, 560, -10, 560), e ? C.t('teal', -0.12) : C.t('teal', 0.1)); P.brush(poly(-10, 372, 410, 370, 410, 560, -10, 560), C.t('teal', 0.42), { n: 26, len: 70, w: 4, alpha: 0.7, box: [0, 378, 400, 130] }); if (e) P.flat('296,374 344,374 372,470 270,470', C.t('red', 0.3), 0.35); lighthouse(P, o.lx || 372, 376, 0.86);
  // rail
  for (const x of [22, 138, 262, 384]) P.shape(poly(x - 7, 392, x + 7, 392, x + 8, 520, x - 8, 520), C.t('brown', 0.12), { ink: 3, shade: 4 }); for (const y of [408, 458]) P.shape(poly(-10, y, 410, y - 2, 410, y + 12, -10, y + 14), C.t('brown', 0.22), { ink: 3, shade: [0, 4] });
  P.flat(poly(-10, 508, 410, 506, 410, 900, -10, 900), C.t('brown', 0.34)); P.stroke([-10, 508, 410, 506], 3.6, 'ink', { flat: true }); let y = 508; for (let i = 0; i < 9; i++) { const h = 18 + i * 7; for (let k = 0; k < 3; k++) { const x = ((i * 173 + k * 151) % 430) - 10; if ((i + k) % 2) P.flat(poly(x, y, x + 130, y, x + 130, y + h, x, y + h), C.t('brown', 0.26 + rnd(i * 3 + k) * 0.18), 0.8); } y += h; P.stroke([-10, y, 200, y + 1, 410, y - 1], 2 + i * 0.18, 'ink', { flat: true }); for (const x of [60 + (i % 2) * 40, 300 - (i % 3) * 30]) { P.dot(x, y - h / 2, 2 + i * 0.12, C.t('brown', -0.2)); P.dot(x + 12, y - h / 2 + 1, 2 + i * 0.12, C.t('brown', -0.2)); } }
}
function bench(P, x, y, s = 1) {
  const C = P.C; P.at(x, y, s, 0, () => { P.dark('-150,64 0,56 160,66 168,84 0,92 -158,82', 0.34); for (const k of [-1, 1]) { P.shape(poly(k * 118 - 8, -92, k * 118 + 8, -92, k * 122 + 9, 72, k * 122 - 8, 72), 'ink', { ink: 2.6 }); P.shape(poly(k * 128 - 8, 10, k * 128 + 8, 10, k * 130 + 9, 88, k * 130 - 8, 88), 'ink', { ink: 2.6 }); }
    for (const j of [-88, -58]) P.shape(poly(-146, j, 146, j - 2, 146, j + 20, -146, j + 22), 'wood', { shade: [0, 6], ink: 3.6 }); P.shape(poly(-142, -10, 142, -12, 156, 26, -156, 28), 'wood', { shade: [0, 6], ink: 3.8 }); P.stroke('-148,8 0,6 150,7', 2.4, 'ink', { flat: true }); P.shape(poly(-156, 28, 156, 26, 156, 38, -156, 40), C.t('wood', -0.2), { ink: 3.2 }); P.shape(poly(-24, -82, 24, -83, 24, -70, -24, -69), C.t('gold', 0.1), { ink: 2 }); });
}
// Sitting on the boards, legs crossed, coat everywhere.
function sat(P, x, y, s, t, o = {}) {
  const C = P.C; P.at(x, y, s, 0, () => { P.dark('-120,150 0,140 130,150 140,182 0,196 -128,184', 0.34);
    for (const k of [-1, 1]) { P.limb([k * 40, 136, k * 108, 150, k * 60, 172, k * 4, 168], [44, 40, 34, 30], 'navy', { shade: 6, ink: 3.4 }); P.shape([k * -6, 156, k * -40, 154, k * -54, 168, k * -44, 184, k * -8, 184], 'red', { shade: 5, ink: 3.2 }); } });
  juno(P, x, y, s, Object.assign({ t, body: '-78,150 -76,104 -68,52 -46,24 -16,12 0,26 18,12 48,24 68,54 76,106 78,150 40,160 -40,160' }, o));
}
const lying = P => P.at(236, 584, [1, 0.62], 0.1, () => phoneFront(P, 0, 0, 0.46, 1.4, Q => { Q.letters('more.', 0, 6, 46, 'red', { weight: 900 }); }));
const sleeve = (P, x0, y0, x1, y1, x2, y2, c, k = 1) => P.limb([x0, y0, x1, y1, x2, y2], [40 * k, 36 * k, 28 * k], c || 'gold', { shade: 7, ink: 3.4 });
const chip = (P, x, y, a = 0, s = 1) => P.at(x, y, s, a, () => P.shape(poly(-9, -36, 9, -38, 11, 34, -8, 36), P.C.t('gold', 0.3), { ink: 3, shade: [4, 3] }));
const chips = (P, x, y, s = 1) => P.at(x, y, s, 0, () => { const C = P.C; P.at(12, -44, 1, 0.3, () => { P.limb('0,20 0,-14', [5, 5], 'wood', { ink: 2.2 }); P.shape(poly(-6, -14, -6, -30, -2, -18, 2, -18, 6, -30, 6, -14), 'wood', { ink: 2.2 }); }); P.shape(poly(-34, -40, 34, -42, 26, 34, -24, 34), 'white', { ink: 3.4, shade: 6 }); P.shape(poly(-31, -20, 31, -21, 29, -4, -28, -3), 'red', { ink: 0 }); P.letters('CHIPS', 0, 14, 19, 'ink', { weight: 900 }); });
const mine = (P, t) => { const C = P.C; P.limb([-30, 960, 40, 830, 92, 724], [92, 82, 66], C.t('navy', 0.06), { shade: 11, ink: 4.4 }); P.limb([80, 752, 104, 706], [72, 66], C.t('navy', 0.18), { ink: 4, shade: 6, cut: 2 }); };

// The little photo with the white edge: her, waving, and the gull. `hole` is what the feed left of it. (Bad scissors: it forgot her arm.)
export function byLemon(P, t, hole) {
  const C = P.C, d = poly(-106, -152, 106, -154, 107, 100, -105, 102); P.shape(d, C.t('sage', 0.4), { ink: 3 }); P.clip(d, () => {
    P.flat(poly(-120, -30, 120, -32, 120, 120, -120, 120), C.t('teal', 0.12)); for (const y of [-8, 34]) P.shape(poly(-120, y, 120, y - 2, 120, y + 11, -120, y + 13), C.t('brown', 0.22), { ink: 2.6 }); P.shape(poly(-92, -44, -68, -45, -66, 110, -94, 110), C.t('brown', 0.12), { ink: 3 }); gull(P, -80, -44, 0.6, 0.4);
    const wave = () => { sleeve(P, 62, 58, 104, 44, 98, -20); hand(P, 98, -38, -1.4, C.skinJ, 'open', 1.5); }; if (hole) { hole(16, 46, 0.8); wave(); } else juno(P, 16, 46, 0.8, { t, eyes: 1, mood: 'grin', tilt: 0.05, look: [0, 1.5], armsFront: wave });
  }); P.shape(d, null, { ink: 3 });
}

// The photo from that afternoon. o.maker: [x, y, size, darkness] of whoever took it.
// Everybody's hand at once, all the same. Which one's the real one? You needed the clues.
const CROWD = [[24, 262], [92, 196], [166, 166], [238, 168], [310, 198], [376, 266], [58, 372], [130, 312], [202, 290], [272, 314], [344, 376]];
// A rip in the glass, with its edges bent back. where: -1 the far edge, 1 the near one.
const slit = (P, x, y, rx, ry, n, where, sd = 1) => { if (where < 0) P.oval(x, y, rx, ry, '#120e18', { ink: 3 }); for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, um = (u0 + u1) / 2, at = u => [x - Math.cos(u * Math.PI) * rx, y + where * S(u * Math.PI) * ry, true], l = (13 + rnd(sd + i * 3) * 15), m = at(um), d = [at(u0), [m[0] - Math.cos(um * Math.PI) * l * 0.8, m[1] + where * (l * 0.9 + 3), true], at(u1)]; P.flat(shift(d, 3, 6), '#17111c', 0.25); P.shape(d, i % 2 ? 'white' : P.C.t('gold', 0.55), { ink: 2.6 }); } };
const NIGHT = ['navy', 'teal', 'navy', 'sage'];
function nightQuilt(P) {
  // Pinwheels, in the colours of three in the morning. One of the stars is a proper one.
  const C = P.C, D = 104; P.fill(C.t('navy', -0.2)); for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const x = c * D - 6, y = r * D - 24, m = D / 2, T = (n, d) => C.t(NIGHT[n % 4], NIGHT[n % 4] === 'sage' ? d - 0.24 : d), a = T(r * 3 + c, -0.48), b = T(r + c * 2 + 1, -0.3), star = rnd(r * 7 + c * 3) > 0.7; P.at(x + m, y + m, 1, 0, () => {
    if (star) { P.flat(poly(-m, -m, m, -m, m, m, -m, m), C.t('navy', -0.34)); const q = []; for (let i = 0; i < 10; i++) { const A = -Math.PI / 2 + i * TAU / 10, R = i % 2 ? 17 : 40; q.push([Math.cos(A) * R, S(A) * R, true]); } P.shape(q, C.t('gold', -0.34), { ink: 2.4 }); }
    else for (let i = 0; i < 4; i++) P.at(0, 0, 1, i * Math.PI / 2, () => { P.flat(poly(0, 0, 0, -m, m, -m), a); P.flat(poly(0, 0, m, -m, m, 0), b); P.stroke([0, 0, m, -m], 1.5, C.t('navy', -0.5)); P.stroke([0, 0, 0, -m], 1.5, C.t('navy', -0.5)); });
    P.stroke([[-m, -m, true], [m, -m, true], [m, m, true], [-m, m, true], [-m, -m, true]], 2.2, C.t('navy', -0.55)); for (let i = -4; i < 5; i++) for (const [X, Y, d] of [[i * 11, -m + 6, 0], [i * 11, m - 6, 0], [-m + 6, i * 11, 1], [m - 6, i * 11, 1]]) P.stroke(d ? [X, Y - 3, X, Y + 3] : [X - 3, Y, X + 3, Y], 1.6, C.t('sage', -0.3), { flat: true }); }); }
}
function coatQuilt(P) {
  // Raincoat yellow, mostly. Lemons and gulls on it. (She made him keep the gulls.)
  const C = P.C, D = 104, dim = -0.42; P.fill(C.t('gold', dim)); for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const x = c * D - 6, y = r * D - 24, m = D / 2, n = (r * 3 + c * 2) % 5; P.at(x + m, y + m, 1, 0, () => {
    P.flat(poly(-m, -m, m, -m, m, m, -m, m), [C.t('gold', dim), C.t('red', -0.46), C.t('gold', -0.5), C.t('pink', -0.5), C.t('teal', -0.42)][n]);
    if (n === 0) for (let i = -3; i < 4; i++) P.stroke([i * 15, -m, i * 15, m], 3, C.t('gold', -0.3), { flat: true });
    if (n === 1) { P.shape('-30,4 -20,-14 0,-22 22,-14 32,2 22,18 0,24 -20,18', C.t('gold', -0.16), { ink: 2.4, shade: [2, 4] }); P.shape('2,-22 10,-36 26,-34 18,-22', C.t('teal', -0.3), { ink: 2 }); }
    if (n === 2) for (let i = 0; i < 9; i++) P.dot((i % 3 - 1) * 28, (Math.floor(i / 3) - 1) * 28, 5, C.t('cream', -0.42));
    if (n === 3) { P.stroke([-32, 0, -16, -16, 0, 2, 16, -16, 32, 0], 6, C.t('cream', -0.2)); P.dot(0, 5, 4.4, C.t('cream', -0.2)); }
    if (n === 4) { P.oval(0, 0, 22, 22, C.t('gold', -0.24), { ink: 2.4, shade: [1, 3] }); for (const [X, Y] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) P.dot(X, Y, 3, C.t('gold', -0.62)); }
    P.stroke([[-m, -m, true], [m, -m, true], [m, m, true], [-m, m, true], [-m, -m, true]], 2.2, C.t('brown', -0.5)); for (let i = -4; i < 5; i++) for (const [X, Y, d] of [[i * 11, -m + 6, 0], [i * 11, m - 6, 0], [-m + 6, i * 11, 1], [m - 6, i * 11, 1]]) P.stroke(d ? [X, Y - 3, X, Y + 3] : [X - 3, Y, X + 3, Y], 1.6, C.t('cream', -0.3), { flat: true }); }); }
}
// What flies out with the hands: black glass, feathers, or a whole sunrise.
function burstOut(P, t, who) {
  const C = P.C, tk = P.still ? 0 : Math.floor(t * 3) % 2, spot = (a, r) => [200 + Math.cos(a) * r, 540 + S(a) * r * 1.3];
  if (who === 'shadow') { for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i - 6) * 0.215, r = 178 + (i % 3) * 40 + (tk === i % 2 ? 9 : 0), [x, y] = spot(a, r), z = 0.8 + rnd(i) * 0.7; P.at(x, y, z, a + 1.57 + (rnd(i + 4) - 0.5) * 0.9, () => { P.shape([[-13, 22, true], [-4 - rnd(i) * 8, -10, true], [6, -34, true], [15, 4, true], [4, 26, true]], i % 4 === 1 ? C.t('sage', 0.1) : 'ink', { ink: 3, line: i % 4 === 1 ? 'ink' : 'sage' }); }); } return; }
  if (who === 'juno') { for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.25, r = 186 + (i % 2) * 56 + (tk === i % 2 ? 10 : 0), [x, y] = spot(a, r); P.at(x, y, 1 + (i % 3) * 0.14, a + 1.57 + S(t * 1.7 + i) * 0.16 * (P.still ? 0 : 1), () => { if (i % 3 === 1) { P.oval(0, 0, 22, 22, 'gold', { ink: 3.4 }); P.oval(0, 0, 16.5, 16.5, C.t('gold', 0.6), { ink: 0 }); for (let j = 0; j < 6; j++) P.stroke([0, 0, Math.cos(j * TAU / 6) * 15, S(j * TAU / 6) * 15], 2.4, 'gold', { flat: true }); } else { P.shape([[0, 34], [-12, 14], [-10, -14], [0, -34, true], [11, -12], [11, 16]], 'white', { ink: 3, shade: [3, 2] }); P.stroke([0, 42, 0, -20], 2.2); P.stroke([1, 8, 10, 0], 1.8); P.stroke([0, -4, -9, -10], 1.8); } }); } return; }
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.29, r = 176 + (i % 2) * 26 + (tk === i % 2 ? 9 : 0), R = r + 74 + (i % 2) * 34; P.shape([spot(a - 0.07, r).concat(true), spot(a, R).concat(true), spot(a + 0.07, r).concat(true)], i % 2 ? 'red' : 'gold', { ink: 3 }); if (i % 2 === 0) { const [x, y] = spot(a, R + 34); P.at(x, y, 1, a + t * (P.still ? 0 : 0.3), () => P.shape(poly(-9, -9, 9, -9, 9, 9, -9, 9), ['teal', 'cream', 'pink'][i / 2 % 3], { ink: 2.6 })); } }
}
function crowd(P, t, v, o) {
  const C = P.C, k = v.k === undefined ? 0.4 : v.k, J = o.lost === 'juno', down = ease(seg(k, 0.62, 1)) * 470, g = P.g;
  phoneFront(P, 200, 560, 1.3, 0.03, Q => { Q.fill(Q.C.t('gold', 0.72)); }); slit(P, 200, 646, 94, 20, 9, -1, 4); g.save(); g.beginPath(); g.rect(-60, -80, 520, 726); g.moveTo(292, 646); g.ellipse(200, 646, 92, 20, 0, 0, TAU); g.clip();
  CROWD.forEach(([x, y], i) => { const up = back(seg(k, 0.01 + rnd(i) * 0.06, 0.14 + rnd(i) * 0.08)), w = S(t * 2.4 + i * 1.7) * 7, Y = lerp(760, y, up) + down + S(t * 3 + i) * 5, a = (x - 200) / 420, far = i < 6; if (Y > 700) return; const c = J ? C.t('gold', far ? -0.16 : 0) : C.t('navy', far ? -0.62 : -0.5);
    P.limb([200 + (x - 200) * 0.3, 720, 200 + (x - 200) * 0.62 + w * 0.4, lerp(720, Y + 60, 0.62), x + w, Y + 44], far ? [44, 38, 32] : [52, 46, 37], c, J ? { shade: 7, ink: 3.8 } : { ink: 4, line: 'sage' }); hand(P, x + w, Y + 14, -Math.PI / 2 + a + w * 0.012, J ? C.skinJ : C.t('sage', far ? -0.42 : -0.3), 'open', far ? 1.4 : 1.72); });
  g.restore(); slit(P, 200, 646, 94, 20, 9, 1, 9);
  // You, reaching. Not knowing.
  for (const s of [-1, 1]) { const u = ease(seg(k, 0.1, 0.3)), x = 200 + s * lerp(260, 164, u) + S(t * 1.8 + s) * 6, y = lerp(800, 560, u) + S(t * 2.1 + s * 2) * 8; P.limb([200 + s * 290, 860, 200 + s * 214, 700, x, y + 34], [84, 68, 52], C.t('navy', 0.1), { shade: 10, ink: 4.4 }); hand(P, x, y, -Math.PI / 2 - s * 0.45, C.skinP, 'open', 1.95); }
}
// Your phone, held up in front of her. Then the picture, for a moment.
function snap(P, t, k, done, D) {
  const C = P.C, u = done ? 1 - ease(clamp01((D - 0.12) / 0.3)) : ease(clamp01(k / 0.4)), y = (1 - u) * 620, W = 340, x = 30, Y = 232 + y;
  if (u > 0.01) { for (const q of [[x, Y + 4, x, Y + 218, x, Y + 432], [x + W, Y + 4, x + W, Y + 218, x + W, Y + 432], [x, Y, x + W / 2, Y, x + W, Y], [x, Y + 436, x + W / 2, Y + 436, x + W, Y + 436]]) P.limb(q, [30, 30, 30], 'ink', { ink: 2, shade: 0 }); P.shape([x + 15, Y + 22, x + 22, Y + 15, x + W - 22, Y + 15, x + W - 15, Y + 22, x + W - 15, Y + 414, x + W - 22, Y + 421, x + 22, Y + 421, x + 15, Y + 414], null, { ink: 4, line: C.t('teal', 0.1) });
    for (const [a, b, i, j] of [[52, 36, 1, 1], [W - 52, 36, -1, 1], [52, 400, 1, -1], [W - 52, 400, -1, -1]]) P.stroke([x + a + i * 26, Y + b, true, x + a, Y + b, true, x + a, Y + b + j * 26, true].reduce((r, q, n, all) => (n % 3 === 0 && r.push([all[n], all[n + 1], true]), r), []), 5, 'cream', { flat: true });
    P.oval(200, Y + 388, 24, 24, 'white', { ink: 4 }); P.oval(200, Y + 388, 17 - 3 * Math.abs(S(t * 3)), 17 - 3 * Math.abs(S(t * 3)), 'red', { ink: 0 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) P.limb([200 + s * 212, Y + 250 + i * 34, 200 + s * 168, Y + 246 + i * 33], [30, 25], C.skinP, { ink: 3.4 }); }
  if (!done) return; if (D < 0.22) P.light('0,-100! 400,-100! 400,1000! 0,1000!', 0.8 * (1 - D / 0.22), 'white');
  const q = back(clamp01((D - 0.16) / 0.34)); if (q > 0) P.at(196, 690 - 172 * q, 0.5 + 0.24 * q, -0.06 + S(t * 2) * 0.012, () => { P.dark(poly(-112, -158, 134, -164, 138, 176, -108, 180), 0.35); P.shape(poly(-122, -168, 122, -171, 124, 164, -120, 167), 'white', { ink: 4.6, shade: 7 }); byLemon(P, 0.4); P.letters('ME, by L.', 0, 146, 40, 'ink', { write: clamp01((D - 0.6) / 0.5), weight: 900 }); });
}
function snapped(P, t, v, o) {
  const C = P.C, wk = v.wake || 0, [mx, my, ms, ma] = o.maker || [200, 640, 1, 0.5], a = Math.min(0.75, ma + (o.clear ? 0.14 : 0) + wk * 0.4); P.shape(poly(38, 352, 74, 350, 77, 540, 35, 542), C.t('brown', 0.1), { ink: 3.6, shade: 7 }); P.shape(poly(34, 344, 78, 342, 78, 358, 34, 360), C.t('brown', 0.3), { ink: 3.2 }); gull(P, 56, 350, 0.86, t);
  sat(P, 216, 396, 1.02, t, { mood: 'grin', tilt: 0.05, look: [0, 1.5], armsFront: br => { sleeve(P, -62, 58, -92, 104, -52, 120 + br); hand(P, -46, 120 + br, 0.2, C.skinJ, 'hold', 1.3); sleeve(P, 62, 58, 108, 44, 104, -20); hand(P, 104, -38, -1.4 + S(t * 6) * 0.22, C.skinJ, 'open', 1.5); } }); chips(P, 336, 566, 0.9);
  if (o.gone) return;
  // Whoever took it: solid paint, mixed to look like a shadow (see _shadow in cast.js), with the gaps between the boards drawn back in.
  const N = { ink: 0 }, c = mix(C.t('brown', 0.34), C.t('navy', -0.3), a); P.at(mx, my, ms, 0, () => { P.shape('-104,330 -100,140 -78,74 -38,48 38,48 78,74 100,140 104,330', c, N); P.shape('-38,56 -46,14 -36,-30 0,-46 36,-30 46,14 38,56 0,70', c, N); for (const s of [-1, 1]) P.limb([s * 82, 110, s * 104, 40, s * 44, -48], [40, 32, 24], c, N); P.shape(poly(-46, -92, 46, -92, 46, -40, -46, -40), c, N); });
  for (let y = 508, i = 0; i < 9; i++) { y += 18 + i * 7; const l = (y - my) / ms, w = l < 50 ? 0 : l < 74 ? lerp(38, 78, (l - 50) / 24) : l < 140 ? lerp(78, 100, (l - 74) / 66) : l < 326 ? 101 : 0; if (w) P.stroke([mx - w * ms, y, mx + w * ms, y], 2 + i * 0.18, 'ink', { flat: true }); }
}

export default {
  // The very end: two hands, coming up out of the phone. o.grab: 'shadow' | 'juno' | 'both'
  hands: {
    // Three endings, three blankets. (The best one's both of them, sewn together.)
    bg(P, o) { const w = o.lost === 'juno' || o.grab === 'shadow' ? 'night' : o.grab === 'both' ? 'both' : 'coat'; if (w !== 'coat') nightQuilt(P); if (w === 'coat') coatQuilt(P); else if (w === 'both') { P.clip([[200, -40, true], [440, -40, true], [440, 930, true], [200, 930, true]], () => coatQuilt(P)); P.dark(poly(196, -40, 214, -40, 214, 930, 196, 930), 0.3); P.stroke([200, -40, 201, 440, 199, 930], 4); stitches(P, [200, -30, 200, 920], { color: 'red', gap: 30, len: 17 }); } },
    live(P, t, v, o) {
      if (o.lost) return crowd(P, t, v, o); const C = P.C, k = v.k === undefined ? 1 : v.k, up = back(seg(k, 0.02, 0.16)), up2 = back(seg(k, 0.07, 0.22)), G = ease(seg(k, 0.24, 0.32)), pull = ease(seg(k, 0.36, 0.9)) * 26, w = S(t * 2.2) * 5, both = o.grab === 'both', mineS = both || o.grab === 'shadow', mineJ = both || o.grab === 'juno';
      phoneFront(P, 200, 560, 1.3, 0.03, Q => { Q.fill(Q.C.t('gold', 0.72)); for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; Q.oval(0, 0, 14 + u * 90, 20 + u * 130, null, { ink: 5 * (1 - u), line: 'gold' }); } });
      burstOut(P, t, o.grab);
      const lost = (u, yes) => yes ? 0 : ease(seg(k, 0.5, 0.95)) * 210, sy = lerp(640, 330, up) - (mineS ? pull : -lost(k, 0)) + w, jy = lerp(640, 316, up2) - (mineJ ? pull : -lost(k, 0)) - w, clip = (x, f) => { P.g.save(); P.g.beginPath(); P.g.rect(-60, -80, 520, 728); P.g.moveTo(200, 646); P.g.ellipse(158, 646, 42, 17, 0, 0, TAU); P.g.moveTo(286, 646); P.g.ellipse(242, 646, 44, 17, 0, 0, TAU); P.g.clip(); f(); P.g.restore(); };
      const rip = back(seg(k, 0, 0.06)); if (rip > 0) { slit(P, 158, 646, 43 * rip, 17, 5, -1, 2); slit(P, 242, 646, 45 * rip, 17, 5, -1, 5); }
      clip(0, () => {
        P.limb([166, 700, 150, lerp(690, 520, up), 118, sy + 40], [62, 54, 44], C.t('navy', -0.5), { ink: 5, line: 'sage' }); hand(P, 112, sy + 6, -1.75, C.t('sage', -0.3), 'open', 2.1);
        P.limb([234, 700, 252, lerp(690, 510, up2), 284, jy + 44], [66, 58, 48], 'gold', { shade: 9, ink: 4 }); hand(P, 290, jy + 6, -1.4, C.skinJ, 'open', 2.1);
      }); if (rip > 0) { slit(P, 158, 646, 43 * rip, 17, 5, 1, 7); slit(P, 242, 646, 45 * rip, 17, 5, 1, 11); }
      if (G > 0) { const arm = (x, y, sx) => { const X = lerp(sx < 0 ? -90 : 490, x, G), Y = lerp(760, y, G); P.limb([sx < 0 ? -70 : 470, 860, sx < 0 ? 4 : 396, lerp(860, 560, G), X - sx * -26, Y + 42], [84, 70, 54], C.t('navy', 0.1), { shade: 10, ink: 4.4 }); hand(P, X, Y, sx < 0 ? -0.75 : -2.4, C.skinP, 'hold', 2.2); }; if (mineS) arm(112, sy + 58, -1); if (mineJ) arm(292, jy + 58, 1); if (!both) { const x = mineS ? 146 : 256, y = (mineS ? sy : jy) + 84; const sx = mineS ? -1 : 1; P.limb([sx > 0 ? 470 : -70, 900, sx > 0 ? 404 : -4, lerp(900, 690, G), lerp(sx > 0 ? 470 : -70, x + sx * 26, G), lerp(800, y + 30, G)], [84, 68, 54], C.t('navy', 0.1), { shade: 10, ink: 4.4 }); hand(P, lerp(sx > 0 ? 470 : -70, x, G), lerp(800, y, G), sx > 0 ? -2.5 : -0.65, C.skinP, 'hold', 2.2); } }
    },
    fg() {},
  },
  // Before all this. v.step says which bit we're up to.
  pier: {
    bg(P, o) { if (o.photo) boards(P, {}); else toy.backdrop(P); },
    live(P, t, v, o, St) {
      if (o.photo) return snapped(P, t, v, o); const C = P.C, st = v.step || 'chip', k = v.k || 0, D = v.done ? v.doneT || 0 : 0, gone = st === 'phone', last = gone ? 1 : st === 'bye' ? 0.6 : 0; toy.behind(P, t, v, St); if (last) P.flat('-40,506! 440,506! 440,960! -40,960!', C.t('red', 0.1), 0.16 * last);
      // the gull
      const shoo = st === 'gull' && v.done ? ease(D / 0.9) : 0, here = st === 'chip' || st === 'snap' || st === 'gull'; if (here) { const hop = st === 'gull' ? Math.abs(S((v.hit || 0) * 6)) * 26 : 0; P.at(56 - shoo * 130, 350 - hop - shoo * 250, 1, shoo * -0.4, () => { toy.stick(P); gull(P, 0, 0, 0.86, st === 'gull' ? 1 + S(t * 5) * 0.4 : t, { fly: shoo > 0 || hop > 8 ? t : 0 }); }); }
      card(P, poly(38, 352, 74, 350, 77, 560, 35, 562), C.t('brown', 0.1), { t: 5, lift: 9, ink: 3.6, shade: 7 }); card(P, poly(32, 342, 80, 340, 80, 358, 32, 360), C.t('brown', 0.3), { t: 4, lift: 6, ink: 3.2 }); toy.valance(P, t, v);
      if (!gone) {
        const out0 = st === 'bye' && v.done ? ease(clamp01((D - 0.1) / 1.2)) : 0, X = 206 - out0 * 420, scared = st === 'gull' && !v.done, talk = v.say ? Math.abs(S(t * 11)) : 0, mood = scared ? 'o' : st === 'snap' ? 'grin' : st === 'bye' ? 'smile' : talk > 0.5 ? 'grin' : 'smile', jit = scared ? S(t * 38) * 2 : 0, bye = st === 'bye';
        const armsFront = br => {
          const Z = 1.22, rel = (x, y) => [(x - 206) / Z, (y - 468) / Z]; let R = rel(286, 560), L = rel(130, 580), kindR = 'hold', kindL = 'hold', aR = -0.6, aL = Math.PI + 0.6;
          if (st === 'chip' && !(v.done && D > 0.2)) { R = rel(268, 520); aR = -1.4; } if (scared) { R = rel(286, 400); L = rel(128, 402); aR = -2.2; aL = -0.9; kindR = kindL = 'open'; }
          if (st === 'snap' && !(v.done && D > 1.1)) { R = rel(326, 350 + S(t * 6) * 4); aR = -1.4 + S(t * 6) * 0.2; kindR = 'open'; } if (st === 'string') { R = rel(292, 540); aR = -2.4; } if (st === 'sticker' && !v.stuck) { R = rel(268, 520); aR = -1.2; }
          if (st === 'shake') { const low = v.clap >= 1; R = v.done ? rel(300, 420) : low ? rel(286, 584) : rel(322, 352); aR = v.done ? -1.2 : low ? 0.2 : -1.35; kindR = 'open'; }
          if (bye) { R = rel(322, 344 + S(t * 9) * 4); L = rel(92, 344 - S(t * 9) * 4); aR = -1.4 + S(t * 9) * 0.3; aL = -1.75 + S(t * 9 + 1) * 0.3; kindR = kindL = 'open'; }
          const up = p => p[1] < 20; sleeve(P, -62, 58, up(L) ? -104 : -92, up(L) ? 44 : 104, L[0], L[1] + (up(L) ? 18 : 0)); P.at(L[0], L[1], [bye || scared ? 1 : -1, 1], 0, () => hand(P, 0, 0, bye || scared ? aL : 0.3, C.skinJ, kindL, 1.3));
          sleeve(P, 62, 58, up(R) ? 104 : 96, up(R) ? 44 : 100, R[0], R[1] + (up(R) ? 18 : 2)); if (st === 'chip' && !(v.done && D > 0.2)) chip(P, R[0] - 8, R[1] - 34, 0.12); if (st === 'sticker' && !v.stuck && !v.at) lemon(P, R[0] - 4, R[1] - 30, 0.66, S(t * 2) * 0.06);
          hand(P, R[0], R[1], aR, C.skinJ, kindR, kindR === 'open' ? 1.5 : 1.3);
        };
        sat(P, X + jit, 468 - Math.abs(S(out0 * 14)) * 12, 1.22, t, { mood, eyes: scared ? 1 : undefined, tilt: scared ? 0.1 : st === 'chip' && v.done ? S(t * 14) * 0.05 : 0.03, look: scared ? [-4, 0] : [0.8, 1.4], armsFront });
        if (!bye && st !== 'shake') chips(P, 346, 650, 1.05);
      }
      if (st === 'snap') snap(P, t, k, v.done, D);
      // your things
      if (st === 'string') { const u = ease(k / 0.5); P.at(0, (1 - u) * 260, 1, 0, () => { P.shape('-20,900! -20,720 60,640 140,610 200,626 262,610 340,640 420,720 420,900!', C.t('navy', 0.06), { shade: 12, ink: 4.6 }); P.stroke('140,612 200,662 262,612', 4); P.dot(150, 640, 6, 'gold'); P.dot(250, 640, 6, 'gold'); P.stroke([150, 640, 146, 672, 149, 700], 6.4, 'cream', { flat: true }); P.dot(149, 702, 5, 'red'); P.stroke([250, 640, 282, 600, 292, 546], 6.4, 'cream', { flat: true }); P.stroke([292, 546, 330, 580 + S(t * 2) * 6, 336, 650, 328, 690], 6.4, 'cream', { flat: true }); P.dot(328, 692, 5.4, 'red'); }); }
      if (st === 'sticker' || st === 'shake' && !v.clap) { const u = st === 'sticker' ? ease(k / 0.4) : 1 - ease((k - 0.1) / 0.4); P.at(0, (1 - u) * 300, 1, 0, () => { mine(P, t); phoneBack(P, 132, 640, 0.86, -0.1, { lemon: !!v.stuck || st === 'shake' }); for (let i = 0; i < 4; i++) P.limb([88 - i * 2, 680 + i * 21, 62 + i, 676 + i * 21], [19, 17], C.skinP, { ink: 3 }); }); if (v.at) lemon(P, v.at[0], v.at[1], 0.86, S(t * 7) * 0.05); else if (st === 'sticker' && v.stuck && D < 0.5) { const q = 1 + 0.4 * (1 - D * 2); P.at(140, 662, q, -0.2, () => lemon(P, 0, 0, 0.74)); } }
      if (st === 'shake') { const q = v.hit || 0; if (q > 0 || !v.done && v.clap === undefined) { } const low = (v.clap || 0) >= (q > 0 ? 2 : 1), at = low ? [292, 588] : [326, 342]; if (q > 0.1) { const e = 1 - q; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 46 + e * 40; P.stroke([at[0] + Math.cos(a) * r, at[1] + S(a) * r, at[0] + Math.cos(a) * (r + 20), at[1] + S(a) * (r + 20)], 5, 'gold', { flat: true }); } const y0 = lerp(at[1], 760, e * e); P.limb([420, 960, 390, y0 + 130, at[0] + 30, y0 + 44], [74, 62, 52], C.t('navy', 0.06), { shade: 9, ink: 4 }); hand(P, at[0] + 12, y0 + 20, -1.9, C.skinP, 'open', 1.8); } else if (v.done) { const u = clamp01(D / 0.3); P.limb([420, 960, 380, 800, 300, 620 - u * 90], [74, 62, 52], C.t('navy', 0.06), { shade: 9, ink: 4 }); hand(P, 294, 594 - u * 90, -1.7, C.skinP, 'open', 1.8); } }
      if (gone) { const inn = ease(k / 0.8), took = v.done ? ease(D / 0.5) : 0, bz = v.done ? 0 : (t % 1.4 < 0.5 ? S(t * 90) * 2.4 : 0); P.at((1 - inn) * 460, 0, 1, 0, () => { bench(P, 206, 600, 1.12); if (!v.done) { P.at(214 + bz, 600, [1, 0.62], 0.16, () => phoneFront(P, 0, 0, 0.46, 1.36, Q => { Q.letters('more.', 0, 6, 46, 'red', { weight: 900 }); })); if (bz) for (const s of [-1, 1]) for (const i of [0, 1]) P.stroke([214 + s * (86 + i * 16), 580 - i * 5, 214 + s * (94 + i * 18), 600, 214 + s * (86 + i * 16), 620 + i * 5], 4, 'cream', { flat: true }); } });
        if (took > 0) { P.wash('ink', 0.5 * took); phoneFront(P, 200, lerp(700, 400, took), lerp(0.4, 1.7, took), (1 - took) * 1.2, Q => { Q.fill(Q.C.t('gold', 0.62)); mo(Q, 0, 62, 0.62, { t, armL: 1, armR: 1 }); Q.letters('more.', 0, -66, 50, 'red', { weight: 900 }); }); } }
    },
    fg() {},
    // (only the photo has one) It's a photo. Somebody was standing there to take it.
    reveal(P, t, k, v, o, St) {
      // It's a photo. It flips over in the air, lands, and gets stuck down in an album. Somebody was standing there to take it.
      const C = P.C, q = held(P, k, 4, 12), z = ease(seg(q, 0.03, 0.4)), a = lerp(0, -0.05, z), sh = Math.min(1, (P.top || 0) / 38), sc = lerp(1, 0.63 - 0.07 * sh, z), g = P.g, turn = P.still ? 1 : Math.cos(seg(q, 0.06, 0.36) * Math.PI * 2), lift = P.still ? 0 : S(seg(q, 0.04, 0.4) * Math.PI);
      P.fill(C.t('navy', -0.12)); for (let i = 0; i < 70; i++) P.dot(rnd(i) * 400, rnd(i * 3) * 888, 1 + rnd(i * 7), C.t('navy', 0.16)); stitches(P, [18, -20, 18, 910], { color: 'gold', gap: 24, len: 8 }); stitches(P, [382, -20, 382, 910], { color: 'gold', gap: 24, len: 8 });
      g.save(); g.translate(200, lerp(444, 442 - 22 * sh, z) - lift * 40); g.rotate(a + lift * 0.12); g.scale(sc * (Math.abs(turn) < 0.04 ? 0.04 : Math.abs(turn)), sc); g.translate(-200, -lerp(444, 400, z)); const F = poly(-34, 46, 434, 44, 436, 838, -32, 842); under(P, F, 14 + lift * 60, 0.4); P.shape(F, 'white', { ink: 5, shade: 8 });
      if (turn < 0) { P.flat(poly(-34, 46, 434, 44, 436, 838, -32, 842), C.t('cream', -0.06)); for (const [x, y, s] of [[40, 120, 1], [360, 760, -1]]) P.at(x, y, 1, s * 0.6, () => P.flat(poly(-60, -18, 60, -18, 60, 18, -60, 18), C.t('gold', 0.3), 0.6)); P.pen(P.line(F, true), 5); }
      else { P.clip(poly(-8, 74, 408, 72, 409, 730, -8, 732), () => { St.pic(P, 'bg'); snapped(P, 1, {}, Object.assign({}, o, { maker: [200, 640, 1, 0.62] })); }); P.shape(poly(-8, 74, 408, 72, 409, 730, -8, 732), null, { ink: 4 }); P.letters('ME, by L.', 200, 800, 56, 'ink', { tilt: -0.02 }); }
      const c = seg(k, 0.52, 0.68); if (c > 0) { const pts = []; for (let i = 0; i <= 16 * c; i++) { const w = i / 16 * TAU * 1.04 - 1; pts.push(200 + Math.cos(w) * 128, 650 + S(w) * 78); } if (pts.length > 4) P.stroke(pts, 11, 'red', { flat: true }); }
      // four little corners, one, two, three, four
      [[-34, 46, 1, 1], [434, 44, -1, 1], [436, 838, -1, -1], [-32, 842, 1, -1]].forEach(([x, y, sx, sy], i) => { const u = seg(q, 0.4 + i * 0.035, 0.46 + i * 0.035); if (u > 0) P.at(x - sx * (12 + (1 - u) * 60), y - sy * (12 + (1 - u) * 60), [sx, sy], 0, () => card(P, [[0, 0, true], [86, 0, true], [0, 86, true]], 'red', { t: 0, lift: 5, ink: 5 })); }); g.restore();
      const w = seg(k, 0.68, 0.9); if (w > 0) P.letters(v.word || 'I TOOK\nTHIS!', 200, 172, 104, 'cream', { by: 'me', write: w, edge: 15, weight: 900, lead: 0.88 });
    },
  },
  // Real Juno would be under the table by now.
  'juno-gull': {
    bg(P, o) { boards(P, { lx: 48 }); },
    live(P, t, v, o) {
      const C = P.C; sat(P, 176, 440, 1.3, t, { mood: 'grin', look: [3, 0.5], tilt: 0.06, armsFront: br => { sleeve(P, -62, 60, -88, 112, -30, 122 + br); hand(P, -22, 122 + br, -0.1, C.skinJ, 'hold', 1.3); P.at(70, 116 + br, 1, S(t * 1.5) * 0.03, () => { gull(P, 0, 10, 1.05, t * 0.8); }); sleeve(P, 62, 60, 118, 88, 82, 118 + br); hand(P, 76, 118 + br, Math.PI - 0.2, C.skinJ, 'hold', 1.3); } });
      const u = (t * 0.5) % 1; P.letters('♥', 330 - u * 10, 300 - u * 70, 38 + u * 12, 'red', { alpha: S(u * Math.PI), edge: 6 });
    },
    fg() {},
  },
  // The lost property board. The last thing anybody hopes for.
  'lost-board': {
    bg(P, o) {
      const C = P.C; boards(P, { grey: 1, lx: 30 }); P.dark(poly(52, 190, 372, 184, 378, 640, 60, 646), 0.32); for (const x of [84, 316]) P.shape(poly(x - 9, 600, x + 9, 600, x + 11, 760, x - 11, 760), 'brown', { ink: 3.6, shade: 5 });
      P.shape(poly(36, 168, 364, 160, 366, 626, 34, 632), 'wood', { ink: 4.6, shade: 7 }); P.shape(poly(54, 226, 348, 222, 350, 608, 52, 612), C.t('gold', -0.04), { ink: 3.4 }); P.brush(poly(54, 226, 348, 222, 350, 608, 52, 612), C.t('brown', 0.3), { n: 40, len: 12, w: 4, alpha: 0.5, seed: 8, box: [54, 224, 296, 386] }); P.letters('LOST PROPERTY', 200, 210, 40, 'cream', { weight: 900 });
      const note = (x, y, w, h, a, bg) => P.at(x, y, 1, a, () => { P.dark(poly(-w / 2 + 5, -h / 2 + 6, w / 2 + 6, -h / 2 + 6, w / 2 + 6, h / 2 + 7, -w / 2 + 5, h / 2 + 7), 0.3); P.shape(poly(-w / 2, -h / 2, w / 2, -h / 2 - 1, w / 2 - 1, h / 2, -w / 2 + 1, h / 2 + 1), bg, { ink: 3, shade: [0, 4], dark: 0.18 }); P.oval(0, -h / 2 + 8, 5.4, 5.4, 'red', { ink: 2 }); });
      note(122, 296, 112, 106, -0.05, 'white'); P.at(122, 300, 0.8, -0.05, () => { P.shape('-34,28 -30,-6 -6,-14 24,-6 32,28 0,36', 'red', { ink: 3, shade: 5 }); P.limb('30,-2 50,-14 54,-26', [9, 7], 'red', { ink: 2.6 }); P.stroke('-34,4 -52,2 -50,22 -32,20', 5); P.oval(0, -16, 16, 5, 'red', { ink: 2.6 }); P.dot(0, -24, 4.6, 'gold'); }); P.letters('TEAPOT', 122, 344, 17, 'ink', { tilt: -0.05 });
      note(282, 290, 106, 92, 0.06, 'pink'); P.letters('ONE\nWELLY', 282, 286, 27, 'ink', { tilt: 0.06, weight: 900 }); P.letters('(left)', 282, 326, 16, 'ink', { tilt: 0.06 });
      note(200, 470, 246, 190, 0.01, 'cream'); P.letters('LOST: 1 PHONE', 200, 419, 36, 'red', { weight: 900 }); P.letters('It belongs to', 200, 447, 22, 'ink'); P.shape('98,468 122,460 150,470 186,458 214,468 250,460 282,466 304,474 298,494 280,504 246,498 212,508 176,500 144,508 116,500 94,496', C.t('gold', -0.14), { ink: 3 }); P.stroke([106, 466, 100, 458, 116, 456], 2.6); P.stroke([262, 504, 274, 512, 288, 504], 2.6); P.letters('If found: DON’T SCROLL', 200, 535, 25, C.t('teal', -0.2), { weight: 900 }); P.letters('Just bring it back!', 200, 556, 19, 'ink');
    },
    live(P, t) { const C = P.C; P.at(352, 160, 1, 0, () => gull(P, 0, 0, 0.62, t)); P.at(330, 566, 1, S(t * 2.2) * 0.06, () => P.shape('0,0 26,6 30,34 6,40 -4,20', 'sage', { ink: 2.6 })); },
    fg() {},
    // The name fills itself in as far as it dares.
    reveal(P, t, k, v, o, St) {
      // Two notices drop off. The third one unfolds, twice, till it's bigger than the board.
      const C = P.C, q = held(P, k, 4, 12), g = P.g; St.whole(P, t, {}); const all = St.keep('all', Q => St.pic(Q, 'bg'));
      [[62, 238, 122, 118, 1, 0.02], [224, 238, 118, 104, -1, 0.1]].forEach(([x, y, w, h, s, at]) => { const u = seg(q, at, at + 0.3); if (u <= 0) return; P.flat(poly(x + 2, y, x + w - 4, y - 1, x + w - 3, y + h - 4, x + 2, y + h - 5), C.t('gold', 0.18)); P.dot(x + w / 2, y + 12, 2.6, C.t('brown', -0.2)); if (u < 1) P.at(x + w / 2 + s * S(u * 9) * 24, y + h / 2 + u * u * 700, 1, s * S(u * 7) * 0.6, () => P.at(-x - w / 2, -y - h / 2, 1, 0, () => piece(P, St, all, x, y, w, h))); });
      const T = [76, 373, 250, 195], z = 1.5, up = back(seg(q, 0.2, 0.34)); if (up > 0) { P.wash('ink', 0.35 * Math.min(1, up)); const f1 = back(seg(q, 0.34, 0.46)), f2 = back(seg(q, 0.44, 0.56)), h3 = T[3] / 3, pan = (i, sy, from) => { P.at(0, from * h3, [1, Math.max(0.02, sy)], 0, () => P.at(-T[0] - T[2] / 2, -T[1] - h3 * (i === 0 ? 1 : i === 1 ? 1 : 2) - (i === 0 ? 0 : 0), 1, 0, () => { piece(P, St, all, T[0], T[1] + i * h3, T[2], h3 + 0.5); if (sy < 1) P.flat(poly(T[0], T[1] + i * h3, T[0] + T[2], T[1] + i * h3, T[0] + T[2], T[1] + i * h3 + h3, T[0], T[1] + i * h3 + h3), '#17111c', 0.4 * (1 - sy)); })); };
        P.at(200, 452 + (1 - up) * 60, z * (0.7 + 0.3 * up), 0.012, () => { const y0 = -h3 / 2 - (f1 > 0 ? h3 * f1 : 0), y1 = h3 / 2 + h3 * f2, w = T[2] / 2; P.at(0, -h3 / 2, 1, 0, () => { under(P, poly(-w, y0 + h3 / 2, w, y0 + h3 / 2, w, y1 + h3 / 2, -w, y1 + h3 / 2), 12); pan(1, 1, 0); pan(0, f1, 0); pan(2, f2, 1); for (const [y, on] of [[0, f1], [h3, f2]]) if (on > 0.9) crease(P, -w, y, w, y, 0.55); P.pen(P.line(poly(-w, y0 + h3 / 2, w, y0 + h3 / 2, w, y1 + h3 / 2, -w, y1 + h3 / 2), true), 2.6);
          const c = seg(k, 0.52, 0.68); if (c > 0) P.at(0, h3 / 2 + 19, 1, 0.01, () => P.stroke([-116, -6, -70, -30, 50, -32, 118, -8, 74, 11, -50, 15, -118, 0, -98, -18].slice(0, 2 * Math.max(2, Math.ceil(c * 8))), 6, 'red', { flat: true })); }); }); }
      // …and there's the paw that tore it off, still holding the bit with the name on.
      const m = 1 - back(seg(k, 0.56, 0.7)); if (m < 1) P.at(0, 38, 1, 0, () => { P.at(330 + m * 190, 356, 1, -0.16 + S(t * 2.4) * 0.05, () => { P.dark(poly(-34, -8, 38, -12, 40, 18, -30, 20), 0.3); P.shape('-42,-10 -26,-17 -8,-9 10,-17 30,-10 46,-13 42,14 20,9 4,17 -16,10 -36,15', 'cream', { ink: 3, shade: 4 }); P.stroke([-28, 2, -18, -5, -9, 5, 0, -4, 10, 3], 3, 'ink', { flat: true }); }); furry(P, [450 + m * 190, 300, 408 + m * 190, 322, 378 + m * 190, 346], [36, 32, 26], C.t('gold', 0.2), { ink: 3.4, shade: 5, tufts: 5 }); P.at(372 + m * 190, 350, 1, 0, () => { P.oval(0, 0, 21, 19, C.t('gold', 0.24), { ink: 3.4, shade: 4 }); for (const j of [-1, 0, 1]) P.dot(-13, j * 9, 4, C.t('red', 0.25)); }); });
      tag(P, 200, 650, -0.03, 'WHOSE IS IT?', seg(k, 0.74, 0.86), { size: 50, color: 'gold' });
    },
  },
  // Ten seconds of an empty bench. Except it isn't, at one point.
  'pier-bench': {
    bg(P, o) { boards(P, { grey: 1 }); P.wash('gold', 0.05); bench(P, 200, 590, 1.16); },
    live(P, t, v, o) {
      const C = P.C, u = v.u === undefined ? (t / 6.5) % 1 : v.u; if (u > 0.1 && u < 0.32) { const q = seg(u, 0.1, 0.16) - seg(u, 0.27, 0.32); P.at(330, 508 - (1 - q) * 190, 1, 0, () => gull(P, 0, 0, 0.62, t, { fly: q < 0.95 ? t : 0 })); }
      for (let i = 0; i < 3; i++) { const q = (u * 1.4 + i / 3) % 1, y = 300 + i * 40 + S(q * 9) * 14; P.at(430 - q * 470, y, 0.7, q * 12, () => P.shape('-12,0 0,-8 14,0 0,8', i % 2 ? 'gold' : 'red', { ink: 2.2 })); }
      // Walks in from the left, puts it down, walks off.
      const a = seg(u, 0.4, 0.51), b = seg(u, 0.64, 0.76), on = u > 0.4 && u < 0.76, dn = u >= 0.56 && u < 0.97;
      if (dn) lying(P);
      if (on) { const X = u < 0.6 ? lerp(-90, 128, ease(a)) : lerp(128, 480, ease(b)), step = Math.abs(S(X * 0.09)) * 7, reach = seg(u, 0.5, 0.55) - seg(u, 0.59, 0.64); shadow(P, X, 716 - step, 1.12, { t, solid: 0.8, wake: 0.5 + 0.5 * reach, lean: reach * 0.16, lend: reach > 0 ? 1 : 0, color: '#1b1a2c' }); if (reach > 0) { P.g.save(); P.g.globalAlpha *= 0.86; P.limb([X + 40, 486, X + 84, 540, lerp(X + 60, 226, reach), lerp(600, 572, reach)], [27, 20, 14], '#1b1a2c', { ink: 2, line: C.t('sage', -0.3) }); P.g.restore(); if (!dn) P.at(0, -10, 1, 0, () => lying(P)); } }
    },
    fg() {},
    reveal(P, t, k, v, o, St) {
      // A pull-tab picture. Somebody pulls the tab, and it slides along to you with a present.
      const C = P.C, q = held(P, k, 4, 12), z = ease(seg(q, 0.04, 0.42)), g = P.g, pose = (n, w) => St.keep('tab' + n, Q => cutout(Q, 40, 200, 340, 680, () => shadow(Q, 200, 850, 1.66, { t: 0, still: true, wake: 1, solid: 1, wave: w, color: '#17151f' }), { rim: 7, torn: true, lift: 8, seed: 3 })), wv = seg(q, 0.5, 0.6), pic = wv <= 0 ? pose(0, 0) : wv < 1 ? pose(1, 0.6) : Math.floor(t * 4) % 2 ? pose(2, 1) : pose(1, 0.6);
      const zz = P.still ? 1 : Math.floor(z * 5) / 5; g.save(); g.translate(200, 444); g.scale(1 + zz * 0.3, 1 + zz * 0.3); g.translate(-200 + zz * 2, -lerp(444, 520 - (P.top || 0), zz)); St.pic(P, 'bg'); const sx = lerp(150, 116, seg(q, 0.1, 0.42)) + S(seg(q, 0.04, 0.12) * Math.PI) * 26, jog = z > 0 && z < 1 ? (Math.floor(q * 48) % 2 ? 0.035 : -0.03) : 0;
      P.shape([[40, 716, false], [52, 710], [296, 708], [306, 714], [296, 721], [52, 723]], '#17111c', { ink: 2.6, line: C.t('cream', 0.1) }); lying(P); P.at(sx, 718, 1.12 / 1.66, jog, () => P.at(-200, -850, 1, 0, () => St.put(P, pic))); g.restore();
      // the tab
      const px = lerp(0, -92, seg(q, 0.06, 0.42)) + (P.still ? 0 : S(seg(q, 0.42, 0.5) * 9) * 3), ty = Math.min((P.low || H) - 190, 664); P.at(px, ty, 1, 0, () => { card(P, poly(384, -13, 520, -14, 520, 14, 384, 13), 'cream', { t: 3, lift: 6, ink: 3.4 }); for (let i = 0; i < 7; i++) P.stroke([398 + i * 17, -9, 398 + i * 17, 9], 2.2, 'red', { flat: true }); card(P, [[290, -25, false], [388, -26, false], [390, 26, false], [290, 25, false], [276, 0, false]], 'red', { t: 4, lift: 7, ink: 3.6 }); P.shape('284,0! 302,-15! 302,-6! 318,-6! 318,6! 302,6! 302,15!', 'cream', { ink: 0 }); P.letters('PULL', 352, 9, 27, 'cream', { weight: 900 }); });
      P.letters('FOR YOU', 214, 190, 104, 'cream', { by: 'shadow', write: seg(k, 0.6, 0.82), edge: 14, weight: 900 }); const a = seg(q, 0.82, 0.94); if (a > 0) P.at(322, lerp(120, 392, back(a)) + (a >= 1 && !P.still ? S(t * 5) * 6 : 0), 1, 0.34, () => card(P, '-15,-86! 15,-86! 15,-6! 36,-8! 0,40! -36,-8! -15,-6!', 'red', { t: 4, lift: 8, ink: 4 }));
    },
  },
  // Somebody else's phone, close up. It won't stop.
  calls: {
    bg(P, o) {
      const C = P.C; P.fill(C.t('teal', -0.36)); for (let i = 0; i < 9; i++) P.stroke([-20, 60 + i * 110, 420, 40 + i * 110], 30, C.t('teal', -0.28), { flat: true }); P.shape('-30,250 30,180 110,150 60,300 40,560 60,760 -30,820', 'brown', { ink: 4, shade: 9 }); P.dark(poly(84, 160, 346, 154, 350, 744, 90, 750), 0.5);
      P.shape('68,176 84,150 316,146 334,172 336,716 318,742 86,746 68,720', 'ink', { ink: 5 }); P.shape(poly(82, 164, 320, 160, 322, 730, 82, 732), C.t('navy', 0.16), { ink: 2.4 }); P.light(poly(82, 164, 160, 163, 100, 730, 82, 732), 0.08, 'white'); P.letters(o.time || '4:10', 200, 238, 66, 'cream', { weight: 900 }); P.letters('SOMEBODY’S PHONE', 200, 262, 18, C.t('cream', -0.2));
      const row = (y, bg, a, b, icon, hot) => { P.shape(poly(94, y - 36, 306, y - 38, 307, y + 34, 93, y + 36), bg, { ink: 3, shade: [0, 4], dark: 0.2 }); icon(y); P.letters(a, 150, y - 2, 27, hot ? 'red' : 'ink', { align: 'left', weight: 900 }); P.letters(b, 150, y + 22, 18, 'ink', { align: 'left' }); if (hot) P.letters('5 days ago', 300, y - 4, 17, 'ink', { align: 'right' }); };
      const R = [['JUNO', '17 missed calls', y => P.at(122, y, 0.2, 0, () => { P.oval(0, 0, 98, 98, 'gold', { ink: 12 }); juno(P, 0, 66, 1.05, { eyes: 1, body: false }); }), 1], ['WEATHER', 'it’s outside. look up', y => { P.oval(122, y - 2, 13, 13, 'gold', { ink: 2.6 }); }], ['SHOPPING', 'eggs. more eggs', y => P.shape([122, y - 18, 135, y + 2, 122, y + 14, 109, y + 2], 'white', { ink: 2.6 })], ['BATTERY', 'hungry again', y => { P.shape(poly(108, y - 10, 134, y - 10, 134, y + 10, 108, y + 10), 'red', { ink: 2.6 }); P.shape(poly(134, y - 5, 139, y - 5, 139, y + 5, 134, y + 5), 'red', { ink: 2 }); }]];
      const ord = o.row === 2 ? [2, 1, 0, 3] : [0, 1, 2, 3]; ord.forEach((n, i) => row([316, 415, 500, 580][i], n ? C.t('cream', -0.08) : 'cream', R[n][0], R[n][1], R[n][2], R[n][3])); P.letters('slide to keep scrolling', 200, 690, 20, C.t('cream', -0.25));
    },
    live(P, t, v, o) { const b = t % 2.2 < 0.7 ? 1 : 0; if (b) for (const s of [-1, 1]) for (const i of [0, 1, 2]) { const x = 200 + s * (150 + i * 15); P.stroke([x, 372 - i * 16, x + s * 12, 430, x, 488 + i * 16], 5, C2(P, i), { flat: true }); } },
    fg() {},
    reveal(P, t, k, v, o, St) {
      // Seventeen notes get slapped on, one on top of another. The last one opens up like a card.
      const C = P.C, m = 17 * ease(seg(k, 0.06, 0.62)), n = Math.floor(m), jig = k < 0.64 && !P.still ? S(t * 60) * 3 : 0; P.at(jig, 0, 1, 0, () => St.whole(P, t, {})); P.wash('ink', 0.45 * seg(k, 0, 0.2));
      for (let i = 0; i < Math.min(17, n + 1); i++) { const x = 70 + (i % 3) * 130 + rnd(i) * 26 - 13, y = 150 + Math.floor(i / 3) * 92 + rnd(i * 3) * 18, a = (rnd(i * 7) - 0.5) * 0.36, u = i === n ? m % 1 : 1; if (u <= 0.02) continue; const f = u >= 1 || P.still ? 0 : 1 - Math.ceil(u * 3) / 3; P.at(x, y - f * 18, 0.62 * (1 + f * 0.8), a + f * 0.3, () => { card(P, '-98,-46 -88,-56 88,-58 98,-46 98,40 88,50 -30,50 -52,74 -58,50 -88,50 -98,40', ['cream', 'cream', 'gold', C.t('pink', 0.3)][i % 4], { ink: 5, t: 4, lift: 8 + f * 50 }); P.letters('JUNO', 0, -8, 44, 'red', { weight: 900 }); P.letters(['Where are you?', 'Pick up!', 'Hello?', 'It’s me!', 'You OK?', 'Call me.'][i % 6], 0, 28, 28, 'ink'); }); }
      const b = seg(held(P, k, 4, 12), 0.64, 0.8); if (b > 0) P.at(200, 420, 1.25 * (0.8 + 0.2 * back(Math.min(1, b * 3))), -0.05, () => { const R = '0,-99 124,-100 140,-84 140,74 124,88 0,88', a = clamp01((b - 0.3) / 0.7) * Math.PI, c = Math.cos(a); P.flat('-6,-90 150,-92 156,104 -6,104', '#17111c', 0.3); card(P, R, 'white', { ink: 6, t: 5, lift: 12 }); if (c > 0) P.at(0, 0, [Math.max(0.03, c), 1], 0, () => { card(P, R, 'gold', { ink: 6, t: 5, lift: 4 }); P.letters('JUNO', 70, 14, 52, 'red', { weight: 900 }); }); else P.at(0, 0, [Math.min(-0.03, c), 1], 0, () => { P.shape('0,-99 124,-98 140,-84 140,74 124,88 64,88 60,124 20,88 0,88', 'white', { ink: 6 }); P.flat('0,-94! 26,-94! 26,84! 0,84!', '#17111c', 0.1 + 0.3 * (1 + c)); }); if (c < 0) { P.flat('0,-94! 22,-94! 22,84! 0,84!', '#17111c', 0.1); crease(P, 0, -96, 0, 86, 0.7); } if (k > 0.8) P.letters('WHERE\nARE YOU?', 0, -16, 66, 'red', { weight: 900, write: seg(k, 0.8, 0.94), lead: 0.95 }); });
    },
  },
  // Your own face, more or less, holding up a phone with something on the back.
  'mirror-back': {
    bg(P, o) {
      const C = P.C; P.fill(C.t('teal', 0.24)); for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) P.shape(poly(c * 66 - 26 + (r % 2) * 33, r * 66 - 10, c * 66 + 34 + (r % 2) * 33, r * 66 - 10, c * 66 + 34 + (r % 2) * 33, r * 66 + 50, c * 66 - 26 + (r % 2) * 33, r * 66 + 50), C.t('teal', 0.3 + rnd(r * 7 + c) * 0.12), { ink: 1.8, line: C.t('teal', 0.05) });
      P.dark('44,100 210,60 372,100 384,660 210,694 40,660', 0.3); P.shape('26,130 60,72 200,50 340,72 376,130 384,400 372,640 330,680 200,694 70,680 28,640 18,400', C.t('gold', -0.1), { ink: 5, shade: 9 }); const G = '46,140 74,94 200,74 326,94 354,140 362,400 350,628 318,658 200,670 82,658 50,628 40,400'; P.shape(G, C.t('sage', 0.4), { ink: 3.6 });
      P.clip(G, () => { P.flat(poly(0, 0, 400, 0, 400, 500, 0, 500), C.t('pink', 0.4)); P.shape(poly(262, 120, 330, 118, 332, 300, 264, 302), C.t('gold', 0.5), { ink: 3 }); P.shape(poly(270, 128, 322, 126, 323, 210, 272, 212), C.t('sage', 0.2), { ink: 2.4 }); });
    },
    live(P, t, v, o) {
      const C = P.C, G = '46,140 74,94 200,74 326,94 354,140 362,400 350,628 318,658 200,670 82,658 50,628 40,400', sk = C.skinP, bob = S(t * 1.4) * 2, x0 = (v.shake ? S(t * 47) * 4 : 0);
      P.clip(G, () => { P.shape('40,760 56,600 116,540 200,522 284,540 344,600 360,760', C.t('navy', 0.08), { shade: 13, ink: 4.4 }); // hoodie, hood up, face behind the phone
        P.shape(['100,', 300 + bob].join('') + ' ' + ['112,', 190 + bob].join('') + ' ' + ['150,', 128 + bob].join('') + ' ' + ['200,', 112 + bob].join('') + ' ' + ['250,', 128 + bob].join('') + ' ' + ['288,', 190 + bob].join('') + ' 300,300 296,470 262,556 200,570 138,556 104,470', C.t('navy', 0.08), { shade: 12, ink: 4.4 }); P.shape('128,300 134,206 164,164 200,154 236,164 266,206 272,300 262,420 200,470 138,420', C.t('navy', -0.4), { ink: 3 }); P.shape('142,300 146,222 170,184 200,176 230,184 254,222 258,300 240,400 200,430 160,400', sk, { ink: 3, shade: 8 }); P.shape('142,250 150,196 200,166 250,196 258,250 236,218 200,212 172,214', C.t('brown', -0.3), { ink: 2.6 }); });
      P.at(200 + x0, 380 + bob * 0.5, 1, 0, () => { phoneBack(P, 0, 0, 1.26, 0, { lemon: false, noShade: false }); lemon(P, 0, 0, 1.06 + 0.04 * (v.pin || 0), -0.1); });
      for (const s of [-1, 1]) { P.limb([200 + s * 190, 760, 200 + s * 164, 640, 200 + s * 118, 560], [86, 74, 58], C.t('navy', 0.08), { shade: 9, ink: 4 }); for (let i = 0; i < 4; i++) P.limb([200 + s * 118 + x0, 440 + i * 27, 200 + s * 78 + x0, 446 + i * 26], [26, 22], sk, { ink: 3.2 }); }
      const pin = v.pin || 0; if (pin > 0) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.3, r = 82 + 10 * S(t * 9 + i); if (i / 14 < pin) P.stroke([200 + Math.cos(a) * r, 380 + S(a) * r, 200 + Math.cos(a) * (r + 22), 380 + S(a) * (r + 22)], 7, 'gold', { flat: true }); } }
      for (const b of v.bits || []) { if (b.off && b.gone > 0.8) continue; const q = b.born < 1 ? back(b.born) : 1; P.at(b.at[0] + b.x + x0, b.at[1] + b.y, 2 - q, b.tilt + (b.off ? b.gone * 5 * (b.vx > 0 ? 1 : -1) : 0), () => v.draw(P, b, t)); }
      for (const h of v.hands || []) { const k = h.t < 0.18 ? out(h.t / 0.18) : 1 - ease((h.t - 0.28) / 0.4), s = h.b.side, ax = h.b.at[0] + s * 10, ay = h.b.at[1], X = lerp(200 + s * 330, ax, k); P.limb([X + s * 260, ay + 120, X + s * 110, ay + 40, X + s * 26, ay + 6], [44, 40, 34], C.t('gold', -0.04), { ink: 3.6, shade: 6 }); P.at(X, ay, [s, 1], 0, () => { P.oval(0, 0, 32, 30, C.t('gold', -0.04), { ink: 3.6, shade: 5 }); P.shape('-20,4 -8,-10 8,-8 10,8 -6,14', C.t('red', 0.25), { ink: 0 }); for (const i of [-1, 0, 1]) P.dot(-30 + Math.abs(i) * 4, i * 15, 6, C.t('red', 0.25)); }); }
    },
    fg() {},
    reveal(P, t, k, v, o, St) {
      const C = P.C, z = ease(seg(k, 0.02, 0.34)), g = P.g, s = lerp(1, 1.8, z); g.save(); g.translate(200, 420); g.scale(s, s); g.translate(-200, -lerp(420, 380, z)); St.pic(P, 'bg'); St.def.live(P, t, {}, o, St); g.restore();
      if (k > 0.3) { const q = seg(k, 0.3, 0.4); P.wash('ink', 0.12 * q); const pic = ease(seg(k, 0.32, 0.46)); P.at(lerp(-240, 104, pic), 566, 1, -0.09, () => { P.shape(poly(-92, -104, 92, -106, 94, 116, -90, 118), 'white', { ink: 4, shade: 6 }); const d = poly(-78, -90, 78, -92, 78, 66, -78, 68); P.shape(d, C.t('sage', 0.4), { ink: 3 }); P.clip(d, () => { P.flat(poly(-80, 20, 80, 18, 80, 90, -80, 90), C.t('teal', 0.1)); juno(P, 8, 34, 0.86, { eyes: 1, t: 1, mood: 'grin', armsFront: () => lemon(P, 48, 14, 0.52, 0.1) }); }); P.letters('a lemon for a Lemon', 0, 100, 21, 'ink'); }); }
      const w = seg(k, 0.5, 0.74); if (w > 0) P.letters('IT’S\nMINE.', 200, 196, 132, 'cream', { by: 'me', write: w, edge: 16, weight: 900, lead: 0.86 });
    },
  },
};
const C2 = (P, i) => P.C.t('gold', i * 0.2);
