// The pier in the opening, built like a toy theatre: a painted backcloth, clouds
// on threads, three strips of sea that slide past each other, a gull on a stick.
// Everything can be poked. (The photo of the same afternoon is in found.js.)
//   v.lean  [x, y] -1..1, where the thumb is    v.toy  {sun, puff, wisp, lamp, boat, fish}: seconds since it was poked
import { lerp, rnd, seg, ease, back, clamp01, poly, TAU } from '../ink.js';
import { card, ripped, under, shift, step, staple, pencil, popup } from '../paper.js';
import { splitpin } from '../folds.js';
const S = Math.sin, HOR = 372;

// The still parts: a sky of torn paper, and planks somebody cut out one at a time.
export function backdrop(P) {
  const C = P.C; P.fill(C.t('sage', 0.3)); for (const [y, c, sd] of [[96, C.t('sage', 0.42), 3], [206, C.t('sage', 0.56), 8], [292, C.t('cream', 0.08), 5]]) ripped(P, -30, y, 460, 330, c, { torn: 't', seed: sd, amp: 5, step: 14, ink: 0, lift: 4, a: 0.16, rim: 6 });
  pencil(P, [-10, HOR - 12, 410, HOR - 14], 1.4, 0.3); P.flat(poly(-10, 480, 410, 480, 410, 900, -10, 900), C.t('brown', -0.5));
  let y = 506; for (let i = 0; i < 9; i++) { const h = 19 + i * 7.4, a = (rnd(i + 2) - 0.5) * 3, b = (rnd(i + 7) - 0.5) * 3, tone = C.t('brown', 0.28 + rnd(i * 3 + 1) * 0.15); card(P, poly(-14, y + a, 414, y + b, 414, y + h + b, -14, y + h + a), tone, { t: 2.4, lift: 3, ink: 2 + i * 0.16, shade: [0, 3] });
    for (let k = 0; k < 3; k++) { const x = rnd(i * 7 + k) * 380, w = 40 + rnd(i + k * 3) * 80; P.stroke([x, y + h * 0.4, x + w * 0.5, y + h * 0.46, x + w, y + h * 0.4], 1.4 + i * 0.08, C.t(tone, -0.16), { flat: true }); }
    const cut = 90 + ((i * 131) % 230); if (i % 2) P.stroke([cut, y + 2, cut + 1, y + h], 2.2 + i * 0.14, 'ink', { flat: true }); for (const x of [cut - 16, cut + 16]) P.dot(x, y + h * 0.5, 2 + i * 0.14, C.t('brown', -0.25)); y += h + 0.6; }
}
// Later on, somebody lowers a different sky.
const dusk = P => { const C = P.C; for (const [y, c, sd] of [[-120, C.t('red', 0.3), 2], [70, C.t('red', 0.48), 4], [180, C.t('gold', 0.34), 9], [286, C.t('gold', 0.6), 6]]) ripped(P, -30, y, 460, HOR + 26 - y, c, { torn: 't', seed: sd, amp: 5, step: 14, ink: 0, lift: 4, a: 0.16, rim: 6 }); P.grain(); P.shape(poly(-30, HOR + 14, 430, HOR + 12, 430, HOR + 24, -30, HOR + 26), 'wood', { ink: 3, shade: [0, 3] }); };

