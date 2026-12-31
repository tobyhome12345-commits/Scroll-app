// Four big ones. A page off a calendar, a table seen from the ceiling, a garden
// that pops up, and a message on a steamed-up window.
import { lerp, rnd, seg, ease, back, clamp01, poly, mix, TAU } from './ink.js';
import { hand, shadow, pell, nana, dez, soup } from './cast.js';
import { card, spring, under, shift } from './paper.js';
import { theirs } from './quirks.js';
import { cloud } from './props.js';
import { concertina, upright } from './folds.js';
import { held } from './rips.js';
const S = Math.sin, cos = Math.cos, DARK = '#15131f';
const round = (x, y, r, n = 26, wob = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = r + (i % 2 ? wob : 0); return [x + cos(a) * q, y + S(a) * q]; });

// ── PUT IT DOWN ──────────────────────────────────────────
// Looking straight down at Nana Bo's kitchen table.
const TX = 200, TY = 548, TR = 198;
function table(P) {
  const C = P.C; P.fill(C.t('cream', -0.05)); P.at(200, 440, 1, 0.17, () => { for (let r = -11; r < 11; r++) for (let c = -8; c < 8; c++) if ((r + c) & 1) P.shape(poly(c * 58, r * 58, c * 58 + 58, r * 58, c * 58 + 58, r * 58 + 58, c * 58, r * 58 + 58), C.t('teal', 0.42 + rnd(r * 3 + c) * 0.08), { ink: 0 }); });
  P.light(poly(20, 60, 250, 20, 330, 380, 90, 420), 0.3, C.t('gold', 0.6));   // (it's sunny out)
  const edge = round(TX, TY, TR, 60, 7); under(P, edge, 18, 0.5); P.shape(edge, 'cream', { ink: 4 }); const top = round(TX, TY, TR - 9, 40);
  P.clip(top, () => { for (let i = -5; i < 6; i++) { P.flat(poly(TX + i * 44 - 11, TY - 210, TX + i * 44 + 11, TY - 210, TX + i * 44 + 11, TY + 210, TX + i * 44 - 11, TY + 210), 'red', 0.55); P.flat(poly(TX - 210, TY + i * 44 - 11, TX + 210, TY + i * 44 - 11, TX + 210, TY + i * 44 + 11, TX - 210, TY + i * 44 + 11), 'red', 0.55); } }); P.pen(P.line(top, true), 2.2, C.t('red', -0.1), { flat: true });
  // the bread, on a plate
  const plate = (x, y, r) => { P.flat(shift(round(x, y, r), 5, 8), '#17111c', 0.32); P.oval(x, y, r, r, 'white', { ink: 3.6 }); P.oval(x, y, r * 0.72, r * 0.72, C.t('sage', 0.62), { ink: 1.8 }); }; plate(TX, TY + 8, 70);
  P.at(TX, TY + 6, 1, -0.32, () => { P.shape('-54,-2 -44,-24 -8,-30 30,-26 34,0! 32,26 -8,30 -44,24', C.t('gold', -0.22), { ink: 3.6, shade: 7 }); for (const x of [-30, -10, 12]) P.limb([x - 5, -16, x + 5, 0, x - 2, 15], [4, 7, 4], C.t('gold', 0.4), { ink: 1.6 }); P.shape('33,-25! 40,-22 42,0 40,24 32,26!', C.t('cream', 0.1), { ink: 2.6 }); });
  // tea
  const tx = 296, ty = 646; P.flat(shift(round(tx, ty, 38), 6, 10), '#17111c', 0.32); P.limb([tx + 26, ty - 14, tx + 58, ty - 10, tx + 56, ty + 18, tx + 26, ty + 20], [9, 9, 9, 9], C.t('teal', -0.1), { ink: 3 }); P.shape([[tx - 28, ty - 22], [tx - 62, ty - 34], [tx - 70, ty - 26, true], [tx - 60, ty - 18], [tx - 32, ty + 2]], C.t('teal', 0.05), { ink: 3 }); P.oval(tx, ty, 37, 37, 'teal', { ink: 3.8, shade: 7 }); P.oval(tx, ty, 20, 20, C.t('teal', 0.16), { ink: 2.6 }); P.oval(tx, ty, 6.5, 6.5, 'gold', { ink: 2.6 });
  for (const [x, y] of [[-18, -30], [28, -20], [-29, 14]]) P.dot(tx + x, ty + y, 3, C.t('cream', 0));
  const mug = (x, y, c, a) => { P.flat(shift(round(x, y, 20), 4, 7), '#17111c', 0.3); P.limb([x + cos(a) * 16, y + S(a) * 16, x + cos(a) * 33, y + S(a) * 33], [15, 11], c, { ink: 2.6 }); P.oval(x, y, 20, 20, c, { ink: 3.2 }); P.oval(x, y, 13, 13, C.t('brown', 0.1), { ink: 2 }); }; mug(201, 396, 'gold', 0.5);
  for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, r = 78 + rnd(i + 0.5) * 40; P.dot(TX + cos(a) * r, TY + S(a) * r * 0.8, 1.4 + rnd(i * 2) * 1.6, C.t('gold', -0.3)); }
}
// The tops of three heads. They're all facing the table.
const HEADS = [
  P => { const C = P.C, b = [[-20, -84], [16, -66], [22, 0], [16, 66], [-20, 84], [-60, 40], [-60, -40]]; P.shape(b, 'red', { ink: 3.8 }); P.clip(b, () => { for (let i = -3; i <= 3; i++) P.stroke([-64, i * 24, 26, i * 20], 5.5, C.t('red', 0.62), { flat: true }); }); for (const s of [-1, 1]) P.oval(2, s * 38, 9, 8, C.skinP, { ink: 2.4 }); P.oval(10, 0, 34, 34, C.skinP, { ink: 3 }); P.oval(46, 0, 9, 8, C.t('red', 0.42), { ink: 2.4 }); for (const s of [-1, 1]) P.limb([42, s * 3, 46, s * 24, 37, s * 44, 26, s * 48], [10, 15, 11, 6], C.t('cream', -0.32), { ink: 2.6 }); const h = round(-4, 0, 34, 16, 5); P.shape(h, 'cream', { ink: 3.6, shade: 6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3; P.stroke([-4 + cos(a) * 13, S(a) * 13, -4 + cos(a) * 29, S(a) * 29], 2); } },
  P => { const C = P.C; P.shape([[-20, -66], [14, -54], [18, 0], [14, 54], [-20, 66], [-56, 34], [-56, -34]], 'cream', { ink: 3.8, shade: 6 }); for (const s of [-1, 1]) P.limb([-54, s * 22, 0, s * 32, 20, s * 28], [11, 11, 11], 'teal', { ink: 2.6 }); for (const s of [-1, 1]) P.oval(2, s * 34, 9, 7, C.skinD, { ink: 2.4 }); P.oval(8, 0, 31, 31, C.skinD, { ink: 3 }); P.oval(41, 0, 8, 7, C.skinD, { ink: 2.4 }); P.shape([[-28, -29, true], [24, -31, true], [26, 30, true], [-29, 29, true]], C.t('navy', -0.35), { ink: 3 }); for (let i = 0; i < 11; i++) P.stroke([-20 + (i % 4) * 13, -20 + Math.floor(i / 4) * 17, -14 + (i % 4) * 13, -24 + Math.floor(i / 4) * 17], 2, C.t('navy', 0.25)); for (const s of [-1, 1]) { P.oval(27, s * 14, 12, 13, 'gold', { ink: 3 }); P.oval(29, s * 14, 7, 8, C.t('sage', 0.3), { ink: 2 }); } },
  P => { const C = P.C; P.shape([[-20, -66], [16, -52], [20, 0], [16, 52], [-20, 66], [-56, 34], [-56, -34]], 'teal', { ink: 3.8, shade: 6 }); P.oval(2, 0, 45, 47, 'red', { ink: 3.2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.stroke([2 + cos(a) * 39, S(a) * 41, 2 + cos(a + 0.12) * 45, S(a + 0.12) * 47], 2, C.t('red', -0.3)); } P.oval(12, 0, 29, 29, C.skinN, { ink: 2.6 }); P.oval(43, 0, 7, 6, C.skinN, { ink: 2.2 }); for (const s of [-1, 1]) { P.oval(37, s * 14, 10, 12, C.t('sage', 0.7), { ink: 3.6 }); } P.oval(0, 0, 35, 36, C.t('sage', 0.12), { ink: 3.2, shade: 5 }); for (const y of [-20, -7, 7, 20]) P.stroke([-26, y * 0.7, 0, y, 29, y * 0.8], 1.8, C.t('sage', -0.35)); for (const [y, Y] of [[-34, 30], [30, -34]]) { P.stroke([-22, y, 0, Y], 4.4, 'ink', { flat: true }); P.stroke([-22, y, 0, Y], 2, 'gold', { flat: true }); P.dot(-22, y, 5, 'red'); } P.oval(-11, 0, 18, 18, C.t('sage', 0.2), { ink: 3 }); P.stroke([-17, -7, -8, -9, -3, 0, -9, 7], 1.8, C.t('sage', -0.35)); },
];
// who: [head x, y, shoulder x, y, phone x, y, tilt, bread x, y, sleeve, skin]
const SEATS = [[32, 474, 52, 524, 122, 418, -0.34, 146, 536, 'red', 'skinP'], [366, 452, 344, 506, 280, 412, 0.3, 256, 532, 'cream', 'skinD'], [36, 664, 76, 648, 184, 692, 1.42, 168, 600, 'teal', 'skinN']];
// Soup's asleep on the other chair.
const curled = (P, x, y, s, t) => P.at(x, y, s, 0, () => { const C = P.C, br = P.still ? 0 : S(t * 1.6) * 1.2; P.flat(shift(round(0, 0, 58), 6, 10), '#17111c', 0.3); P.oval(0, 0, 57, 57, C.t('wood', 0.1), { ink: 3.8 }); P.oval(0, 0, 47, 47, C.t('red', -0.15), { ink: 2.2 }); const b = round(2, 2, 39 + br, 18); P.shape(b, 'cream', { ink: 3.6, shade: 6, inside: () => P.flat('6,-50 60,-40 56,20 24,10 8,-10', 'red') }); P.limb([30, 24, 4, 42, -26, 30, -32, 6], [15, 16, 15, 9], 'cream', { ink: 3 }); P.oval(-12, -14, 19, 17, 'cream', { ink: 3 }); P.shape('-28,-20 -34,-36! -18,-29', 'cream', { ink: 2.6 }); P.shape('-8,-30 2,-42! 7,-24', 'red', { ink: 2.6 }); P.stroke('-22,-12 -18,-9 -14,-12', 2.2); P.stroke('-9,-14 -5,-11 -1,-14', 2.2); });

export function putdown(P, t, k, v, o, St) {
  const C = P.C, q = held(P, k, 4, 12), fold = ease(seg(q, 0.02, 0.24)); St.put(P, St.keep('table', table)); curled(P, 378, 668, 0.78, t);
  const buzz = P.still ? 0 : k >= 1 ? Math.max(0, 1 - ((t % 3.6) / 0.6)) : 0;   // (they can buzz all they like)
  const phone = (i, z = 1) => { const [, , , , px, py, a] = SEATS[i], j = buzz && (t % 10.8) / 3.6 > i && (t % 10.8) / 3.6 < i + 1 ? buzz : 0; P.at(px + S(t * 80) * 2.4 * j, py, 0.84 * z, a, () => { P.dark([-30, -52, 36 + (z - 1) * 60, -50, 39 + (z - 1) * 60, 66 + (z - 1) * 80, -26, 68 + (z - 1) * 80], 0.36); theirs(P); if (j) for (const s of [-1, 1]) for (const r of [10, 20]) P.stroke([s * (34 + r), -20, s * (38 + r), 0, s * (34 + r), 20], 3, 'gold'); }); };
  SEATS.forEach(([hx, hy, sx, sy, px, py, a, bx, by, sleeve, skin], i) => {
    const slap = 0.285 + i * 0.115, on = seg(q, slap - 0.09, slap), off = ease(seg(q, slap + 0.045, slap + 0.12)), eat = ease(seg(q, 0.72, 0.83)), side = i === 1 ? 1 : -1, inn = spring(seg(q, 0.13 + i * 0.05, 0.26 + i * 0.05), 6); if (inn <= 0) return;
    if (on >= 1) { phone(i); const f = seg(q, slap, slap + 0.05); if (f > 0 && f < 1) for (let n = 0; n < 8; n++) { const z = n / 8 * TAU + 0.3, r = 50 + f * 14; P.stroke([px + cos(z) * r, py + S(z) * r, px + cos(z) * (r + 14), py + S(z) * (r + 14)], 4, 'ink', { flat: true }); } }
    // the arm: out with the phone, down, let go, back, and then over to the bread
    const home = [sx + side * -10, sy], bob = P.still ? 0 : S(t * 1.7 + i * 2) * 3, at = eat > 0 ? [lerp(home[0], bx + bob * side, eat), lerp(home[1], by, eat)] : on < 1 ? [lerp(sx, px, on), lerp(sy - 10, py, on)] : [lerp(px, home[0], off), lerp(py, home[1], off)], from = [hx + side * 30, hy + (i === 2 ? -30 : 34)], mid = [(from[0] + at[0]) / 2, (from[1] + at[1]) / 2 + 12], dir = Math.atan2(at[1] - mid[1], at[0] - mid[0]);
    const arm = () => { if (sleeve === 'cream') { P.limb([...from, ...mid, ...at], [22, 19, 16], C[skin], { ink: 3 }); P.limb([...from, lerp(from[0], mid[0], 0.6), lerp(from[1], mid[1], 0.6)], [34, 31], 'cream', { ink: 3 }); } else { P.limb([...from, ...mid, lerp(mid[0], at[0], 0.78), lerp(mid[1], at[1], 0.78)], [36, 31, 27], sleeve, { ink: 3.2, shade: 4 }); P.limb([lerp(mid[0], at[0], 0.7), lerp(mid[1], at[1], 0.7), lerp(mid[0], at[0], 0.84), lerp(mid[1], at[1], 0.84)], [30, 30], i ? C.t('teal', -0.25) : C.t('red', 0.6), { cut: 2, ink: 2.8 }); } };
    if (on > 0) { if (on < 1) phoneAt(P, at, a, 1.16); if (eat > 0.5) P.at(at[0] + cos(dir) * 26, at[1] + S(dir) * 26, 0.92, dir + 0.4, () => { P.flat('-16,-14 24,-14 26,24 -14,24', '#17111c', 0.22); P.shape('-20,-16 -8,-22 10,-22 20,-15 18,16 -18,17', C.t('gold', -0.2), { ink: 3 }); P.shape('-14,-12 -5,-16 8,-16 14,-11 12,11 -12,12', C.t('cream', 0.2), { ink: 0 }); }); arm(); hand(P, at[0], at[1], dir, C[skin], eat > 0.5 ? 'hold' : 'open', eat > 0.5 ? 1.24 : 1.3, { spread: on >= 1 && off > 0 ? 1.3 : 0.8 }); }
    P.at(hx + side * (1 - inn) * 130, hy, i === 0 ? 0.96 : 0.92, (i === 1 ? Math.PI : i === 2 ? -0.24 : 0.2) + (P.still ? 0 : S(t * 1.1 + i * 2) * 0.05), () => HEADS[i](P));
  });
  // steam, from above: a curl that never quite closes
  if (k > 0.3) for (let i = 0; i < 2; i++) { const [x, y] = [[201, 396], [230, 616]][i], d = []; for (let n = 0; n < 9; n++) { const a = n * 0.62 + (P.still ? 0 : t * 1.4) + i * 2; d.push(x + cos(a) * n * 1.8, y + S(a) * n * 1.8 - n * 1.6); } P.g.save(); P.g.globalAlpha *= 0.6; P.stroke(d, 3, 'white'); P.g.restore(); }
  if (fold < 1) concertina(P, St, St.keep('all', Q => St.whole(Q, 1, {})), fold, 8); const w = seg(k, 0.64, 0.88); if (w > 0) P.letters(v.word || 'PUT IT\nDOWN.', 200, 160, 108, 'cream', { write: w, edge: 15, weight: 900, lead: 0.88 });
}
const phoneAt = (P, [x, y], a, z) => P.at(x, y, 0.84 * z, a, () => { P.dark([-22, -44, 50, -42, 54, 82, -14, 84], 0.3); theirs(P); });

// ── THEY GOT OUT! ────────────────────────────────────────
// Nana Bo's garden, and it opens like a pop-up book.
const pops = (P, x, y, u, fn, lean = 0.12) => { const z = P.still ? ease(clamp01(u)) : spring(u, 7); if (z > 0.02) P.at(x, y, [1, z], (1 - Math.min(1, z)) * lean, fn); };
const bigflower = (P, h, r, c, t, i) => { const C = P.C, sw = P.still ? 0 : S(t * 1.2 + i * 1.7) * 5, X = sw, Y = -h; P.limb([0, 6, sw * 0.3, -h * 0.5, X, Y], [9, 8, 7], C.t('teal', -0.28), { ink: 3 }); for (const [s, q] of [[-1, 0.34], [1, 0.52]]) P.shape([[sw * 0.2, -h * q, true], [s * 22, -h * q - 24], [s * 42, -h * q - 16, true], [s * 24, -h * q + 6]], C.t('teal', -0.1), { ink: 2.8, shade: 3 }); P.at(X, Y, 1, sw * 0.02, () => { const n = 11, d = []; for (let j = 0; j < n; j++) { const a = j / n * TAU, b = (j + 0.5) / n * TAU; d.push([cos(a) * r * 0.62, S(a) * r * 0.62, true], [cos(b - 0.12) * r * 1.04, S(b - 0.12) * r * 1.04], [cos(b + 0.12) * r * 1.04, S(b + 0.12) * r * 1.04]); } P.flat(shift(d, 5, 7), '#17111c', 0.26); P.shape(d, c, { ink: 3.2 }); P.oval(0, 0, r * 0.5, r * 0.5, C.t('brown', -0.1), { ink: 2.8 }); for (let j = 0; j < 7; j++) P.dot(cos(j * 2.4) * r * 0.06 * j, S(j * 2.4) * r * 0.06 * j, 1.9, C.t('gold', 0.1)); }); };
const tufts = (y, h, seed) => { const d = [[-14, 920, true], [-14, y, true]]; for (let x = -14; x < 416; x += 15) d.push([x + 5, y - h * (0.45 + rnd(seed + x) * 0.7), true], [x + 12, y - 1 + rnd(seed + x * 2) * 4, true]); d.push([414, 920, true]); return d; };
function outdoors(P) {   // the parts that don't pop up
  const C = P.C; P.fill(C.t('sage', 0.4)); P.brush(null, 'cream', { n: 16, a: -0.05, len: 190, w: 13, alpha: 0.35, seed: 6, box: [0, 60, 400, 330] });
  P.at(326, 214, 1, 0, () => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; P.shape([[cos(a - 0.12) * 50, S(a - 0.12) * 50, true], [cos(a) * (i % 2 ? 76 : 66), S(a) * (i % 2 ? 76 : 66), true], [cos(a + 0.12) * 50, S(a + 0.12) * 50, true]], C.t('gold', 0.25), { ink: 0 }); } P.oval(0, 0, 45, 45, 'gold', { ink: 0 }); });
  const far = '-10,452 70,414 170,438 262,404 410,430 410,900 -10,900'; P.shape(far, C.t('teal', 0.42), { ink: 3 }); P.shape('-10,482 90,458 230,474 410,450 410,900 -10,900', C.t('teal', 0.26), { ink: 3 }); P.brush('-10,482 90,458 230,474 410,450 410,900 -10,900', C.t('teal', 0.1), { n: 26, a: -0.05, len: 90, w: 5, alpha: 0.4, seed: 4, box: [0, 500, 400, 330] });
}
const ground = (P, n) => { const C = P.C, y = [640, 716][n], d = tufts(y, [22, 26][n], n * 9 + 2); P.flat(shift(d, 0, -7), '#17111c', 0.16); P.shape(d, C.t('teal', [0.12, -0.04][n]), { ink: 3 }); for (let i = 0; i < 9; i++) { const x = 16 + i * 46 + rnd(i + n) * 18, Y = y + 12 + rnd(i * 3 + n) * 34; for (let j = 0; j < 5; j++) P.dot(x + cos(j * 1.257) * 5, Y + S(j * 1.257) * 5, 3.4, ['cream', C.t('pink', 0.1), 'gold'][(i + n) % 3]); P.dot(x, Y, 2.6, (i + n) % 3 === 2 ? 'red' : 'gold'); } };
const picket = P => { const C = P.C; for (const y of [30, 62]) P.shape(poly(-14, -y - 5, 414, -y - 7, 414, -y + 4, -14, -y + 6), C.t('cream', -0.14), { ink: 2.6 }); for (let i = 0; i < 9; i++) { const x = 20 + i * 46; P.shape([[x - 13, -78, true], [x, -94, true], [x + 13, -78, true], [x + 13, 4, true], [x - 13, 4, true]], 'cream', { ink: 3, shade: 4 }); P.dot(x, -62, 2, C.t('brown', -0.1)); P.dot(x, -30, 2, C.t('brown', -0.1)); } };
const bee = (P, x, y, t, d) => P.at(x, y, [d, 1], 0.1, () => { const f = S(t * 40) * 4; P.oval(-2, -10 + f * 0.3, 6, 8, P.C.t('sage', 0.7), { ink: 1.8 }); P.oval(5, -9 - f * 0.3, 5, 7, P.C.t('sage', 0.7), { ink: 1.8 }); P.oval(0, 0, 11, 8, 'gold', { ink: 2.6 }); for (const q of [-3, 3]) P.stroke([q, -6, q, 6], 2.8, 'ink', { flat: true }); P.dot(8, -1, 1.4, 'ink'); });
// Both arms up. (a hand on the end of each)
const cheer = (P, t, i, sx, sy, up, ws, c, skin, z) => () => { for (const s of [-1, 1]) { const w = P.still ? 0 : S(t * 7 + i * 2 + s) * 7, X = s * (sx + up[0]) + w, Y = sy - up[1]; P.limb([s * sx, sy, s * (sx + up[0] * 1.5), sy - up[1] * 0.5, X, Y], ws, c, { ink: 3.2, shade: 4 }); hand(P, X, Y - 12, -Math.PI / 2 + s * 0.2 + w * 0.02, skin, 'open', z); } };

