// Junos. Most of them are cardboard.
import { lerp, rnd, seg, ease, out, back, back as pop, clamp01, poly, TAU } from '../ink.js';
import { juno, hand, shadow, mo, seagull, dez, furry } from '../cast.js';
import { gerald } from '../props.js';
import { cutout, junoBack, warm } from './juno.js';
import { you } from './feed.js';
import { lemon } from './found.js';
import { card as ply } from '../paper.js';
import { held } from '../rips.js';
import { boing } from '../folds.js';
import { words } from '../words.js';
const S = Math.sin;
const AT = Array.from({ length: 9 }, (_, i) => [72 + (i % 3) * 128, 262 + Math.floor(i / 3) * 158]);
// A proper crack: wide where it starts, thin where it stops, with a torn white edge.
const crack = (P, pts, w) => {
  const n = pts.length / 2, side = (k, W) => Array.from({ length: n }, (_, i) => [pts[i * 2] + k * W * (1 - i / (n - 0.6)) * (i % 2 ? 1 : 0.75), pts[i * 2 + 1] + (i % 2 ? 3 : -3)]), P2 = W => [...side(-1, W), ...side(1, W).reverse()].flat(); P.flat(poly(...P2(w + 6)), 'white'); P.flat(poly(...P2(w)), 'ink');
};

// Three photos, all smiling, stuck on a door that isn't hers.
const flyer = (P, x, y, a, s, words, t) => P.at(x, y, s, a, () => { const C = P.C; P.dark(poly(-66, -86, 78, -88, 80, 96, -64, 98), 0.3); P.shape(poly(-72, -92, 72, -94, 74, 88, -70, 90), 'white', { ink: 3.6, shade: 4 }); const d = poly(-60, -80, 60, -82, 60, 34, -60, 36); P.shape(d, C.t('teal', 0.3), { ink: 2.6 }); P.clip(d, () => cutout(P, 0, 58, 0.72, { stick: false, mood: 'grin' })); words.split('\n').forEach((l, i, L) => P.letters(l, 0, 58 + i * 20 + (L.length < 2 ? 8 : 0), l.length > 11 ? 18 : 22, 'red', { weight: 900 })); });
function hallway(P) {
  const C = P.C; P.fill(C.t('sage', 0.12)); for (let i = 0; i < 9; i++) P.flat(poly(i * 52 - 14, 0, i * 52 + 8, 0, i * 52 + 8, 560, i * 52 - 14, 560), C.t('sage', 0.24), 0.8); P.shape(poly(-10, 420, 410, 416, 410, 436, -10, 440), 'cream', { ink: 3.2 }); P.flat(poly(-10, 438, 410, 434, 410, 700, -10, 700), C.t('teal', -0.08)); P.shape(poly(-10, 690, 410, 686, 410, 706, -10, 710), 'cream', { ink: 3.4 }); P.flat(poly(-10, 708, 410, 704, 410, 900, -10, 900), C.t('red', -0.18)); for (let i = 0; i < 6; i++) P.stroke([-10, 730 + i * 30, 410, 726 + i * 30], 2, C.t('red', -0.35), { flat: true });
  P.dark(poly(92, 160, 326, 156, 330, 706, 96, 712), 0.34); P.shape(poly(74, 142, 326, 138, 328, 700, 72, 704), 'cream', { ink: 4, shade: 6 }); P.shape(poly(92, 160, 308, 157, 310, 698, 90, 700), 'navy', { ink: 3.8, shade: 9 }); for (const [y, h] of [[190, 160], [470, 190]]) for (const x of [112, 208]) P.shape(poly(x, y, x + 82, y - 1, x + 82, y + h, x, y + h + 1), C.t('navy', 0.1), { ink: 2.6, shade: [0, 5] });
  P.oval(288, 432, 11, 11, 'gold', { ink: 3, shade: 3 }); P.shape(poly(166, 374, 234, 372, 235, 392, 166, 394), 'gold', { ink: 2.8 }); P.letters('9A', 200, 300, 46, 'gold', { weight: 900 }); P.shape(poly(104, 716, 296, 712, 318, 760, 84, 764), C.t('gold', -0.2), { ink: 3.4, shade: [0, 5] }); P.letters('GO AWAY\n(please)', 200, 734, 20, 'ink', { weight: 900 });
  // Your own front door: an umbrella that's never dry, boots, a hook with a hoodie on it.
  P.dark('330,716 364,706 404,716 366,728', 0.3); for (const [x, a, c] of [[352, -0.13, 'gold'], [374, 0.12, 'red']]) P.at(x, 700, 1, a, () => { P.limb([0, 0, 0, -138], [5, 5], 'brown', { ink: 2.4 }); P.stroke([0, -136, 2, -156, 16, -154, 16, -142], 8, 'ink'); P.stroke([0, -136, 2, -156, 16, -154, 16, -142], 3.6, C.t('brown', 0.3), { flat: true }); P.shape([[-6, -116, true], [6, -116, true], [14, -30, true], [-14, -30, true]], c, { ink: 3, shade: [4, 0] }); P.stroke([0, -112, 1, -34], 1.8, C.t(c, -0.35), { flat: true }); }); P.shape(poly(336, 640, 396, 638, 390, 716, 342, 718), C.t('teal', 0.24), { ink: 3.6, shade: 6 }); P.stroke([339, 660, 393, 658], 4, 'cream', { flat: true }); P.stroke([341, 698, 391, 696], 4, 'cream', { flat: true });
  P.dark('-6,732 30,722 76,732 34,744', 0.3); for (const [x, c] of [[6, 0], [38, -0.12]]) { P.shape([[x, 656, true], [x + 24, 654, true], [x + 25, 704], [x + 42, 716], [x + 43, 730, true], [x - 1, 732, true]], C.t('gold', c), { ink: 3.4, shade: 5 }); P.stroke([x - 1, 727, x + 43, 725], 4, C.t('brown', -0.1), { flat: true }); P.stroke([x + 1, 666, x + 23, 664], 3, C.t('gold', c - 0.25), { flat: true }); }
  P.shape(poly(6, 236, 62, 233, 63, 251, 6, 254), C.t('brown', 0.2), { ink: 3 }); for (const x of [18, 48]) P.oval(x, 246, 5, 6, 'gold', { ink: 2.4 });
}
// One of the nine, in its frame.
function card(P, i, t, v, C) {
  const real = i === v.real, fell = (v.fallen || []).includes(i), sc = real ? v.scare || 0 : 0, [x, y] = AT[i], bg = [C.t('teal', 0.2), 'gold', C.t('pink', 0.1), C.t('sage', 0.1), C.t('red', 0.25), C.t('teal', 0.35), 'pink', C.t('gold', 0.2), C.t('sage', -0.05)][i], sh = v.shuf ? S(v.shuf * 20 + i) * 8 * v.shuf : 0, over = v.over === i ? 1 : 0, jit = sc > 0.55 ? S(t * 46) * 2.6 * sc : 0;
  P.at(x + sh, y, 1 + over * 0.04, (rnd(i + 3) - 0.5) * 0.05, () => {
    P.dark(poly(-50, -64, 64, -66, 66, 78, -48, 80), 0.32); P.shape(poly(-56, -70, 56, -71, 57, 70, -56, 71), 'white', { ink: 3.6, shade: 4 }); const d = poly(-47, -61, 47, -62, 48, 60, -47, 61); P.shape(d, fell ? C.t('ink', 0.18) : bg, { ink: 2.8 });
    P.clip(d, () => {
      if (v.gone === i) { P.fill(C.t('ink', 0.16)); P.stroke([-18, -30, 14, -8, -16, 18], 3, C.t('ink', 0.4), { flat: true }); P.at(2, 26, 1, -0.12, () => { P.shape(poly(-40, -18, 40, -20, 41, 19, -39, 20), 'cream', { ink: 2.6 }); P.letters('BROKEN', 1, 8, 22, 'red', { weight: 900 }); }); return; }
      if (fell) { cutout(P, 4, 66, 0.62, { stick: false, turn: -1, a: 1.2, back: 'FAKE' }); return; }
      const lean = real ? clamp01((sc - 0.25) * 1.6) : 0, gx = v.gull ? clamp01(Math.abs(v.gull[0] - x) / 90) * Math.sign(v.gull[0] - x) : 0;
      if (real && sc < 0.12) cutout(P, 0, 62, 0.74, { stick: false });
      if (real) juno(P, jit - gx * 14 * lean, 62 + lean * 12, 0.74, { t: sc < 0.12 ? 0.4 : t, mood: sc > 0.6 ? 'o' : sc > 0.3 ? 'flat' : 'smile', eyes: v.lv < 2 && sc < 0.4 && t % 4.4 < 0.16 ? 0 : 1, look: sc > 0.3 ? [gx * 4, 2] : [0, 0], tilt: 0.05 - gx * 0.24 * lean, armsFront: () => { if (lean > 0.4) for (const s of [-1, 1]) { P.limb([s * 66, 60, s * 92, 10, s * 48, -40 + (1 - lean) * 60], [38, 34, 28], 'gold', { ink: 3.4, shade: 6 }); hand(P, s * 42, -54 + (1 - lean) * 60, s < 0 ? -0.9 : -2.2, C.skinJ, 'open', 1.25); } } });
      else cutout(P, 0, 62, 0.74, { stick: false });
    });
    const on = over && v.on > 0 ? clamp01(v.on / 0.95) : 0; if (on > 0) P.stroke(poly(-56, -70, 56, -71, 57, 70, -56, 71, -56, -70).slice(0, Math.max(2, Math.ceil(on * 5))), 9, 'gold', { flat: true });
  });
}
const bubble = (P, x, y, w, h, text, tail, o = {}) => P.at(x, y, o.s || 1, o.a || 0, () => { const C = P.C; P.shape([[-w / 2, -h / 2 + 10], [-w / 2 + 12, -h / 2], [w / 2 - 12, -h / 2 - 2], [w / 2, -h / 2 + 12], [w / 2, h / 2 - 12], [w / 2 - 12, h / 2], [tail + 20, h / 2, true], [tail + 2, h / 2 + 34, true], [tail - 8, h / 2, true], [-w / 2 + 12, h / 2], [-w / 2, h / 2 - 12]], o.bg || 'white', { ink: 4.4, shade: 5, dark: 0.18 }); const L = text.split('\n'), z = o.z || 30; P.letters(text, 0, z * 0.34 - (L.length - 1) * z * 0.5, z, o.color || 'ink', { weight: 900 }); });