const cloudPts = '-52,10 -58,-2 -46,-12 -34,-11 -28,-26 -8,-31 8,-20 22,-27 38,-18 40,-7 54,-6 58,6 48,12 0,13';
function puff(P, x, y, s, q, poke, sd) {
  const C = P.C, e = poke === undefined ? 0 : Math.max(0, 1 - poke / 1.8), a = S(q * 0.9 + sd) * 0.035 + S((poke || 0) * 9) * 0.3 * e * e, top = P.top - 30, l = y - top;
  P.at(x, top, 1, a, () => { for (const k of [-1, 1]) P.stroke([k * 30 * s, 0, k * 30 * s, l - 14 * s], 1.8, 'ink', { flat: true }); P.at(0, l, s, -a * 0.4, () => { card(P, cloudPts, 'white', { t: 4, lift: 9, ink: 2.8, shade: 5, a: 0.22 }); for (const k of [-1, 1]) { P.dot(k * 30 / 1, -13, 2.6, 'ink'); } });
    // squeeze a paper cloud and three bits of paper rain fall out
    if (poke < 1.1) for (let i = 0; i < 4; i++) { const u = clamp01((poke - i * 0.07) / 0.8); if (u > 0 && u < 1) P.at((i - 1.5) * 22 * s, l + 16 + u * u * 190, 1 - u * 0.3, S(i + u * 6) * 0.3, () => P.shape('0,-13 8,4 0,12 -8,4', 'teal', { ink: 2.2, lit: 2 })); } });
}
function sun(P, x, y, q, poke, low) {
  const C = P.C, e = poke === undefined ? 0 : 1 - ease(poke / 1.6), a = q * 0.12 + (poke === undefined ? 0 : (1 - e) * TAU), c = low ? C.t('red', 0.18) : 'gold'; P.at(x, y, 1 + 0.12 * S(e * Math.PI), 0, () => {
    P.at(0, 0, 1, a, () => { const r = []; for (let i = 0; i < 24; i++) { const an = i / 24 * TAU, R = i % 2 ? 43 : 60 + (i % 4 ? 5 : 0); r.push([Math.cos(an) * R, S(an) * R, true]); } card(P, r, low ? 'gold' : C.t('gold', 0.5), { t: 3, lift: 7, ink: 2.8, a: 0.2 }); });
    under(P, poly(...Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU) * 37, S(i / 12 * TAU) * 37]).flat()), 4, 0.24); P.oval(0, 0, 37, 37, c, { ink: 3, shade: 5 });
    const wow = poke < 1.5; for (const k of [-1, 1]) wow ? P.dot(k * 13, -3, 3.6, 'ink', 4.6) : P.stroke([k * 13 - 6, -4, k * 13, 0, k * 13 + 6, -4], 2.8); if (wow) P.oval(0, 14, 5, 6, 'ink', { ink: 0 }); else P.stroke('-9,12 0,18 9,12', 2.8); for (const k of [-1, 1]) P.flat([[k * 22 - 6, 8, false], [k * 22, 4, false], [k * 22 + 6, 8, false], [k * 22, 12, false]], 'red', 0.35);
  });
}
// One strip of sea. It slides, it never goes anywhere.
function wave(P, y, tone, o) {
  const C = P.C, w = o.w, d = []; for (let x = -90; x < 480; x += w) d.push([x + o.x, y + o.h * 0.5, false], [x + o.x + w * 0.42, y - o.h * 0.5, false], [x + o.x + w * 0.6, y - o.h * 0.2, true]); const top = d.slice(); d.push([520, y + 170, true], [-120, y + 170, true]);
  under(P, d, 6, 0.3); P.shape(shift(d, 0, 0), tone, { ink: 3 }); for (let i = 0; i < top.length; i += 3) { const [x] = top[i]; P.stroke([x + w * 0.16, y + o.h * 0.3 + 5, x + w * 0.42, y - o.h * 0.1 + 5, x + w * 0.62, y + o.h * 0.36 + 5], 2.6, C.t(tone, 0.5), { flat: true }); }
}
const lamp = (P, x, y, poke) => P.at(x, y, 1, 0, () => { const C = P.C, on = poke < 2.6;
  if (on) for (const k of [-1, 1]) { const a = Math.PI * (k > 0 ? 1.04 : 1.96) + S(poke * 2.4) * 0.16; P.flat([[0, -100, true], [Math.cos(a - 0.09) * 330, -100 + S(a - 0.09) * 330, true], [Math.cos(a + 0.09) * 330, -100 + S(a + 0.09) * 330, true]], C.t('gold', 0.4), 0.5); }
  P.shape('-46,30 -40,8 -20,-2 24,-4 42,10 50,30', 'stone', { ink: 3, shade: 5 }); card(P, poly(-15, 0, 15, 0, 11, -88, -11, -88), 'white', { t: 3, lift: 5, ink: 3 }); for (const k of [0, 1]) P.shape(poly(-13.6 + k * 1.8, -18 - k * 38, 13.6 - k * 1.8, -18 - k * 38, 12.4 - k * 1.8, -37 - k * 38, -12.4 + k * 1.8, -37 - k * 38), 'red', { ink: 2 }); P.shape(poly(-9, -92, 9, -92, 9, -108, -9, -108), on ? 'gold' : C.t('gold', -0.3), { ink: 2.4 }); P.shape(poly(-14, -88, 14, -88, 14, -93, -14, -93), 'ink', { ink: 1 }); P.shape(poly(-13, -108, 0, -124, 13, -108), 'red', { ink: 2.6 }); });
// A boat folded out of somebody's shopping list.
const boat = (P, x, y, a, poke) => P.at(x, y, 1, a, () => { const C = P.C; const e = poke === undefined ? 0 : poke < 2.4 ? back(clamp01(poke / 0.3)) : Math.max(0, 1 - (poke - 2.4) / 0.2); if (e > 0) popup(P, 0, -20, e, () => { P.stroke([0, 0, 0, -36], 3, 'ink', { flat: true }); P.shape(poly(2, -38, 32, -30 + S(poke * 12) * 2, 2, -18), 'red', { ink: 2.4 }); P.letters('hi', 11, -23, 13, 'cream', { neat: true }); }, { tab: false });
  card(P, poly(-14, 0, 0, -28, 14, 0), 'cream', { t: 2, lift: 3, ink: 2.6 }); card(P, poly(-36, -10, -10, -2, 10, -2, 36, -11, 22, 16, -22, 16), 'white', { t: 3, lift: 4, ink: 2.8, shade: 4 }); for (const i of [0, 1, 2]) P.stroke([-16 + i * 3, 3 + i * 4, 12 - i * 4, 3 + i * 4], 1.3, 'teal', { flat: true }); P.stroke([0, -26, 0, -3], 1.4, C.t('brown', 0.2), { flat: true }); });