export function gotout(P, t, k, v, o, St, party) {
  const C = P.C, q = held(P, k, 4, 12), T = P.still ? 1 : t, at = (a, l = 0.16) => seg(q, a, a + l); St.put(P, St.keep('outdoors', outdoors)); cloud(P, 92 + (P.still ? 0 : S(t * 0.4) * 6), 318, 0.72); cloud(P, 236, 366, 0.42);
  // from the right, in the order the wall goes past them
  pops(P, 0, 506, at(0.12), () => P.at(0, -506, 1, 0, () => St.put(P, St.keep('picket', Q => Q.at(0, 506, 1, 0, () => picket(Q))))), 0);
  [[372, 596, 236, 40, 'gold', 0.14], [300, 560, 176, 30, C.t('red', 0.1), 0.18], [138, 566, 192, 33, C.t('pink', 0.05), 0.27], [34, 604, 250, 42, 'gold', 0.33]].forEach(([x, y, h, r, c, a], i) => pops(P, x, y, at(a), () => bigflower(P, h, r, c, T, i), i % 2 ? 0.4 : -0.4));
  pops(P, 238, 424, at(0.44, 0.12), () => soup(P, 0, 0, 0.44, { t: T, pose: 'loaf', look: [0, 2] }));
  pops(P, 0, 640, at(0.2, 0.14), () => P.at(0, -640, 1, 0, () => St.put(P, St.keep('grass0', Q => ground(Q, 0)))), 0);
  const who = [[322, 648, 0.7, dez, { mood: 'grin' }, [58, 46, [26, 96], [21, 18, 15], C.skinD, C.skinD, 1.15], 0.34], [80, 656, 0.7, pell, { mood: 'proud' }, [84, -8, [16, 104], [44, 36, 28], 'red', C.skinP, 1.7], 0.39], [200, 700, 0.94, nana, { mood: 'smile' }, [52, 42, [24, 92], [31, 27, 22], 'teal', C.skinN, 1.15], 0.44]];
  who.forEach(([x, y, s, f, p, [sx, sy, up, ws, c, skin, z], a], i) => { const u = at(a, 0.2); if (u <= 0) return; const hop = P.still ? 0 : u >= 1 ? Math.abs(S(t * 3.4 + i * 1.1)) : 0, low = P.still ? 0 : u >= 1 ? Math.max(0, 1 - hop * 5) * 0.05 : 0, Y = y + (P.still ? 300 * (1 - ease(u)) : u < 1 ? 330 * Math.pow(1 - u, 2) - S(u * Math.PI) * 90 : -hop * 26); P.g.save(); P.g.globalAlpha *= Math.min(1, u * 2) * (1 - hop * 0.4); P.oval(x, y + 118 * s, 74 * s * (1 - hop * 0.2), 15 * s, 'rgba(23,17,28,.3)', { ink: 0 }); P.g.restore(); P.at(x, Y + 100 * s, [1 + low, 1 - low], P.still ? 0 : S(t * 3.4 + i * 1.1) * 0.03, () => P.at(0, -100 * s, 1, 0, () => f(P, 0, 0, s, Object.assign({ t: T + i, armsFront: cheer(P, T, i, sx, sy, up, ws, c, skin, z) }, p)))); });
  pops(P, 0, 760, at(0.2, 0.13), () => P.at(0, -760, 1, 0, () => St.put(P, St.keep('grass1', Q => ground(Q, 1)))), 0);
  if (!P.still && k > 0.55) for (let i = 0; i < 2; i++) { const a = t * (1.1 + i * 0.3) + i * 3; bee(P, [330, 70][i] + S(a) * 40, [330, 372][i] + S(a * 2.1) * 16, t, cos(a) > 0 ? 1 : -1); }
  party(); const w = seg(k, 0.56, 0.84); if (w > 0) P.letters(v.word || 'THEY\nGOT OUT!', 200, 172, 108, 'cream', { by: 'me', write: w, edge: 15, weight: 900, lead: 0.88 });
}