// The bulbs go out as it gets caught out. (Not before! c: how much of it you've seen through.)
const ARCH = [200, 330];
function bulbs(P, t, c, f) {
  const C = P.C, n = 11, left = Math.round(n * (1 - c)), q = P.still ? 0 : Math.floor(t * 3); for (let i = 0; i < n; i++) { const a = Math.PI * (1 + (i + 0.5) / n), x = ARCH[0] + Math.cos(a) * 128, y = ARCH[1] + S(a) * 162, r = (i * 5) % n, on = r < left, hi = on && (i + q) % 3 === 0, pop = !on && f > 0 && r < left + Math.ceil(n / 3); if (on) P.oval(x, y, hi ? 17 : 14, hi ? 17 : 14, C.t('gold', 0.5), { ink: 0, alpha: 0.4 }); P.oval(x, y, 8.6, 9, on ? (hi ? C.t('gold', 0.55) : 'gold') : C.t('stone', -0.3), { ink: 2.6 }); if (on) P.dot(x - 2.6, y - 3, 2.2, 'white'); else P.stroke([x - 4, y - 3, x - 1, y + 1, x + 1, y - 3, x + 4, y + 2], 1.6); if (pop) for (let j = 0; j < 5; j++) { const b = j * 1.257 + i, l = 12 + (1 - f) * 12; P.stroke([x + Math.cos(b) * l, y + S(b) * l, x + Math.cos(b) * (l + 7 * f), y + S(b) * (l + 7 * f)], 3, 'gold', { flat: true }); } }
}

