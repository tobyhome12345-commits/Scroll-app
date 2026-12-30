// Junos. Most of them are cardboard.
import { lerp, rnd, seg, ease, out, back, clamp01, poly, TAU } from '../ink.js';
import { juno, hand, shadow, mo, seagull, dez } from '../cast.js';
import { gerald } from '../props.js';
import { cutout, junoBack, warm } from './juno.js';
import { you } from './feed.js';
import { lemon } from './found.js';
const S = Math.sin;
const AT = Array.from({ length: 9 }, (_, i) => [72 + (i % 3) * 128, 262 + Math.floor(i / 3) * 158]);
const crack = (P, pts, w) => { P.stroke(pts, w + 5, 'white', { flat: true }); P.stroke(pts, w, 'ink', { flat: true }); };

// Three photos, all smiling, stuck on a door that isn't hers.
const flyer = (P, x, y, a, s, words, t) => P.at(x, y, s, a, () => { const C = P.C; P.dark(poly(-66, -86, 78, -88, 80, 96, -64, 98), 0.3); P.shape(poly(-72, -92, 72, -94, 74, 88, -70, 90), 'white', { ink: 3.6, shade: 4 }); const d = poly(-60, -80, 60, -82, 60, 34, -60, 36); P.shape(d, C.t('teal', 0.3), { ink: 2.6 }); P.clip(d, () => cutout(P, 0, 58, 0.72, { stick: false, mood: 'grin' })); words.split('\n').forEach((l, i, L) => P.letters(l, 0, 58 + i * 20 + (L.length < 2 ? 8 : 0), l.length > 11 ? 18 : 22, 'red', { weight: 900 })); });
function hallway(P) {
  const C = P.C; P.fill(C.t('sage', 0.12)); for (let i = 0; i < 9; i++) P.flat(poly(i * 52 - 14, 0, i * 52 + 8, 0, i * 52 + 8, 560, i * 52 - 14, 560), C.t('sage', 0.24), 0.8); P.shape(poly(-10, 420, 410, 416, 410, 436, -10, 440), 'cream', { ink: 3.2 }); P.flat(poly(-10, 438, 410, 434, 410, 700, -10, 700), C.t('teal', -0.08)); P.shape(poly(-10, 690, 410, 686, 410, 706, -10, 710), 'cream', { ink: 3.4 }); P.flat(poly(-10, 708, 410, 704, 410, 900, -10, 900), C.t('red', -0.18)); for (let i = 0; i < 6; i++) P.stroke([-10, 730 + i * 30, 410, 726 + i * 30], 2, C.t('red', -0.35), { flat: true });
  P.dark(poly(92, 160, 326, 156, 330, 706, 96, 712), 0.34); P.shape(poly(74, 142, 326, 138, 328, 700, 72, 704), 'cream', { ink: 4, shade: 6 }); P.shape(poly(92, 160, 308, 157, 310, 698, 90, 700), 'navy', { ink: 3.8, shade: 9 }); for (const [y, h] of [[190, 160], [470, 190]]) for (const x of [112, 208]) P.shape(poly(x, y, x + 82, y - 1, x + 82, y + h, x, y + h + 1), C.t('navy', 0.1), { ink: 2.6, shade: [0, 5] });
  P.oval(288, 432, 11, 11, 'gold', { ink: 3, shade: 3 }); P.shape(poly(166, 374, 234, 372, 235, 392, 166, 394), 'gold', { ink: 2.8 }); P.letters('9A', 200, 300, 46, 'gold', { weight: 900 }); P.shape(poly(104, 716, 296, 712, 318, 760, 84, 764), C.t('gold', -0.2), { ink: 3.4, shade: [0, 5] }); P.letters('GO AWAY\n(please)', 200, 734, 20, 'ink', { weight: 900 });
}
// One of the nine, in its frame.
function card(P, i, t, v, C) {
  const real = i === v.real, fell = (v.fallen || []).includes(i), sc = real ? v.scare || 0 : 0, [x, y] = AT[i], bg = [C.t('teal', 0.2), 'gold', C.t('pink', 0.1), C.t('sage', 0.1), C.t('red', 0.25), C.t('teal', 0.35), 'pink', C.t('gold', 0.2), C.t('sage', -0.05)][i], sh = v.shuf ? S(v.shuf * 20 + i) * 8 * v.shuf : 0, over = v.over === i ? 1 : 0, jit = sc > 0.55 ? S(t * 46) * 2.6 * sc : 0;
  P.at(x + sh, y, 1 + over * 0.04, (rnd(i + 3) - 0.5) * 0.05, () => {
    P.dark(poly(-50, -64, 64, -66, 66, 78, -48, 80), 0.32); P.shape(poly(-56, -70, 56, -71, 57, 70, -56, 71), 'white', { ink: 3.6, shade: 4 }); const d = poly(-47, -61, 47, -62, 48, 60, -47, 61); P.shape(d, fell ? C.t('ink', 0.18) : bg, { ink: 2.8 });
    P.clip(d, () => {
      if (v.gone === i) { P.fill(C.t('ink', 0.16)); P.stroke([-18, -30, 14, -8, -16, 18], 3, C.t('ink', 0.4), { flat: true }); P.at(2, 26, 1, -0.12, () => { P.shape(poly(-40, -18, 40, -20, 41, 19, -39, 20), 'cream', { ink: 2.6 }); P.letters('BACK SOON!', 1, 7, 17, 'red', { weight: 900 }); }); return; }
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

export default {
  // "say hi!! i'm definitely juno!!"
  'juno-chat': {
    bg(P, o) { const C = P.C; P.fill(C.t('pink', 0.12)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; if (i % 2) P.flat([[200, 330, true], [200 + Math.cos(a) * 700, 330 + S(a) * 700, true], [200 + Math.cos(a + 0.39) * 700, 330 + S(a + 0.39) * 700, true]], C.t('pink', 0.3)); } P.flat(poly(-10, 560, 410, 556, 410, 900, -10, 900), C.t('teal', -0.1)); P.shape(poly(-10, 548, 410, 543, 410, 566, -10, 570), 'cream', { ink: 3.6 }); gerald(P, 346, 520, 0.9, {}); warm(P, 'juno', 'juno:grin'); },
    live(P, t, v, o) {
      const C = P.C, c = v.crack || 0, f = v.flash || 0, talk = v.talk && t * 6 % 2 < 1, j = f > 0 ? S(t * 60) * 7 * f : 0; P.light('200,130 330,230 330,440 200,560 70,440 70,230', 0.22, 'white');
      cutout(P, 190 + j, 470, 1.24, { stick: false, mood: talk ? 'grin' : 'smile', rim: 1 + c * 0.5, a: S(t * 1.4) * 0.014 + (f > 0 ? S(t * 30) * 0.03 : 0) });
      if (c > 0.2) crack(P, [150 + j, 330, 176 + j, 366, 164 + j, 398, 190 + j, 430], 4); if (c > 0.5) { crack(P, [246 + j, 324, 224 + j, 360, 240 + j, 388, 214 + j, 420], 4); P.at(262 + j, 402, 1, 0.4 + S(t * 2) * 0.04, () => { P.shape(poly(-14, -16, 22, -10, 14, 22, -10, 14), C.t('gold', -0.1), { ink: 3 }); }); }
      if (c >= 0.99) for (const [x, y, a] of [[150, 372, -0.3], [236, 440, 0.2]]) P.at(x + j, y, 1, a, () => P.oval(0, 0, 15, 11, 'gold', { ink: 3 }));
    },
    fg() {},
    // The face comes off.
    reveal(P, t, k, v, o, St) {
      const C = P.C, off = seg(k, 0.12, 0.44), up = ease(seg(k, 0.22, 0.42)); St.pic(P, 'bg'); P.wash('ink', 0.3 * up); P.at(190, lerp(900, 612, up), 1, 0, () => { mo(P, 0, 0, 1.9, { t, mood: k > 0.46 ? 'sad' : 'happy', look: [S(t * 2) * 5, 5], armL: 1, armR: 0.2, hands: true }); });
      if (off < 1) { const q = off * off; P.at(190 + S(off * 5) * 40, 470 + q * 620, 1, off * 1.6, () => cutout(P, 0, 0, 1.24, { stick: false, turn: Math.cos(off * 7), back: 'JUNO\nNo. 412' })); }
      if (k > 0.42) { const q = back(seg(k, 0.42, 0.52)); P.at(84, 380, 0.74 * q, -0.24 + S(t * 2) * 0.03, () => { P.limb([0, 80, 0, 230], [13, 13], C.t('brown', 0.3), { ink: 3 }); cutout(P, 0, 60, 1, { stick: false, mood: 'grin' }); }); }
      const w = seg(k, 0.56, 0.86); if (w > 0) P.letters(v.word || 'NOT\nJUNO.', 214, 180, 124, 'cream', { by: 'me', write: w, edge: 16, weight: 900, lead: 0.86 });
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
      const C = P.C, u = seg(k, 0.06, 0.36), kn = k > 0.4 ? Math.pow(Math.max(0, S(t * 5)), 4) : 0; St.pic(P, 'bg'); if (u < 1) [[150, 290, -0.08, 'NOT\nHERE!!'], [262, 366, 0.07, 'NOBODY’S\nKNOCKING!!'], [134, 552, 0.04, 'KEEP\nSCROLLING!!']].forEach(([x, y, a, w], i) => { const q = clamp01(u * 1.6 - i * 0.22); flyer(P, x + q * (i % 2 ? 190 : -170), y + q * q * 620, a + q * (i % 2 ? 2 : -2), 1, w, t); });
      const inn = ease(seg(k, 0.26, 0.5)); P.at(200, lerp(1080, 640, inn), 1.35, 0, () => { junoBack(P, 0, 0, 1, t, {}); P.limb([-68, 62, -108, 26, -64, -76 - kn * 12], [40, 36, 30], 'gold', { shade: 7, ink: 3.4 }); hand(P, -60, -94 - kn * 12, -1.7, C.skinJ, 'fist', 1.2); }); if (kn > 0.4) for (const [x, y, a] of [[70, 480, -0.5], [92, 452, -1.1], [128, 440, -1.6]]) P.stroke([x, y, x + Math.cos(a - 1.2) * 24, y + S(a - 1.2) * 24], 6, 'cream', { flat: true });
      const w = seg(k, 0.52, 0.62); if (w > 0) bubble(P, 206, 190, 320, 136, 'LEMON?!\nYou in there?', 60, { s: back(w), z: 54 }); 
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
      if (v.gull) { const [gx, gy] = v.gull; P.stroke([gx + 6, -20, gx + 4 + (v.gx || 0) * -1.5, gy * 0.4, gx, gy - 60], 3, 'cream', { flat: true }); P.at(gx, gy + 34, [(v.gx || 0) < -0.3 ? -1 : 1, 1], (v.gx || 0) * 0.02, () => seagull(P, 0, 0, 0.74, t, { fly: 1, look: 1 })); }
    },
    fg() {},
    // The frames fall down. One doesn't. There's glass in it.
    reveal(P, t, k, v, o, St) {
      const C = P.C, z = ease(seg(k, 0.2, 0.48)); St.pic(P, 'bg'); P.wash('ink', 0.35 * z); for (let i = 0; i < 9; i++) if (i !== 4) { const [x, y] = AT[i], q = clamp01(seg(k, 0.02 + rnd(i) * 0.14, 0.3 + rnd(i) * 0.14)); if (q < 1) P.at(x, y + q * q * 760, 1, q * (rnd(i * 3) - 0.5) * 2.4, () => P.at(-x, -y, 1, 0, () => card(P, i, t, { real: -1, fallen: q > 0.05 ? [i] : [] }, C))); }
      P.at(200, lerp(420, 470, z), lerp(0.8, 1, z), S(t * 24) * 0.006, () => { P.shape(poly(-140, -210, 140, -212, 142, 236, -140, 238), 'gold', { ink: 5, shade: 9 }); const d = poly(-120, -190, 120, -192, 121, 214, -120, 216); P.shape(d, C.t('navy', 0.12), { ink: 4 }); P.clip(d, () => { juno(P, 0, 70, 1.42, { t, mood: k > 0.4 ? 'sad' : 'o', eyes: 1, look: [0, 1], armsFront: br => { for (const s of [-1, 1]) { P.limb([s * 66, 62, s * 92, 66, s * 58, 14], [38, 34, 30], 'gold', { ink: 3.4, shade: 6 }); P.at(s * 54, 0, [s, 1], 0, () => hand(P, 0, 0, -1.45, C.skinJ, 'open', 1.3, { spread: 1.3 })); } } }); P.light(poly(-120, -190, -30, -190, -90, 214, -120, 214), 0.2, 'white'); P.light(poly(20, -190, 60, -190, 0, 214, -40, 214), 0.12, 'white'); });
        // the feed's got hold of the frame
        for (const s of [-1, 1]) P.at(s * 142, 60, [s, 1], 0, () => { P.limb([190, 60, 80, 20, 8, 0], [60, 54, 48], C.t('gold', -0.1), { ink: 4, shade: 7 }); for (let i = 0; i < 3; i++) P.oval(-8, -20 + i * 20, 17, 12, C.t('gold', -0.04), { ink: 3 }); }); });
      const w = seg(k, 0.54, 0.84); if (w > 0) P.letters(v.word || 'IT GOT\nME TOO!', 200, 168, 100, 'cream', { by: 'juno', write: w, edge: 15, weight: 900, lead: 0.86 });
    },
  },
  // "there's only one me!! ignore the other one!!"
  'two-junos': {
    bg(P, o) { const C = P.C; P.fill(C.t('teal', 0.16)); P.flat(poly(200, -10, 410, -10, 410, 900, 200, 900), C.t('gold', 0.06)); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { P.dot(28 + j * 48, 60 + i * 74 + (j % 2) * 36, 6, C.t('teal', 0.34)); P.dot(228 + j * 48, 60 + i * 74 + (j % 2) * 36, 6, C.t('gold', 0.3)); } P.flat(poly(-10, 620, 410, 616, 410, 900, -10, 900), C.t('red', -0.1)); P.shape(poly(-10, 608, 410, 604, 410, 626, -10, 630), 'cream', { ink: 3.6 }); },
    live(P, t, v, o) {
      const C = P.C, L = v.left === undefined ? true : v.left; [-1, 1].forEach((sd, i) => { const real = (sd < 0) === L, pick = v.pick || 0, X = 200 + sd * 102, talk = v.talk && (t * 5 + i * 0.7) % 2 < 1, step = pick && real ? 1 : 0, fl = pick && !real ? 1 : 0; P.dark([X - 80, 640, X, 624, X + 84, 640, X, 662], 0.3);
        if (real && !step && v.lv > 0) cutout(P, X, 440, 1.06, { stick: false, a: S(t * 1.3) * 0.016 }); if (real) juno(P, X, 440 - step * 14, 1.06 + step * 0.06, { t: t + i, mood: step ? 'grin' : talk ? 'grin' : 'smile', tilt: S(t * 1.1) * 0.03, body: '-78,190 -76,104 -68,52 -46,24 -16,12 0,26 18,12 48,24 68,54 76,106 78,190' }); else cutout(P, X, 440 + fl * 20, 1.06, { stick: fl, mood: talk ? 'grin' : 'smile', rim: v.told || fl ? 1.5 : 1, a: S(t * 1.3) * 0.016 + fl * 0.5, turn: fl ? -1 : 1, back: 'FAKE' }); });
      P.shape(poly(194, 120, 206, 120, 207, 640, 194, 640), 'cream', { ink: 3.6 });
      P.shape(poly(-10, 580, 410, 576, 410, 612, -10, 616), 'wood', { ink: 4, shade: [0, 7] }); P.shape(poly(-10, 612, 410, 608, 410, 900, -10, 900), C.t('red', -0.1), { ink: 3.6 }); P.dark(poly(-10, 614, 410, 610, 410, 630, -10, 634), 0.35); if (v.told) P.letters('CARDBOARD', L ? 302 : 98, 604, 24, 'ink', { weight: 900 });
    },
    fg() {},
    reveal(P, t, k, v, o, St) {
      const C = P.C, z = ease(seg(k, 0.06, 0.34)), sq = 0.5 + 0.5 * S(t * 3); St.pic(P, 'bg'); P.wash('navy', 0.5 * z); P.light('200,60 360,330 330,700 200,760 70,700 40,330', 0.12, C.t('gold', 0.5));
      juno(P, 200, 480, lerp(1.06, 1.5, z), { t, mood: k > 0.4 ? 'sad' : 'grin', eyes: 1, look: [0, 2], body: '-78,190 -76,104 -68,52 -46,24 -16,12 0,26 18,12 48,24 68,54 76,106 78,190' }); const g = ease(seg(k, 0.26, 0.5)); if (g > 0) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const y = 566 + i * 58, X = lerp(430, 34 - sq * 8, g); P.limb([200 + s * 330, y + 50, 200 + s * 150, y + 8, 200 + s * X, y], [54, 50, 42], C.t('gold', i % 2 ? -0.16 : -0.06), { ink: 4, shade: 7 }); P.at(200 + s * X, y, [s, 1], 0, () => { P.oval(0, 0, 27, 24, C.t('gold', -0.02), { ink: 3.6, shade: 4 }); for (const j of [-1, 0, 1]) P.dot(-18, j * 12, 5, C.t('red', 0.25)); }); }
      const p = seg(k, 0.4, 0.5); if (p > 0) for (const [x, y] of [[92, 330], [318, 300]]) P.at(x, y, back(p), 0, () => { for (let r = 1; r < 5; r++) P.oval(0, 0, r * 8, r * 10, null, { ink: 3, line: 'cream' }); });
      const w = seg(k, 0.54, 0.84); if (w > 0) P.letters(v.word || 'STOP\nTOUCHING!', 200, 166, 92, 'cream', { by: 'juno', write: w, edge: 14, weight: 900, lead: 0.88 });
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