// Everything behind Juno that moves.
export function behind(P, t, v, St) {
  const C = P.C, T = v.toy || {}, st = v.step || 'chip', q = P.still ? 1 : step(t, 8), [lx] = v.lean || [0], late = st === 'phone', bye = st === 'bye', k = late ? 1 : bye ? ease((v.k || 0) / 0.7) : 0, far = d => -lx * d;
  if (k > 0) St.put(P, St.keep('dusk', dusk), 0, -(1 - k) * 460 + (k < 1 ? 0 : 0));
  const low = late ? 1 : bye ? ease(((v.k || 0) - 0.4) / 1.4) : 0; sun(P, 326 + far(12), lerp(150, 322, low), q, T.sun, low > 0.4);
  puff(P, 92 + far(18), 132, 1, q, T.puff, 0); puff(P, 238 + far(14), 206, 0.62, q, T.wisp, 2);
  wave(P, 384, C.t('teal', 0.34), { x: S(q * 0.5) * 12 + far(9), w: 40, h: 11 }); lamp(P, 372 + far(7), 398, T.lamp);
  const fj = T.fish; wave(P, 408, C.t('teal', 0.12), { x: S(q * 0.62 + 2) * 15 + far(6), w: 50, h: 13 });
  const hop = T.boat < 0.7 ? S(T.boat / 0.7 * Math.PI) * 26 : 0; boat(P, 296 + S(q * 0.3) * 9 + far(4), 416 + S(q * 1.3) * 3 - hop, S(q * 1.1) * 0.09 + (hop ? -0.16 : 0), T.boat);
  if (fj < 0.9) { const u = fj / 0.9, x = (v.fishAt || 120), a = lerp(-1.1, 1.3, u); P.at(x + (u - 0.5) * 56, 452 - S(u * Math.PI) * 78, 1, a, () => { P.shape('16,0 28,-11 25,0 28,11', 'red', { ink: 2.4 }); card(P, '-24,0 -10,-11 8,-9 20,0 8,9 -10,11', 'gold', { t: 2, lift: 0, ink: 2.6 }); P.dot(-13, -2, 2.4, 'ink'); P.stroke('-4,-7 0,0 -4,7', 1.8); }); }
  wave(P, 440, C.t('teal', -0.06), { x: S(q * 0.74 + 4) * 18 + far(3), w: 62, h: 15 });
  for (let i = 0; i < 7; i++) { const x = 20 + ((i * 137) % 380) + S(q * 0.74 + 4) * 18 + far(3), y = 474 + (i % 3) * 11; P.stroke([x - 17, y, x - 6, y - 5, x + 4, y, x + 16, y - 5], 2.6, C.t('teal', 0.36), { flat: true }); }
  // the railing: strips of card, stapled
  for (const x of [22, 138, 262, 384]) card(P, poly(x - 8, 390, x + 8, 391, x + 9, 521, x - 9, 520), C.t('brown', 0.12), { t: 3, lift: 5, ink: 3, shade: 3 }); for (const y of [408, 458]) card(P, poly(-14, y, 414, y - 2, 414, y + 13, -14, y + 15), C.t('brown', 0.24), { t: 3, lift: 6, ink: 3 }); for (const x of [22, 138, 262, 384]) for (const y of [414, 464]) staple(P, x, y, 0.1, 0.62);
}
// The stick the gull's on. (It isn't fooling anybody.)
export const stick = (P, up) => { P.shape(poly(-4, 58, 4, 58, 5, 460, -5, 460), 'wood', { ink: 2.6, shade: 2 }); };
// The top of the stage. The clouds' threads go up behind it.
export function valance(P, t, v) {
  const C = P.C, y = P.top - 14, h = 48, n = 9, w = 420 / n, q = P.still ? 0 : step(t, 8); under(P, poly(-10, y, 410, y, 410, y + h, -10, y + h), 12, 0.3);
  for (let i = 0; i < n; i++) { const x = -10 + i * w, d = S(q * 1.2 + i * 0.8) * 1.2; card(P, [[x, y, true], [x + w, y, true], [x + w, y + h - 12, true], [x + w * 0.76, y + h + 3 + d, false], [x + w * 0.24, y + h + 3 + d, false], [x, y + h - 12, true]], i % 2 ? 'cream' : 'red', { t: 2.6, lift: 0, ink: 3 }); } P.shape(poly(-14, y, 414, y, 414, y + 16, -14, y + 17), C.t('red', -0.24), { ink: 3 });
}