export default {
  // "say hi!! i'm definitely juno!!"
  'juno-chat': {
    bg(P, o) { const C = P.C; P.fill(C.t('pink', 0.12)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; if (i % 2) P.flat([[200, 330, true], [200 + Math.cos(a) * 700, 330 + S(a) * 700, true], [200 + Math.cos(a + 0.39) * 700, 330 + S(a + 0.39) * 700, true]], C.t('pink', 0.3)); } P.flat(poly(-10, 560, 410, 556, 410, 900, -10, 900), C.t('teal', -0.1)); for (let i = -4; i < 9; i++) P.stroke([200 + (i - 2) * 62, 560, 200 + (i - 2) * 118, 900], 2.2, C.t('teal', -0.24)); P.flat([[60, 640, false], [200, 604, false], [340, 640, false], [340, 700, false], [200, 730, false], [60, 700, false]], C.t('teal', 0.06)); P.shape(poly(-10, 548, 410, 543, 410, 566, -10, 570), 'cream', { ink: 3.6 });
      // The arch the bulbs go in, and a pair of curtains.
      const arch = []; for (let i = 0; i <= 22; i++) { const a = Math.PI * (1 + i / 22); arch.push([ARCH[0] + Math.cos(a) * 142, ARCH[1] + S(a) * 176]); } const inn = arch.map(([x, y]) => [ARCH[0] + (x - ARCH[0]) * 0.8, ARCH[1] + (y - ARCH[1]) * 0.84]).reverse(); ply(P, [[58, 548, true], ...arch, [342, 548, true], [314, 548, true], ...inn, [86, 548, true]], 'cream', { t: 4, lift: 9, ink: 3.6, shade: 5 });
      for (const sd of [-1, 1]) { const X = q => 200 + sd * (200 - q); for (let i = 0; i < 4; i++) { const a = -14 + i * 17, w = 22 - i, tie = 396 + i * 5, d = [[X(a), -10, true], [X(a + w), -10, true], [X(a * 0.62 + w * 0.7), tie, false], [X(a * 0.9 + w * 1.15), 566, true], [X(a * 0.9), 566, true], [X(a * 0.62 - 2), tie, false]]; P.shape(d, C.t('red', i % 2 ? -0.06 : 0.1), { ink: 3, shade: [sd * 4, 0] }); } P.limb([X(-8), 402, X(20), 410, X(46), 398], [11, 11], 'gold', { ink: 2.8 }); P.limb([X(38), 404, X(40), 424, X(36), 446], [9, 13], 'gold', { ink: 2.8 }); for (const q of [-4, 0, 4]) P.stroke([X(36) + q, 436, X(35) + q * 1.4, 454], 2, C.t('gold', -0.3)); }
      gerald(P, 312, 536, 0.62, {}); warm(P, 'juno', 'juno:grin'); },
    live(P, t, v, o) {
      const C = P.C, c = v.crack || 0, f = v.flash || 0, talk = v.talk && t * 6 % 2 < 1, j = f > 0 ? S(t * 60) * 7 * f : 0; P.light('200,190 296,270 300,440 200,548 100,440 104,270', 0.22, 'white'); bulbs(P, t, c, f);
      cutout(P, 190 + j, 470, 1.24, { stick: false, mood: talk ? 'grin' : 'smile', rim: 1 + c * 0.5, a: S(t * 1.4) * 0.014 + (f > 0 ? S(t * 30) * 0.03 : 0) });
      if (c > 0.2) crack(P, [146 + j, 322, 170 + j, 348, 158 + j, 370, 182 + j, 392, 172 + j, 412, 190 + j, 436], 8); if (c > 0.5) { crack(P, [250 + j, 318, 228 + j, 346, 244 + j, 368, 222 + j, 392, 232 + j, 410, 214 + j, 428], 8); P.at(262 + j, 402, 1, 0.4 + S(t * 2) * 0.04, () => { P.shape(poly(-14, -16, 22, -10, 14, 22, -10, 14), C.t('gold', -0.1), { ink: 3 }); }); }
      if (c >= 0.99) for (const [x, y, a] of [[150, 372, -0.3], [236, 440, 0.2]]) P.at(x + j, y, 1, a, () => P.oval(0, 0, 15, 11, 'gold', { ink: 3 }));
    },
    fg() {},
    // The face comes off.
    reveal(P, t, k, v, o, St) {
      const C = P.C, off = seg(k, 0.12, 0.44), up = ease(seg(k, 0.22, 0.42)); St.pic(P, 'bg'); bulbs(P, 0, 1, 0); P.wash('ink', 0.3 * up); P.at(190, lerp(900, 612, up), 1, 0, () => { mo(P, 0, 0, 1.9, { t, mood: k > 0.46 ? 'sad' : 'happy', look: [S(t * 2) * 5, 5], armL: 1, armR: 0.2, hands: true }); });
      if (off < 1) { const q = off * off; P.at(190 + S(off * 5) * 40, 470 + q * 620, 1, off * 1.6, () => cutout(P, 0, 0, 1.24, { stick: false, turn: Math.cos(off * 7), back: 'JUNO\nNo. 412' })); }
      if (k > 0.42) { const q = back(seg(k, 0.42, 0.52)); P.at(84, 380, 0.74 * q, -0.24 + S(t * 2) * 0.03, () => { P.limb([0, 80, 0, 230], [13, 13], C.t('brown', 0.3), { ink: 3 }); cutout(P, 0, 60, 1, { stick: false, mood: 'grin' }); }); }
      const w = seg(k, 0.56, 0.86); if (w > 0) words(P, 'bulbs', v.word || 'NOT\nJUNO.', 204, 176, 104, w, t, { by: 'me' });
    },
  },
  // Your door. Somebody's put posters up.
  // Dez has been round. The bell works now. That isn't the problem.
  doorbell: {
    bg(P, o) {
      const C = P.C; hallway(P); for (const [x, y, a, c] of [[150, 752, 0.3, 'cream'], [232, 744, -0.25, 'white'], [270, 762, 0.1, 'pink'], [196, 768, -0.08, 'cream'], [118, 770, -0.4, 'white']]) P.at(x, y, 1, a, () => { P.dark(poly(-28, -14, 34, -15, 35, 22, -27, 23), 0.3); P.shape(poly(-31, -18, 31, -19, 32, 18, -30, 19), c, { ink: 2.8 }); P.stroke([-30, -17, 0, 4, 31, -18], 2); });
      P.at(200, 384, 1, 0, () => { P.shape(poly(-26, -10, 22, -14, 28, 22, -20, 26), 'white', { ink: 2.6 }); P.shape(poly(-16, -10, 30, -8, 26, 30, -20, 26), 'cream', { ink: 2.6 }); }); P.shape(poly(334, 318, 396, 316, 398, 432, 332, 434), 'cream', { ink: 3.6, shade: 5 });
    },
    live(P, t, v, o) {
      const C = P.C, u = t % 3.4, moo = u > 1 && u < 2.5 ? Math.min(1, (u - 1) * 6, (2.5 - u) * 6) : 0, push = u > 0.8 && u < 1.3 ? 1 : 0, j = moo * S(t * 40) * 1.6;
      P.at(365 + j, 366, 1, moo * S(t * 9) * 0.05, () => { for (const s of [-1, 1]) { P.shape([s * 18, -28, s * 34, -36, s * 32, -20, s * 20, -16], C.t('brown', 0.1), { ink: 2.6 }); P.shape([s * 10, -34, s * 15, -50, s * 19, -34], 'cream', { ink: 2.4 }); } P.shape('-22,-30 0,-38 22,-30 24,4 18,24 -18,24 -24,4', 'white', { ink: 3.4, shade: 5 }); P.flat('4,-36 22,-30 24,-8 10,-6 2,-20', C.t('brown', -0.2)); P.dot(-9, -14, 3.6, 'ink'); P.dot(10, -14, 3.6, 'cream'); P.shape([-20, 4, 0, -2, 20, 4, 22, 22 + moo * 6, 0, 28 + moo * 10, -22, 22 + moo * 6], 'pink', { ink: 3 }); P.dot(-8, 8, 2.8, 'ink'); P.dot(8, 8, 2.8, 'ink'); if (moo > 0.2) P.shape([-9, 15, 9, 15, 7, 15 + moo * 13, -7, 15 + moo * 13], 'ink', { ink: 2 }); });
      if (moo > 0) { P.letters('MOOO', 298, 268 - moo * 10, 62, 'cream', { edge: 11, weight: 900, tilt: -0.08, write: clamp01((u - 1) * 3), alpha: Math.min(1, moo * 1.5) }); for (const [x, y, x1, y1] of [[330, 340, 312, 330], [328, 370, 306, 372]]) P.stroke([x, y, x1, y1], 5, 'gold', { flat: true }); }
      dez(P, 118, 560, 1.12, { t, mood: moo ? 'grin' : 'worry', look: [3, -1], tilt: 0.06, armsFront: () => { P.limb([-58, 46, -88, 104, -50, 146], [36, 32, 26], C.skinD, { ink: 3.4, shade: 5 }); hand(P, -44, 150, 0.2, C.skinD, 'hold', 1.2); P.at(-30, 134, 1, -0.5, () => { P.limb('0,0 0,-50', [4, 4], C.t('stone', 0.3), { ink: 2.2 }); P.limb('0,22 0,0', [11, 11], 'red', { ink: 2.6 }); }); const hx = lerp(120, 186, push), hy = lerp(10, -112, push); P.limb([58, 46, lerp(96, 118, push), lerp(66, 0, push), hx, hy], [36, 32, 26], C.skinD, { ink: 3.4, shade: 5 }); hand(P, hx + 4, hy - 6, -0.6, C.skinD, 'point', 1.2); } });
    },
    fg() {},
  },
  'juno-door': {
    bg(P, o) { hallway(P); warm(P, 'juno:grin'); },
    live(P, t, v, o) { const kn = Math.pow(Math.max(0, S(t * 1.6)), 14) * S(t * 60) * 3; P.at(kn, 0, 1, 0, () => { flyer(P, 150, 290, -0.08, 1, 'NOT\nHERE!!', t); flyer(P, 262, 366, 0.07, 1, 'NOBODY’S\nKNOCKING!!', t); flyer(P, 134, 552, 0.04, 1, 'KEEP\nSCROLLING!!', t); }); if (Math.abs(kn) > 0.5) for (const [x, y] of [[62, 330], [50, 372], [342, 330], [354, 372]]) P.stroke([x, y, x + (x < 200 ? -20 : 20), y - 6], 6, 'cream', { flat: true }); },
    fg() {},
    // From outside: she did come.
    reveal(P, t, k, v, o, St) {
      // Rip. Rip. Rip. Somebody's tearing them down… from the other side.
      const C = P.C, q = held(P, k, 4, 12), kn = k > 0.5 ? Math.pow(Math.max(0, S(t * 5)), 4) : 0; St.pic(P, 'bg');
      [[150, 290, -0.08, 'NOT\nHERE!!'], [262, 366, 0.07, 'NOBODY’S\nKNOCKING!!'], [134, 552, 0.04, 'KEEP\nSCROLLING!!']].forEach(([x, y, a, w], i) => { const u = seg(q, 0.05 + i * 0.09, 0.27 + i * 0.09), r = Math.min(1, u * 3.2); if (u >= 1) return; const zig = Array.from({ length: 9 }, (_, j) => [(j % 2 ? 9 : -8) + (rnd(i * 9 + j) - 0.5) * 12 + 10, -100 + j * 26, true]); if (u <= 0) return flyer(P, x, y, a, 1, w, t); for (const s of [-1, 1]) { const f = Math.max(0, u - 0.24) / 0.76; P.at(x + s * (r * 12 + f * 90), y + f * f * 720 - r * 4, 1, a + s * (r * 0.09 + f * 1.5), () => { const side = [...zig.map(([X, Y]) => [X - s * 2, Y, true]), [s * 110, 110, true], [s * 110, -110, true]]; P.clip(side, () => flyer(P, 0, 0, 0, 1, w, t)); P.stroke(zig.map(([X, Y]) => [X + s * 1.5, Math.max(-90, Math.min(94, Y)), true]), 7, 'white', { flat: true }); }); } });
      const inn = pop(seg(q, 0.34, 0.54)); if (inn > 0) { P.at(200, lerp(1080, 640, inn), 1.35, S(inn * 5) * 0.05 * (1 - Math.min(1, inn)), () => { junoBack(P, 0, 0, 1, t, {}); P.limb([-68, 62, -108, 26, -64, -76 - kn * 12], [40, 36, 30], 'gold', { shade: 7, ink: 3.4 }); hand(P, -60, -94 - kn * 12, -1.7, C.skinJ, 'fist', 1.2); }); if (kn > 0.4) for (const [x, y, a] of [[70, 480, -0.5], [92, 452, -1.1], [128, 440, -1.6]]) P.stroke([x, y, x + Math.cos(a - 1.2) * 24, y + S(a - 1.2) * 24], 6, 'cream', { flat: true }); }
      const w = seg(k, 0.56, 0.66); if (w > 0) bubble(P, 206, 190, 320, 136, 'LEMON?!\nYou in there?', 60, { s: pop(w), z: 54 }); 
    },
  },
  // Nine of them. One of them's holding very still on purpose.
  'juno-wall': {
    bg(P, o) { warm(P, 'juno'); const C = P.C; P.fill(C.t('red', -0.24)); for (let r = 0; r < 14; r++) for (let c = 0; c < 9; c++) if ((r + c) % 2) P.at(c * 50, r * 66 + 10, 1, 0, () => P.shape('0,-12 9,0 0,12 -9,0', C.t('red', -0.1), { ink: 0 })); P.flat(poly(-10, 690, 410, 686, 410, 900, -10, 900), C.t('brown', -0.3)); P.shape(poly(-10, 676, 410, 672, 410, 696, -10, 700), 'brown', { ink: 3.6, shade: [0, 6] }); P.dark(poly(66, 690, 342, 688, 344, 728, 68, 730), 0.35); P.shape(poly(60, 682, 338, 679, 340, 720, 62, 723), 'gold', { ink: 3.6, shade: [0, 5] }); P.letters('ALL JUNO!! ALL REAL!!', 200, 711, 28, 'ink', { weight: 900 }); },
    live(P, t, v, o) {
      const C = P.C, st = v.p || 'find'; if (st === 'bye') { const z = ease(v.s / 0.5), n = Math.floor(v.s / 1.3), L = v.left; P.wash('ink', 0.5 * z); [-1, 1].forEach((sd, i) => { const real = (sd < 0) === L, X = 200 + sd * 98, j = 0; P.at(X, lerp(900, 470, z), 1, 0, () => { P.shape(poly(-88, -160, 88, -162, 89, 164, -88, 166), 'white', { ink: 4.4, shade: 6 }); const d = poly(-77, -149, 77, -151, 78, 152, -77, 153); P.shape(d, sd < 0 ? C.t('teal', 0.25) : 'gold', { ink: 3 }); P.clip(d, () => { real ? juno(P, 0, 40, 1.05, { t, mood: n < 3 && v.s % 1.3 < 0.6 ? 'grin' : 'smile', tilt: 0.04 }) : cutout(P, 0, 40, 1.05, { stick: false, mood: n < 3 && v.s % 1.3 < 0.6 ? 'grin' : 'smile' }); }); });
          const say = real ? ['Bye!', '…Bye again!'] : [['bye!!', 'don’t go!!'], ['bye!!', 'wait!! stay!!'], ['Bye!', 'see you!!'], ['Bye!', 'Bye.']][v.lv || 0], tx = say[Math.min(1, n)]; if (n < 2 || v.lv < 1) { const q = n < 2 ? clamp01((v.s % 1.3) / 0.16) : 1, m = n > 1 ? 1 : n; bubble(P, X + sd * 2, 258, 178, 74, say[m], sd * -14, { s: back(q), z: say[m].length > 9 ? 29 : 40 }); } }); return; }
      for (let i = 0; i < 9; i++) card(P, i, t, o.gone === undefined ? v : Object.assign({ gone: o.gone }, v), C);
      if (st === 'got') { const [x, y] = AT[v.real]; const q = clamp01(v.s / 0.3); P.at(x, y - 100, back(q), -0.06, () => P.letters('AAAH!', 0, 0, 54, 'cream', { edge: 11, weight: 900 })); }
      if (v.gull) { const gx = v.gull[0], gy = v.gull[1] - 46 * clamp01(((v.scare || 0) - 0.4) * 2.4);  // (she flinches: up it goes, so you can see her)
        P.stroke([gx + 6, -20, gx + 4 + (v.gx || 0) * -1.5, gy * 0.4, gx, gy - 60], 3, 'cream', { flat: true }); P.at(gx, gy + 34, [(v.gx || 0) < -0.3 ? -1 : 1, 1], (v.gx || 0) * 0.02, () => seagull(P, 0, 0, 0.74, t, { fly: 1, look: 1 })); }
    },
    fg() {},
    // The frames fall down. One doesn't. That's her, on Saturday night, looking for you on her phone. And something on it looks back.
    reveal(P, t, k, v, o, St) {
      const C = P.C, z = ease(seg(k, 0.2, 0.44)), g = ease(seg(k, 0.47, 0.6)), sq = S(t * 3) * 3 * g; St.pic(P, 'bg'); P.wash('navy', 0.72 * z); for (let i = 0; i < 9; i++) if (i !== 4) { const [x, y] = AT[i], q = clamp01(seg(k, 0.02 + rnd(i) * 0.14, 0.3 + rnd(i) * 0.14)); if (q < 1) P.at(x, y + q * q * 760, 1, q * (rnd(i * 3) - 0.5) * 2.4, () => P.at(-x, -y, 1, 0, () => card(P, i, t, { real: -1, fallen: q > 0.05 ? [i] : [] }, C))); }
      if (z < 0.2) P.at(0, 0, 1, 0, () => card(P, 4, t, { real: -1 }, C));
      if (z > 0) {
        P.light('200,236 344,300 366,470 300,620 200,664 100,620 34,470 56,300', 0.26 * z, C.t('gold', 0.7)); const jy = lerp(478, 484, z), sc = lerp(0.74, 1.3, z), py = 654 + 60 * (1 - z), jit = g > 0 && g < 1 ? S(t * 50) * 3 : 0;
        P.at(200, jy, sc / 1.3, 0, () => P.at(-200, -484, 1, 0, () => {
          juno(P, 200 + jit, 484, 1.3, { t, mood: g > 0.1 ? 'o' : 'flat', eyes: 1, look: [0, g > 0.1 ? 1 : 4], tilt: g * -0.05 }); P.dark('70,690 74,600 96,548 150,516 200,540 250,516 304,548 326,600 330,690', 0.3 * g);
          // it's peeping over the top of her phone
          const up = back(seg(k, 0.44, 0.54)); if (up > 0) P.clip(poly(-10, 0, 410, 0, 410, py - 60, -10, py - 60), () => mo(P, 200, py + 78 - up * 86, 0.9, { t, noArms: 1, want: 0.35, look: [0, -6], eyes: 1 }));
          P.at(200, py, 1.36, 0.03, () => { P.shape('-37,-48 -31,-54 31,-54 37,-48 37,60 31,66 -31,66 -37,60', 'red', { ink: 3.8, shade: 6, lit: 3 }); P.oval(-22, -38, 6, 6, 'ink', { ink: 2 }); P.shape('0,6 -15,-9 -14,-19 -5,-20 0,-13 5,-20 14,-19 15,-9', 'cream', { ink: 2.4 }); });
          for (const s of [-1, 1]) { P.limb([200 + s * 104, 580, 200 + s * 122, py + 50, 200 + s * 62, py + 30], [54, 50, 42], 'gold', { ink: 3.8, shade: 8 }); for (let i = 0; i < 4; i++) P.limb([200 + s * 58, py + 2 + i * 17, 200 + s * 30, py + i * 17], [17, 15], C.skinJ, { ink: 2.6 }); }
        }));
        // GOT you.
        if (g > 0) for (const s of [-1, 1]) { const hx = lerp(46, 92, g) - sq * 0.4, hy = lerp(560, 452, g) + (s > 0 ? 14 : 0); furry(P, [200 + s * 34, py - 66, 200 + s * lerp(60, 172, g), lerp(570, 566, g), 200 + s * lerp(56, 178, g), lerp(560, 474, g), 200 + s * hx, hy], [32, 32, 30, 28], C.t('gold', 0.52), { ink: 4.4, shade: 5, tufts: 7 }); P.at(200 + s * hx, hy, [s, 1], 0, () => { P.oval(-6, 0, 25, 22, C.t('gold', 0.52), { ink: 3.6, shade: 4 }); for (const j of [-1, 0, 1]) P.dot(-22, j * 11, 4.6, C.t('red', 0.25)); }); }
      }
      const w = seg(k, 0.6, 0.86); if (w > 0) words(P, 'bitten', v.word || 'IT GOT\nME TOO!', 200, 168, 104, w, t, { by: 'juno' });
    },
  },
  // "putting you through!! please hold!!" The real one, on two tin cans and a bit of string. Guess who's sat on it.
  'tin-cans': {
    bg(P, o) {
      const C = P.C; P.fill(C.t('teal', -0.3)); for (let i = 0; i < 6; i++) P.stroke([-10, 128 + i * 88, 410, 124 + i * 88], 3, C.t('teal', -0.44), { flat: true });
      const N = ['JUNO', 'SOUP', 'GULLS', 'NANA', 'BUS', 'DEZ', 'CAKE', 'MR P', 'MOON', 'YOU']; for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { const x = 34 + c * 66 + (r % 2) * 6, y = 86 + r * 88, n = r * 6 + c; P.shape(poly(x - 23, y + 18, x + 23, y + 17, x + 23, y + 33, x - 23, y + 34), 'cream', { ink: 2.2 }); P.letters(N[(n * 3) % 10], x, y + 30, 13, 'ink', { weight: 900 }); P.oval(x, y, 12, 12, C.t('teal', -0.52), { ink: 3 }); P.oval(x, y, 5, 5, 'ink', { ink: 0 }); if (rnd(n + 4) > 0.62) P.dot(x + 21, y - 8, 4.6, rnd(n) > 0.5 ? 'red' : 'gold'); }
      const plug = (a, b, col, sag) => { P.stroke([a[0], a[1], (a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag, b[0], b[1]], 9, 'ink', { flat: true }); P.stroke([a[0], a[1], (a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag, b[0], b[1]], 5, col, { flat: true }); for (const q of [a, b]) P.oval(q[0], q[1], 8, 8, col, { ink: 3 }); }; const at = (r, c) => [34 + c * 66 + (r % 2) * 6, 86 + r * 88];
      plug(at(0, 3), at(1, 5), 'red', 54); plug(at(1, 3), at(2, 5), 'gold', 60); plug(at(3, 4), at(4, 5), C.t('pink', 0), 40); plug(at(5, 0), at(5, 2), 'red', 44); plug(at(6, 1), at(6, 4), 'gold', 40);
      P.wash(C.t('teal', -0.36), 0.42);
      P.shape(poly(-10, 640, 410, 636, 410, 660, -10, 664), 'wood', { ink: 4, shade: [0, 6] }); P.shape(poly(-10, 660, 410, 656, 410, 900, -10, 900), C.t('brown', -0.16), { ink: 3.6 }); for (const [x, X, y, l] of [[14, 194, 700, 'WRONG NUMBERS'], [206, 388, 698, 'LOST CALLS']]) { P.shape(poly(x, y, X, y - 3, X, y + 210, x, y + 210), C.t('brown', -0.08), { ink: 3.2, shade: 4 }); P.stroke([x + 8, y + 9, X - 9, y + 6], 2, C.t('brown', 0.1), { flat: true }); const c = (x + X) / 2; P.shape(poly(c - 58, y + 15, c + 58, y + 14, c + 58, y + 33, c - 58, y + 34), C.t('cream', -0.28), { ink: 2.2 }); P.letters(l, c, y + 30, 14, 'ink', { weight: 900 }); } P.dark(poly(-10, 662, 410, 658, 410, 680, -10, 684), 0.35);
      // On the desk: a bell nobody rings, and a spike with every message it never passed on.
      P.flat('24,642 44,634 118,634 130,644', '#17111c', 0.35); P.shape(poly(30, 636, 98, 635, 96, 644, 32, 645), C.t('stone', -0.4), { ink: 2.8 }); P.shape([[36, 634, true], [38, 616], [52, 604], [64, 601], [77, 604], [90, 616], [92, 633, true]], C.t('gold', -0.12), { ink: 3.2, shade: 5 }); P.oval(64, 598, 5, 4.4, C.t('gold', -0.3), { ink: 2.4 });
      P.shape(poly(142, 636, 200, 635, 198, 645, 144, 646), C.t('wood', -0.3), { ink: 2.8 }); for (let i = 0; i < 6; i++) P.at(171, 632 - i * 7, 1, (rnd(i * 5) - 0.5) * 0.34, () => P.shape(poly(-25, -4, 25, -5, 25, 4, -25, 5), [C.t('cream', -0.1), C.t('pink', -0.05), C.t('gold', 0.1)][i % 3], { ink: 2.2 })); P.stroke([171, 606, 171, 570], 3.4, 'ink', { flat: true });
    },
    live(P, t, v, o) {
      const C = P.C, p = v.p || 'wait', s = v.s || 0, off = p === 'off', ping = p === 'fix' ? clamp01(s / 0.9) : 0, twang = p === 'fix' ? Math.exp(-s * 3.4) * S(s * 34) : 0, send = p === 'send' ? clamp01(s / 1.2) : -1;
      // her window
      const jx = 108, talk = p === 'send' && s < 0.7 ? 'o' : p === 'fix' || off ? 'grin' : p === 'read' ? 'sad' : 'smile'; P.dark(poly(20, 236, 214, 232, 218, 548, 24, 552), 0.34); P.shape(poly(10, 224, 206, 220, 208, 536, 8, 540), 'gold', { ink: 4.6, shade: 7 }); const d = poly(26, 240, 190, 237, 192, 520, 24, 523); P.shape(d, C.t('navy', 0.14), { ink: 3.6 });
      const J = [150, 402]; P.clip(d, () => { juno(P, jx - 8, 432, 1, { t, mood: talk, tilt: 0.05 + twang * 0.04, look: [3, 1], armsFront: () => { P.limb([62, 62, 92, 60, 66, 10], [38, 34, 28], 'gold', { ink: 3.4, shade: 6 }); } }); P.light(poly(26, 240, 80, 239, 30, 520, 24, 523), 0.16, 'white'); });
      // the string: from her can, under the feed, to mine
      const M = [322, 588], sit = off ? 0 : 1, my = lerp(486, 508, sit) + twang * 12, mx = 262; P.stroke([J[0] + 26, J[1] - 4, (J[0] + mx) / 2 + 10, lerp(J[1], my, 0.62), mx, my, lerp(mx, M[0], 0.6), lerp(my, M[1], 0.42), M[0] - 8, M[1] - 24], 7, 'ink', { flat: true }); P.stroke([J[0] + 26, J[1] - 4, (J[0] + mx) / 2 + 10, lerp(J[1], my, 0.62), mx, my, lerp(mx, M[0], 0.6), lerp(my, M[1], 0.42), M[0] - 8, M[1] - 24], 3.4, 'cream', { flat: true });
      const can = (x, y, a, col, k = 1) => P.at(x, y, k, a, () => { P.shape(poly(-22, -20, 20, -22, 21, 22, -21, 21), C.t('stone', 0.2), { ink: 3.6, shade: 5 }); P.shape(poly(-22, -11, 20, -13, 20, 12, -21, 12), col, { ink: 2.4 }); P.letters('SOUP', -1, 7, 18, 'cream', { weight: 900 }); P.oval(20, 0, 6, 21, C.t('stone', -0.1), { ink: 3 }); });
      can(J[0], J[1], -0.06 + twang * 0.05, 'red'); for (let i = 0; i < 3; i++) P.limb([J[0] - 14, J[1] - 12 + i * 11, J[0] + 6, J[1] - 12 + i * 11], [11, 9], C.skinJ, { ink: 2.4 });
      // words on their way down it. One of them's not hers.
      if (send >= 0) for (let i = 0; i < 4; i++) { const u = send * 1.5 - i * 0.12; if (u <= 0 || u >= 1) continue; const past = u > 0.5, q = past ? (u - 0.5) * 2 : u * 2, x = past ? lerp(mx, M[0], q) : lerp(J[0] + 26, mx, q), y = (past ? lerp(my, M[1] - 24, q * q) : lerp(J[1], my, q * q)) - 14, bad = i === 1 && past; P.at(x, y, 1, S(t * 9 + i) * 0.16, () => { P.shape(poly(-17, -10, 17, -11, 18, 10, -17, 11), bad ? 'red' : 'white', { ink: 2.8 }); P.stroke([-10, 0, -3, -3, 3, 3, 10, 0], 2.4, bad ? 'cream' : 'ink', { flat: true }); }); }
      // the feed, being helpful
      if (off) { const u = clamp01(s / 0.7); P.at(mx + u * 70, 470 + u * u * 520 - S(u * 3) * 60, 1, u * 3.4, () => mo(P, 0, 40, 0.72, { t, mood: 'sad', armL: 1, armR: 1 })); }
      else { const hop = ping > 0 ? S(ping * Math.PI) * 74 : 0, busy = p === 'send' && s > 0.45 && s < 1.05; P.at(mx + 4, my - hop - 2, 1, ping > 0 ? S(ping * Math.PI * 2) * 0.3 : 0, () => { mo(P, 0, 0, 0.72, { t, hands: 1, mood: ping > 0 && s < 1.2 ? 'sad' : 'happy', look: p === 'read' ? [-3 + 6 * (S(t * 1.6) > 0 ? 1 : 0), -7] : [-5, 3], armL: busy ? 0.9 : 0.1, armR: busy ? 0.9 + S(t * 26) * 0.3 : 0.15, eyes: 1 }); if (ping <= 0) { P.at(-58, busy ? -78 : -44, 0.8, -0.3, () => { P.shape(poly(-13, -9, 13, -10, 14, 9, -13, 10), 'red', { ink: 2.6 }); P.stroke([-8, 0, 0, -2, 8, 0], 2.2, 'cream', { flat: true }); }); } }); }
      if (twang) for (const [x, y] of [[214, 470], [306, 536]]) for (let i = 1; i < 3; i++) P.stroke([x - 10, y - 14 - i * 9, x, y - 18 - i * 9, x + 10, y - 14 - i * 9], 3, 'cream', { flat: true });
      // me, holding on. Look at my fingers.
      const dk = '#2a2940'; can(M[0], M[1], -1.15 + twang * 0.06, 'teal', 1.25); P.limb([430, 742, 392, 676, 350, 632], [70, 62, 50], 'navy', { ink: 4, shade: 8, cut: true }); for (let i = 0; i < 4; i++) { P.limb([M[0] + 34, M[1] + 26 - i * 15, M[0] + 8, M[1] + 14 - i * 14, M[0] - 18, M[1] + 14 - i * 13], [17, 15, 13], dk, { ink: 2.8, line: '#121019' }); P.limb([M[0] + 2, M[1] + 13 - i * 14, M[0] - 18, M[1] + 14 - i * 13], [14, 13], dk, { ink: 2.2 }); }
    },
    fg() {},
    // One feed, two people. It can't let go of one without the other.
    reveal(P, t, k, v, o, St) {
      // A jack-in-the-box. The feed springs up out of a phone-shaped box, and it's got hold of both of us.
      const C = P.C, q = held(P, k, 4, 12), pop = seg(q, 0.12, 0.46), bob = pop >= 1 && !P.still ? S(t * 3.4) * 8 : 0, y = lerp(960, 540, pop <= 0 ? 0 : pop >= 1 ? 1 : P.still ? ease(pop) : 1 - Math.exp(-5 * pop) * Math.cos(13 * pop)) + bob, sway = P.still ? 0 : S(t * 2.6) * 9; St.pic(P, 'bg'); P.wash('navy', 0.55 * ease(seg(k, 0.02, 0.2))); P.light('200,240 420,480 330,760 70,760 -20,480', 0.14, C.t('gold', 0.5));
      const sides = [[-1, u => juno(P, 84, 566, 1.12, { t, mood: u > 0.42 ? 'sad' : 'o', eyes: 1, look: [3, 1], tilt: 0.05 })], [1, () => you(P, 318, 596, 0.92, t, { empty: 1, noArm: 1, sad: 1, look: [-2.4, 0] })]];
      // the lid flies open, then boing
      const lid = back(seg(q, 0.06, 0.18)), box = seg(q, 0, 0.08); P.at(0, (1 - box) * 260, 1, 0, () => P.at(200, 716, [1, lerp(-0.12, 1, lid)], 0, () => { ply(P, poly(-104, -96, 104, -96, 112, 0, -112, 0), C.t('red', lid > 0.5 ? -0.25 : 0), { t: 4, ink: 4 }); })); if (pop > 0) { boing(P, 200 + sway * 0.2, 800, 200 + sway, y - 10, 104, ['red', 'cream'], { n: 9, bend: sway * 0.6 }); P.clip(poly(-60, -60, 460, -60, 460, pop < 0.3 ? 730 : 930, -60, pop < 0.3 ? 730 : 930), () => mo(P, 200 + sway, y, 1.42, { t, noArms: 1, want: 0.2, look: [S(t * 1.4) * 8, 2] })); }
      sides.forEach(([s, draw], i) => { const u = ease(seg(q, 0.3 + i * 0.05, 0.5 + i * 0.05)); if (u > 0) P.at(s * (1 - u) * 260, 0, 1, 0, () => { P.limb([s < 0 ? 84 : 318, 620, s < 0 ? 84 : 318, 900], [15, 15], C.t('wood', 0.15), { ink: 3.2 }); draw(k); }); });
      P.at(0, (1 - box) * 260, 1, 0, () => { ply(P, poly(84, 716, 316, 714, 306, 920, 94, 920), 'red', { t: 5, lift: 10, ink: 4.4 }); P.flat(poly(94, 742, 306, 740, 305, 752, 95, 754), 'cream', 0.9); P.letters('WIND ME UP', 200, 806, 38, 'cream', { weight: 900 }); });
      const g = ease(seg(q, 0.48, 0.62)); if (g > 0) for (const s of [-1, 1]) { const X = lerp(20, 166, g) - bob * 0.4; furry(P, [200 + s * 40 + sway, y + 128, 200 + s * 100, 706, 200 + s * X, 672], [52, 48, 40], C.t('gold', 0.2), { ink: 4, shade: 7, tufts: 5, fur: 17 }); P.at(200 + s * X, 668, [s, 1], 0, () => { P.oval(0, 0, 28, 25, C.t('gold', 0.24), { ink: 3.6, shade: 4 }); for (const j of [-1, 0, 1]) P.dot(18, j * 12, 5, C.t('red', 0.25)); }); }
      const w = seg(k, 0.6, 0.86); if (w > 0) words(P, 'blocks', (v.word || 'GET US\nBOTH OUT!').replace('BOTH ', 'BOTH\n'), 200, 128, 60, w, t, { by: 'juno', block: 60 });
    },
  },
  // How everybody ended up. o.who, o.out. Seen from about y=150 to y=690.
  portrait: {
    bg(P, o) {
      const C = P.C; if (o.out) { P.fill(C.t('sage', 0.4)); P.oval(320, 250, 44, 44, 'gold', { ink: 0 }); P.flat(poly(-10, 470, 410, 466, 410, 900, -10, 900), C.t('teal', 0.1)); P.shape(poly(-10, 560, 410, 556, 410, 900, -10, 900), C.t('brown', 0.32), { ink: 4 }); } else { P.fill(C.t('navy', -0.3)); for (let i = 0; i < 8; i++) P.stroke([-10, 180 + i * 74, 410, 170 + i * 74], 3, C.t('navy', -0.1), { flat: true }); }
      if (o.who === 'you') you(P, 200, 560, 1.75, 1, { shut: 0, look: [0, 0], noArm: 1 }); if (o.who === 'shadow') { if (o.out) { you(P, 262, 560, 1.6, 1, { noArm: 1 }); P.g.save(); P.g.globalAlpha *= 0.9; P.g.restore(); you(P, 128, 590, 1.5, 1, { dark: 1, noArm: 1 }); } else you(P, 200, 580, 1.75, 1, { dark: 1, noArm: 1 }); } if (o.who === 'juno') juno(P, 200, 560, 2, { t: 1, mood: o.out ? 'grin' : 'sad', eyes: o.out ? undefined : 1, tilt: 0.05 });
      if (!o.out) { for (const s of [-1, 1]) for (const y of [470, 590]) P.at(200 + s * 150, y, [s, 1], 0, () => { P.limb([120, 40, 40, 10, -40, 0], [70, 62, 54], C.t('gold', -0.1), { ink: 5, shade: 8 }); for (let i = 0; i < 3; i++) P.oval(-52, -20 + i * 20, 20, 12, C.t('gold', 0), { ink: 3.4 }); }); }
    },
    live() {}, fg() {},
  },
};