// ── HI LEMON! ────────────────────────────────────────────
// It breathes on the glass till it's all steamed up, and writes on it with one finger.
const LET = {   // [width, strokes…] in a box one high
  H: [46, [0.06, 0, 0.08, 1], [0.93, 0, 0.92, 1], [0.06, 0.52, 0.93, 0.47]], I: [16, [0.5, 0, 0.5, 1]], L: [38, [[0.1, 0, true], [0.08, 1, true], [0.95, 0.97, true]]], E: [40, [[0.92, 0.02, true], [0.1, 0, true], [0.1, 1, true], [0.95, 0.98, true]], [0.1, 0.5, 0.78, 0.47]],
  M: [58, [[0.04, 1, true], [0.12, 0, true], [0.5, 0.66, true], [0.88, 0, true], [0.97, 1, true]]], O: [50, Array.from({ length: 15 }, (_, i) => { const a = -1.4 + i / 14 * TAU * 1.03; return [0.5 + cos(a) * 0.47, 0.5 + S(a) * 0.5]; })], N: [48, [[0.07, 1, true], [0.1, 0, true], [0.9, 1, true], [0.94, 0, true]]], '!': [14, [0.55, 0, 0.45, 0.66], [0.42, 0.94, 0.5, 0.97]],
};
const pts = d => Array.isArray(d[0]) ? d : [[d[0], d[1]], [d[2], d[3]]];
const LINES = (text, top, h) => { const out = []; text.split('\n').forEach((l, r) => { const gap = 15, W = [...l].reduce((a, c) => a + (LET[c] || LET.I)[0] + gap, -gap), z = Math.min(1.16, 338 / W); let x = 200 - W * z / 2; for (const c of l) { const [w, ...ss] = LET[c] || LET.I; for (const s of ss) out.push(pts(s).map(([a, b, f]) => [x + a * w * z, top + r * (h + 24) + b * h + S(x) * 3, f])); x += (w + gap) * z; } }); return out; };
const along = (d, u) => { const L = [0]; for (let i = 1; i < d.length; i++) L.push(L[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1])); const to = L[L.length - 1] * u, r = [d[0]]; for (let i = 1; i < d.length; i++) { if (L[i] <= to) { r.push(d[i]); continue; } const f = (to - L[i - 1]) / (L[i] - L[i - 1] || 1); r.push([lerp(d[i - 1][0], d[i][0], f), lerp(d[i - 1][1], d[i][1], f), true]); break; } return r; };
const GLASS = [[-10, 36, true], [410, 36, true], [410, 640, true], [-10, 640, true]];
const fog = P => { const C = P.C, g = P.g; P.clip(GLASS, () => { g.save(); g.globalAlpha *= 0.76; P.flat(poly(-10, 30, 410, 30, 410, 650, -10, 650), C.t('sage', 0.5)); g.restore(); P.brush(null, 'white', { n: 34, a: 0.12, len: 210, w: 26, alpha: 0.2, seed: 8, box: [0, 40, 400, 600] }); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; P.brush(null, 'white', { n: 1, a: a + Math.PI / 2, len: 190, w: 46, alpha: 0.2, seed: i * 3, box: [200 + cos(a) * 190 - 20, 340 + S(a) * 290 - 20, 40, 40] }); } for (let i = 0; i < 70; i++) P.dot(rnd(i) * 400, 50 + rnd(i + 0.4) * 580, 1 + rnd(i + 0.7) * 2.2, i % 3 ? 'white' : C.t('sage', 0.1)); }); };
export function steamed(P, t, k, text, St, under0) {
  // (some posts get drawn the other way round. The writing never does.)
  upright(P, () => steam(P, t, k, text, St, under0));
}
function steam(P, t, k, text, St, under0) {
  const C = P.C, T = (P.top || 0) > 3 ? P.top : 0, q = held(P, k, 3.6, 14), b = seg(q, 0.52, 0.63), wr = seg(k, 0.64, 0.87), sm = seg(k, 0.86, 0.95), hole = seg(q, 0.93, 0.99); if (b <= 0) return;
  const full = St.keep('fog', fog), blob = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = lerp(30, 640, P.still ? b : b * b) * (0.82 + rnd(i) * 0.3); blob.push([200 + cos(a) * r * 0.8, 330 + S(a) * r]); } if (b < 1) P.clip(blob, () => St.put(P, full)); else St.put(P, full);
  if (b < 0.35) return; const ink = C.t('navy', -0.42), D = LINES(text, 122 + T, 98), n = D.length, fy = 488 + T * 0.36, sx = 292; let tip = null;
  const wipe = (d, w = 17) => { if (d.length < 3 && Math.hypot(d[0][0] - d[1][0], d[0][1] - d[1][1]) < 16) { P.dot(d[0][0] + 2, d[0][1] + 3, w * 0.66, 'rgba(255,255,255,.55)'); P.dot(d[0][0], d[0][1], w * 0.56, ink); return; } P.stroke(d.map(([x, y, s]) => [x + 2, y + 3, s]), w + 4, 'rgba(255,255,255,.55)', { flat: true }); P.stroke(d, w, ink, { flat: true }); };
  P.clip(GLASS, () => {
    D.forEach((d, i) => { const u = clamp01(wr * n - i); if (u <= 0) return; const e = along(d, u); if (e.length > 1) wipe(e); if (u < 1 || i === n - 1) tip = e[e.length - 1]; });
    const face = u => { const arc = (x, y, r, a, z, m) => { const n = Math.max(2, Math.ceil(m * 16)); return Array.from({ length: n + 1 }, (_, i) => { const h = a + (z - a) * m * i / n; return [x + cos(h) * r, y + S(h) * r]; }); }; const u1 = clamp01(u / 0.5), u2 = clamp01((u - 0.7) / 0.3); if (u1 > 0) { const e = arc(sx, fy, 58, -1.6, 4.78, u1); wipe(e, 13); tip = e[e.length - 1]; } if (u > 0.5) for (const [i, d] of [[0, -20], [1, 20]]) if (u > 0.56 + i * 0.06) { P.dot(sx + d + 1, fy - 14 + 2, 10, 'rgba(255,255,255,.5)'); P.dot(sx + d, fy - 14, 8, ink); tip = [sx + d, fy - 14]; } if (u2 > 0) { const e = arc(sx, fy - 2, 32, 2.8, 0.35, u2); wipe(e, 11); tip = e[e.length - 1]; } }; face(sm);
    // it runs, a bit
    const run = P.still ? 1 : clamp01((k - 0.8) / 0.2) * 0.6 + Math.min(1, Math.max(0, k >= 1 ? 1 : 0)) * 0.4; if (run > 0.08) for (const [x, y, l] of [[92, 346, 58], [206, 344, 74], [340, 344, 44], [262, 536, 52], [166, 222, 22]]) P.stroke([x, y + T, x + 1, y + T + l * run], 5, ink, { flat: true });
    // a round hole, rubbed with a sleeve, to look through
    if (hole > 0) { const x = 112, y = fy + 6, r = 70 * (P.still ? 1 : Math.min(1, 0.55 + Math.floor(hole * 4) / 8)), c = round(x, y, r, 18, 3); P.stroke([...c, c[0]].map(([a, d]) => [a + 2, d + 3]), 8, 'rgba(255,255,255,.55)', { flat: true }); P.clip(c, () => { under0(); shadow(P, x - 2, y + 496, 1.55, { t, wake: 1, solid: 1, color: DARK, still: P.still }); }); }
    // the finger
    if (tip && sm < 1) { const [x, y] = tip, lift = wr <= 0 ? 1 : 0; P.limb([lerp(x, 210, 0.7) + 60, 690, lerp(x, 210, 0.3) + 34, (y + 690) / 2 + 20, x + 7, y + 52], [58, 44, 27], DARK, { ink: 3, line: C.t('sage', 0.1) }); hand(P, x + 5, y + 36 + lift * 20, -Math.PI / 2 - 0.12, DARK, 'point', 1.4); }
  });
  if (wr > 0) P.letters('LEMON', 200, 178, 96, 'cream', { by: 'shadow', alpha: 0, write: wr, weight: 900 });
}

// ── IT HASN'T HAPPENED YET ───────────────────────────────
// The post's a page off somebody's calendar. And it isn't today's page.
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], LONG = { JAN: 31, FEB: 28, MAR: 31, APR: 30, MAY: 31, JUN: 30, JUL: 31, AUG: 31, SEP: 30, OCT: 31, NOV: 30, DEC: 31 };
const later = ([w, d, m], j) => { const D = +d + j, L = LONG[m] || 31; return [DAYS[(DAYS.indexOf(w) + j) % 7], String(D > L ? D - L : D)]; };
const rings = (P, w, y) => { for (const x of [-w, w]) { P.oval(x, y + 9, 5, 5, '#17111c', { ink: 1.5 }); P.limb([x - 1, y - 13, x + 5, y - 2, x, y + 9], [7, 7, 7], P.C.t('stone', 0.25), { ink: 2.6 }); } };
const stack = (P, x0, y0, x1, y1, n, step) => { P.flat(shift(poly(x0, y0, x1, y0, x1, y1, x0, y1), step * 1.6, step * n + step * 2.6), '#17111c', 0.34); for (let i = n; i > 0; i--) P.shape(poly(x0 + i, y0 + i * step, x1 + i * 1.4, y0 + i * step - 1, x1 + i * 1.4, y1 + i * step, x0 + i, y1 + i * step + 1), P.C.t('cream', -0.07 * i), { ink: 2.6 }); };
// Day on one side, night on the other. It goes round once.
function dial(P, a) {
  const C = P.C, half = (s, r) => { const d = [[-r, 0, true]]; for (let i = 1; i < 20; i++) d.push([-r * cos(i / 20 * Math.PI), s * S(i / 20 * Math.PI) * r]); d.push([r, 0, true]); return d; }; P.fill(C.t('sage', 0.3)); P.at(200, 520, 1, a, () => {
    P.shape(half(-1, 760), C.t('sage', 0.34), { ink: 0 }); P.shape(half(1, 760), C.t('navy', 0.08), { ink: 0 }); for (const [s, c, r] of [[-1, C.t('gold', 0.55), 470], [-1, C.t('gold', 0.32), 400], [1, C.t('navy', -0.12), 470], [1, C.t('navy', -0.3), 400]]) { const d = [[-r, 0, true]]; for (let i = 1; i < 40; i++) { const q = i / 40 * Math.PI, R = r + (i % 2 ? 13 : -5); d.push([-R * cos(q), s * S(q) * R, i % 2 === 0]); } d.push([r, 0, true]); P.shape(d, c, { ink: 2.6 }); }
    P.stroke([[-760, 0, true], [760, 0, true]], 3); for (let i = 0; i < 22; i++) { const q = 0.18 + rnd(i) * 2.78, r = 420 + rnd(i * 3 + 1) * 210; P.dot(cos(q) * r, S(q) * r, 2 + rnd(i * 5) * 2.4, C.t('gold', 0.4)); }
    P.at(0, -416, 1, 0, () => { const d = []; for (let i = 0; i < 28; i++) { const q = i / 28 * TAU, r = i % 2 ? 44 : 62; d.push([cos(q) * r, S(q) * r, true]); } P.shape(d, C.t('red', 0.05), { ink: 3 }); P.oval(0, 0, 40, 40, 'gold', { ink: 3 }); }); P.at(0, 416, 1, Math.PI, () => { P.oval(0, 0, 46, 46, 'cream', { ink: 3 }); for (const [x, y, r] of [[-14, -12, 9], [16, 6, 7], [-6, 20, 6]]) P.oval(x, y, r, r, C.t('cream', -0.14), { ink: 0 }); });
  });
}
export function nextweek(P, t, k, v, o, St) {
  if (P.flip < 0) return upright(P, () => nextweek(P, t, k, v, o, St)); const asis = fn => o.flip ? P.at(400, 0, [-1, 1], 0, fn) : fn();
  const C = P.C, q = held(P, k, 3.6, 14), T = (v.today || 'WED 6 JAN').split(' '), N = (v.then || 'WED 13 JAN').split(' '), turn = P.still ? 1 : ease(seg(k, 0.28, 0.68)), z = ease(seg(q, 0.02, 0.2)), low = (P.low || 888) < 860, sag = low ? 26 : 84, sway = P.still || k < 1 ? 0 : S(t * 1.3) * 0.012; dial(P, turn * TAU - 0.12 + sway * 2);
  // a string, from today to then, with the days in between on it
  const at = u => low ? [lerp(26, 224, u), 562 + S(u * Math.PI) * sag] : [lerp(58, 344, u), 572 + S(u * Math.PI) * sag], len = seg(q, 0.28, 0.6); if (len > 0) { const d = []; for (let i = 0; i <= 14 * len; i++) d.push(at(i / 14)); if (d.length > 1) { P.stroke(d.map(([x, y]) => [x + 3, y + 7]), 3, 'rgba(23,17,28,.3)', { flat: true }); P.stroke(d, 3.4, 'ink', { flat: true }); P.stroke(d, 1.6, 'cream', { flat: true }); } }
  for (let j = 1; j < 7; j++) { const u = P.still ? ease(seg(q, 0.32, 0.4)) : spring(seg(q, 0.33 + j * 0.043, 0.41 + j * 0.043), 5); if (u <= 0.02) continue; const [x, y] = at((j - 0.05) / 6.9), [w, n] = later(T, j); P.at(x, y, low ? [0.76, 0.76 * u] : [1, u], (rnd(j * 3) - 0.5) * 0.16 + (P.still ? 0 : S(t * 2 + j) * 0.05), () => { const b = poly(-21, -2, 21, -3, 22, 48, -21, 49); P.flat(shift(b, 4, 6), '#17111c', 0.32); P.shape(b, 'white', { ink: 3 }); P.shape(poly(-21, -2, 21, -3, 21, 13, -21, 14), mix(C.teal, C.red, j / 7), { ink: 2.4 }); P.letters(w, 0, 11, 13.5, 'cream', { neat: true, weight: 900 }); P.letters(n, 0, 42, 30, 'ink', { neat: true, weight: 900 }); P.shape(poly(-4, -10, 4, -10, 3, 8, -3, 8), 'gold', { ink: 2 }); }); }
  // today
  const inn = back(seg(q, 0.14, 0.27)); if (inn > 0) P.at(lerp(-150, 102, inn), 434, 1, -0.06 - sway, () => { stack(P, -84, -104, 84, 106, 4, 4); P.shape(poly(-84, -104, 84, -106, 85, 106, -84, 108), 'white', { ink: 4.2 }); P.shape(poly(-84, -104, 84, -106, 84, -52, -84, -50), 'teal', { ink: 3.6 }); P.letters(T[0], 0, -62, 46, 'cream', { neat: true, weight: 900 }); P.letters(T[1], 0, 52, 122, 'ink', { neat: true, weight: 900 }); P.letters(T[2], 0, 94, 38, C.t('teal', -0.1), { neat: true, weight: 900 }); rings(P, 48, -106); P.letters('TODAY', 0, -130, 38, 'cream', { edge: 10, weight: 900 }); });
  // this post: it shrinks till you can see what it's printed on
  const s = lerp(1, 0.4, z), pic = St.keep('all', Q => St.whole(Q, 1, {})), y0 = lerp(-60, 146, z), y1 = lerp(960, 470, z), cy = 420; P.at(lerp(200, 294, z), lerp(420, 446, z), s, (P.still ? 0.05 : 0.05 + (1 - z) * S(z * 9) * 0.05) * z + sway, () => P.at(-200, -cy, 1, 0, () => {
    const L = lerp(-60, -20, z), R = 400 - L, top = y0 - 118 * z, bot = Math.max(y1 + 262 * z, z > 0.02 ? y1 + 250 : 0); if (z > 0.02) { stack(P, L, top, R, bot, 3, 11); P.shape(poly(L, top, R, top - 4, R + 2, bot, L, bot + 4), 'white', { ink: 9 }); P.shape(poly(L, top, R, top - 4, R, y0 - 12, L, y0 - 9), 'red', { ink: 8 }); P.letters(N[0], 200, y0 - 30, 104, 'cream', { neat: true, weight: 900 }); }
    P.clip(poly(L + 26 * z, y0 + 8 * z, R - 26 * z, y0 + 6 * z, R - 26 * z, y1, L + 26 * z, y1), () => asis(() => St.put(P, pic))); if (z > 0.02) { P.pen(P.line(poly(L + 26, y0 + 8, R - 26, y0 + 6, R - 26, y1, L + 26, y1), true), 7); P.letters(N[1], N[1].length > 1 ? 132 : 122, y1 + 212, 246, 'ink', { neat: true, weight: 900 }); P.letters(N[2], 298, y1 + 184, 112, C.t('red', -0.08), { neat: true, weight: 900 }); P.at(200, top, 2.5, 0, () => rings(P, 50, 0)); }
    if (z > 0.9) P.letters('THIS POST', 200, top - 52, 92, 'cream', { edge: 24, weight: 900 });
  }));
  const away = P.still ? seg(q, 0.66, 0.7) : [0, 1.5, 1.14, 0.95, 1][Math.floor(seg(q, 0.66, 0.74) * 4)]; if (away > 0) P.at(low ? 306 : 296, low ? 582 : 592, away, -0.07, () => { const d = [[-82, -20, true], [80, -22, true], [72, -11, true], [82, 0, true], [73, 11, true], [82, 21, true], [-82, 22, true], [-73, 11, true], [-83, 1, true], [-74, -9, true]]; P.flat(shift(d, 4, 7 + (away - 1) * 30), '#17111c', 0.34); P.shape(d, 'gold', { ink: 3.6 }); P.letters('7 DAYS AWAY!', 0, 11, 31, 'ink', { neat: true, weight: 900 }); });
  const w = seg(k, 0.68, 0.92); if (w > 0) P.letters(v.word || 'IT HASN’T\nHAPPENED YET', 200, 142, 66, 'cream', { write: w, edge: 12, weight: 900, lead: 0.9 });
}
