// Where the feed keeps things, how it looks for you, and a handshake it wasn't
// supposed to see.
import { lerp, rnd, seg, ease, out, back, clamp01, poly, H, TAU } from '../ink.js';
import { held, ripline, half, parting, tag } from '../rips.js';
import { iris } from '../folds.js';
import { words } from '../words.js';
import { hand, shadow, mo, eye } from '../cast.js';
import { sign, phone } from '../props.js';
import { phoneBack } from './found.js';
const S = Math.sin, DARK = '#15131f';

const wall = (P, c, d) => { const C = P.C; P.fill(c); for (let i = 0; i < 9; i++) P.flat(poly(i * 50 - 10, 0, i * 50 + 14, 0, i * 50 + 14, 700, i * 50 - 10, 700), d, 0.6); };
// A snapshot with somebody in it who the feed would rather wasn't.
const snap = (P, i, t, s = 1) => { const C = P.C, bg = [C.t('sage', 0.2), C.t('pink', 0.2), 'gold', C.t('teal', 0.3), C.t('red', 0.3), C.t('gold', 0.4)][i % 6]; P.at(0, 0, s, 0, () => { P.dark(poly(-58, -66, 68, -68, 70, 84, -56, 86), 0.3); P.shape(poly(-62, -72, 62, -73, 63, 76, -61, 77), 'white', { ink: 3.4, shade: 4 }); const d = poly(-52, -62, 52, -63, 52, 46, -52, 47); P.shape(d, bg, { ink: 2.6 }); P.clip(d, () => { P.flat(poly(-60, 22, 60, 20, 60, 60, -60, 60), C.t('brown', 0.3)); shadow(P, (i % 3 - 1) * 14, 58, 0.31, { t: t + i, wake: 1, wave: i % 2 ? 1 : 0, solid: 0.92, color: DARK }); }); P.letters(['LOOK UP', 'STOP', 'IT’S ME', 'PSST', 'HI', 'WAIT'][i % 6], 0, 68, 19, 'ink'); }); };

export default {
  // Under the stairs of the feed. v.lift: somebody rattling the doors.
  'mo-cupboard': {
    bg(P, o) {
      const C = P.C; wall(P, C.t('gold', 0.12), C.t('gold', -0.04)); P.flat(poly(-10, 690, 410, 686, 410, 900, -10, 900), C.t('red', -0.1)); for (let i = -4; i < 9; i++) P.stroke([200 + (i - 2) * 60, 694, 200 + (i - 2) * 96, 900], 2.2, C.t('red', -0.3)); for (let i = 0; i < 7; i++) P.stroke([20 + i * 62, 728 + (i % 3) * 40, 62 + i * 62, 727 + (i % 3) * 40], 2.2, C.t('red', -0.3)); P.shape(poly(-10, 676, 410, 672, 410, 694, -10, 698), 'cream', { ink: 3.6, shade: [0, 6] });
 P.dark(poly(56, 220, 372, 214, 380, 700, 60, 706), 0.36);
      P.shape(poly(40, 190, 360, 184, 362, 684, 38, 690), 'teal', { ink: 5, shade: 9 }); P.shape(poly(28, 170, 372, 164, 372, 196, 28, 202), C.t('teal', 0.12), { ink: 4.4, shade: [0, 6] }); for (const [x, a, c, w] of [[84, -0.05, 'red', 52], [150, 0.04, 'cream', 46]]) P.at(x, 160, 1, a, () => { P.shape(poly(-w / 2, -26, w / 2, -27, w / 2 + 1, 8, -w / 2 - 1, 9), c, { ink: 3.2, shade: [0, 4] }); P.stroke([-w / 2 + 6, -9, w / 2 - 6, -10], 3, c === 'red' ? 'cream' : 'teal', { flat: true }); }); P.flat(poly(60, 214, 340, 210, 342, 666, 58, 670), 'ink');
    },
    live(P, t, v, o) { const q = Math.pow(Math.max(0, S(t * 2.1)), 8); doors(P, t, 0, q); bars(P, 0, q * S(t * 50) * 4); rope(P, S(t * 1.3) * 3 + q * 4); const C = P.C; P.at(334, 150, 0.52, 0, () => mo(P, 0, 6, 1, { t, look: [-5, 5], armL: 0.2, armR: 0.2 })); },
    fg() {},
    reveal(P, t, k, v, o, St) {
      const C = P.C, op = back(seg(k, 0.16, 0.34)), jig = k < 0.16 ? S(t * 55) * 5 : 0; St.pic(P, 'bg'); P.light('60,214! 340,210! 420,700! -20,700!', 0.1 * op, 'white');
      if (op > 0) { P.clip(poly(58, 208, 342, 208, 344, 672, 56, 672), () => { shadow(P, 200, 760, 1.42, { t, wake: seg(k, 0.4, 0.5), solid: 1, color: C.t('navy', -0.2), up: 0 }); }); }
      P.at(jig, 0, 1, 0, () => doors(P, t, op, 0)); bars(P, seg(k, 0.07, 0.4), jig); rope(P, 0, seg(k, 0.12, 0.36)); { const u = seg(k, 0.12, 0.42); if (u < 1) P.at(334 + u * 30, 150 - S(Math.min(1, u * 1.6) * Math.PI) * 70 + u * u * u * 900, 0.52, u * 4 + (u ? 0 : S(t * 55) * 0.08), () => mo(P, 0, 6, 1, { t, mood: 'sad', look: [-5, 5], armL: 1, armR: 1 })); } const n = 9; for (let i = 0; i < n; i++) { const q = seg(k, 0.2 + i * 0.03, 0.44 + i * 0.03); if (q <= 0) continue; const x0 = 200, x1 = [74, 328, 200, 60, 346, 140, 268, 96, 312][i], y1 = [650, 660, 716, 762, 772, 800, 806, 730, 726][i], y = lerp(420, y1, q * q) - S(q * Math.PI) * 170; P.at(lerp(x0, x1, q), y, 1, (1 - q) * 5 + (rnd(i) - 0.5) * 0.7, () => snap(P, i, t, 0.8)); }
      const w = seg(k, 0.62, 0.9); if (w > 0) P.letters(v.word || 'IT HIDES\nME.', 200, 172, 96, 'cream', { by: 'shadow', write: w, edge: 14, weight: 900, lead: 0.88 });
    },
  },
  // It's looking for you. It can't see very well.
  'mo-eye': {
    bg(P, o) { const C = P.C; P.fill(C.t('gold', -0.04)); for (let i = 0; i < 60; i++) { const x = rnd(i) * 420 - 10, y = rnd(i * 2.3) * 900, a = Math.atan2(y - 380, x - 200), l = 40 + rnd(i * 5) * 60; P.stroke([x, y, x + Math.cos(a + 0.1) * l * 0.5, y + S(a + 0.1) * l * 0.5, x + Math.cos(a) * l, y + S(a) * l], 5, C.t('gold', -0.28)); } P.flat('-40,560 200,520 440,560 440,940 -40,940', C.t('cream', -0.02)); P.brush('-40,560 200,520 440,560 440,940 -40,940', C.t('gold', 0.3), { n: 20, len: 60, w: 7, alpha: 0.6, a: 1.4, box: [0, 560, 400, 300] }); },
    live(P, t, v, o) {
      const C = P.C, near = v.near === undefined ? 0.5 : v.near, z = 0.72 + near * 0.55, L = v.eye || [S(t) * 12, 0], c = v.caught, lost = v.lost && !c, lid = c ? 0 : 0.18 + (lost ? 0.16 * (v.k || 0) : 0) + (t % 3.6 < 0.13 ? 1 : 0);
      P.at(200, 380, z, 0, () => { for (const sd of [-1, 1]) one(P, sd * 118, 0, t, { L, lid, c, squint: lost }); P.shape('-30,120 30,120 0,156', 'red', { ink: 5, shade: 4 });
        if (c) { P.shape('-120,196 0,176 120,196 90,300 0,326 -90,300', 'ink', { ink: 5 }); for (let i = 0; i < 7; i++) P.shape(poly(-104 + i * 30, 190, -76 + i * 30, 190, -90 + i * 30, 224), 'white', { ink: 2.4 }); P.flat('-50,300 0,270 50,300 0,320', 'red'); } else { const w = lost ? 1 - (v.k || 0) : 1; P.stroke([-54, 214, 0, 214 + 26 * (w - 0.45), 54, 214], 9); } });
      // Patting about on the glass
      if (lost) for (const sd of [-1, 1]) { const u = t * 1.7 + (sd > 0 ? 1.6 : 0), dn = Math.max(0, S(u * 2.2)), x = 200 + sd * (118 + S(u * 0.7) * 40), y = 640 + S(u * 0.9 + sd) * 46 - (1 - dn) * 34; paw(P, x, y, sd, 1 + dn * 0.12); }
    },
    fg() {},
    // Gives up and sits down.
    reveal(P, t, k, v, o, St) {
      if (o.again) return tiptoe(P, t, k, v, St);
      // It shuts, like the inside of a camera: paper blades close, right down to a dot. Then they open on a sulk.
      const C = P.C, q = held(P, k, 4, 12), shut = ease(seg(q, 0.03, 0.2)), open = back(seg(q, 0.24, 0.46)); if (q < 0.22) St.whole(P, t, Object.assign({}, v)); else { wall(P, C.t('navy', 0.06), C.t('navy', 0)); P.flat(poly(-10, 620, 410, 616, 410, 900, -10, 900), C.t('navy', -0.25)); P.light('200,90 330,330 360,640 200,700 40,640 70,330', 0.14, C.t('gold', 0.5)); const sit = Math.max(0, S(seg(q, 0.42, 0.56) * Math.PI)) * 20; P.at(200, 524 + sit, [1 + sit * 0.004, 1 - sit * 0.006], 0, () => mo(P, 0, 0, 1.45, { t, mood: 'sad', look: [S(t * 1.6) * 7, 2], armL: 0, armR: 0, hands: true, eyes: k > 0.5 && S(t * 1.1) > 0.7 ? 0 : 1 })); }
      const p = ease(seg(q, 0.46, 0.6)); if (p > 0) for (const [x, on] of [[106, 1], [294, 0]]) P.at(x + (on ? -22 : 22), 622 + (1 - p) * 320, 1, on ? -0.05 : 0.05, () => { phone(P, 0, 0, 1.3, { screen: on ? C.t('red', 0.2) : C.t('navy', 0.25), draw: () => mo(P, 0, 34, 0.24, { t, want: on ? 0.8 : 0, mood: on ? 'happy' : 'sad', armL: on, armR: on }) }); if (on) { hand(P, 34, 40, -2.3, C.skinP, 'point', 1.5); } });
      const T = P.top || 0, r = q < 0.22 ? lerp(560, 0, shut) : lerp(0, 330, open); iris(P, 200, (q < 0.22 ? 444 : 480), r, 8, [C.t('red', -0.1), C.t('red', 0.06), C.t('red', -0.2), 'red'], 0.3 + (q < 0.22 ? shut * 0.9 : 0.9 + open * 0.5));
      const w = seg(k, 0.62, 0.9); if (w > 0) P.letters(v.word || 'NO TOUCH?\nIT’S LOST.', 200, 184, 78, 'cream', { by: 'me', write: w, edge: 13, weight: 900, lead: 0.9 });
    },
  },
  // Dark, except when it isn't.
  'shake-dark': {
    // Torn sheets, one behind the other, all the way down. It's been keeping things in the back here.
    bg(P, o) {
      const C = P.C; P.fill(C.t('teal', -0.34)); P.brush(null, C.t('teal', -0.24), { n: 16, len: 200, w: 30, alpha: 0.5, a: 1.4, seed: 4 });
      [[232, 452, 0.02], [205, 408, -0.14], [178, 356, -0.28], [148, 300, -0.42]].forEach(([rx, ry, d], i) => { const q = (e, z) => Array.from({ length: 64 }, (_, j) => { const a = j / 64 * TAU, w = S(a * 4 + i * 2) * 9 + S(a * 7 + i) * 6 + (rnd(j * 1.7 + i * 9 + z) - 0.5) * 11 + e; return [212 + i * 8 + Math.cos(a) * (rx + w), 430 + i * 12 + S(a) * (ry + w), true]; }); P.flat(q(5, 0).map(([x, y, c]) => [x - 2, y - 7, c]), '#0d0a12', 0.42); P.flat(q(3, 0), C.t('navy', 0.34 - i * 0.07)); P.flat(q(-3, 5), C.t('navy', d)); });
      P.flat([[70, 762, false], [262, 716, false], [420, 744, false], [430, 900, true], [40, 900, true]], '#0d0a12', 0.5);
    },
    live(P, t, v, o) {
      const C = P.C, k = v.k || 0, st = v.step, L = v.torch || 0, hit = v.p === 'clap', no = v.p === 'no', ln = { ink: 0 }, br = S(t * 1.6) * 3, X = 262, shy = v.p === 'light' || v.p === 'lit' || v.p === 'dark';
      // Its hood strings, one long, one short. You'll see those again.
      P.at(X, 560 + br + (shy ? 34 : 0), 1, 0, () => { P.g.save(); P.g.globalAlpha *= shy ? 0.62 : 1; const arm = [96, 40, 150, 170, 142, 300], bod = [-118, 420, -110, 160, -84, 70, 84, 70, 112, 170, 124, 420]; P.limb(arm, [78, 64, 54], RIM, { ink: 0 }); P.shape(bod, RIM, { ink: 11, line: RIM }); you(P, 0, 0, 1.45, t, { dark: 1, noArm: 1, rim: 1 }); P.limb(arm, [66, 52, 42], COAL, ln); P.shape(bod, COAL, ln); P.stroke([88, 96, 94, 210, 88, 330], 2.4, C.t('navy', 0.1)); you(P, 0, 0, 1.45, t, { dark: 1, noArm: 1, rim: 2 }); P.g.restore(); });
      const at = HANDS[st]; if (at && k > 0) { const x = lerp(60, at[0], k), y = lerp(660, at[1], k), sl = y < 500 ? [166, 640, 72, 560, x - 6, y + 44] : [166, 620, 84, 640, x - 22, y + 8]; P.limb(sl.map((q, i) => i % 2 ? q + 7 : q + 3), [84, 68, 54], 'rgba(13,10,18,.45)', { ink: 0 }); P.limb(sl, [85, 69, 55], RIM, { ink: 0 }); P.limb(sl, [73, 57, 43], COAL, ln); const flat = st === 'low'; P.at(x, y, 1, 0, () => hand(P, 0, 0, flat ? -0.15 : -1.45 + (st === 'slow' ? 0.2 : 0), C.t('sage', -0.42), 'open', 2.4, { extra: true })); if (hit) burst(P, at, v.s / 0.36, C); }
      if (st === 'palm' && k > 0) { const q = v.palm || 0; for (let i = 0; i < 16; i++) if (i / 16 < q) { const a = i / 16 * TAU - TAU / 4, r = 118 + 6 * S(t * 8 + i); P.stroke([at[0] + Math.cos(a) * r, at[1] - 10 + S(a) * r, at[0] + Math.cos(a) * (r + 26), at[1] - 10 + S(a) * (r + 26)], 8, 'gold', { flat: true }); } }
      if (v.me && !L) { const [x, y] = v.me; P.limb([420, 1000, 380, (y + 1000) / 2, x + 34, y + 60], [90, 72, 56], C.t('navy', 0.16), { ink: 4, shade: 9 }); hand(P, x + 20, y + 34, -1.85, C.skinP, 'open', 2); }
      // Somebody's coming with a torch.
      if (L > 0.02) { const sw = v.p === 'dark' ? 0 : S(v.s * 2.6) * 60; P.flat(poly(392, 120, 392, 170, lerp(392, -60, L), 760 + sw, lerp(392, -60, L), 200 + sw), C.t('gold', 0.6), 0.2 + 0.4 * L); if (L > 0.5) { P.wash('gold', 0.12 * L); } P.at(388 - L * 12, 210, 1, 0, () => { mo(P, 0, 0, 0.92, { t, look: [-9, 3], want: v.p === 'lit' ? 0.9 : 0.1, armL: v.p === 'lit' ? 1 : 0.3, armR: 0 }); P.at(-52, -52, 1, 0.3, () => { P.shape(poly(-34, -14, 24, -9, 24, 9, -34, 14), 'red', { ink: 3 }); P.shape(poly(-46, -20, -32, -15, -32, 15, -46, 20), 'cream', { ink: 3 }); }); }); }
      if (no) P.letters('?', 128, 330, 90, 'cream', { edge: 10 });
    },
    fg() {},
    // The page rips in two, straight down the middle of it. Guess who's underneath.
    reveal(P, t, k0, v, o, St) {
      const C = P.C, k = held(P, k0), X = 200, Y = 640, Z = 1.62, came = ease(seg(k, 0, 0.08)), L = ripline(X, { seed: 6, amp: 12 }), off = seg(k, 0.4, 0.62), tip = lerp(-30, H + 60, Math.pow(seg(k, 0.1, 0.4), 1.25)), me = o => you(P, X, Y, Z, 0, Object.assign({ noArm: 1 }, o));
      const dark = (P, x, y, z) => { you(P, x, y, z, 0, { dark: 1, noArm: 1, rim: 1 }); you(P, x, y, z, 0, { dark: 1, noArm: 1, rim: 2 }); }, page = St.keep('dark', P => { St.pic(P, 'bg'); dark(P, X, Y, Z); });
      if (k < 0.08) { St.pic(P, 'bg'); dark(P, lerp(262, X, came), lerp(560, Y, came), lerp(1.45, Z, came)); return; }
      // Underneath: today, in daylight.
      P.fill(C.t('pink', 0.22)); P.brush(null, C.t('pink', 0.45), { n: 18, len: 200, w: 30, alpha: 0.5, a: 1.4, seed: 4, box: [180, 0, 220, 700] }); P.light('400,60! 400,330! 150,760! 60,560!', 0.4, C.t('gold', 0.7)); P.flat(poly(-10, 700, 410, 694, 410, 900, -10, 900), C.t('brown', 0.24)); P.stroke('-10,700 410,694', 4); for (let i = 1; i < 4; i++) P.stroke([-10, 700 + i * 46, 410, 694 + i * 46], 2.2, C.t('brown', 0.02)); me({ shut: !v.calm && t % 4 < 0.14 });
      // Its half stays where it is. Yours comes away.
      P.clip(poly(-20, tip, 420, tip, 420, 960, -20, 960), () => St.put(P, page)); half(P, St, page, L, -1, { lift: 9, upto: tip }); if (!v.calm && t % 4 < 0.14 && k > 0.6) P.shape([X - 16 * Z - 14, Y - 118 * Z - 17, X - 6, Y - 118 * Z - 17, X - 6, Y - 118 * Z + 17, X - 16 * Z - 14, Y - 118 * Z + 17], '#0f0d17', { ink: 0 });
      if (off <= 0) parting(P, St, page, L, 1, tip, { much: 168 }); else if (off < 1) { const g = P.g, e = off * off; g.save(); g.translate(420, 900); g.rotate(0.2 + e * 1.25); g.translate(-420 + 120 + e * 60, -900 + e * 620); half(P, St, page, L, 1, { lift: 16, seed: 9 }); P.wash('ink', 0); g.restore(); }
      // One phone. Two hands.
      const h = seg(k, 0.52, 0.62); if (h > 0) { const y = 706 + (1 - back(h)) * 260, dk = { ink: 3, line: C.t('sage', -0.2) }; P.limb([60, 900, 84, 800, 150, y + 34], [92, 78, 60], C.t('navy', -0.6), dk); P.limb([340, 900, 316, 800, 250, y + 34], [92, 78, 60], 'navy', { ink: 3.8, shade: 9, dark: 0.4 }); phoneBack(P, X, y, 0.98, -0.03, { noShade: true }); for (let i = 0; i < 4; i++) { P.limb([128, y - 40 + i * 26, 158, y - 38 + i * 26], [24, 20], '#2a2940', { ink: 2.8, line: C.t('sage', -0.2) }); P.limb([272, y - 40 + i * 26, 242, y - 38 + i * 26], [24, 20], C.skinP, { ink: 3 }); } }
      tag(P, 80, 268, -0.1, 'NEXT WEEK', seg(k, 0.6, 0.66), { size: 25 }); tag(P, 330, 272, 0.08, 'TODAY', seg(k, 0.66, 0.72), { size: 29, color: 'gold', side: 1 });
      const w = seg(k, 0.68, 0.88); if (w > 0) words(P, 'split', v.word || 'IT’S ME.', 200, 176, 118, w, t, { by: 'shadow', rip: L });
    },
  },
};
// What it's made of: rough black paper, torn out by hand.
const COAL = '#191624', RIM = '#cfc4b4';
// Where the shadow holds its hand for each bit of the handshake.
export const HANDS = { high: [128, 300], low: [130, 590], slow: [128, 330], palm: [142, 420] };
// Everything it could find to keep those doors shut. off: 0 … 1, and it all comes down.
const nail = (P, x, y) => { P.dot(x + 1, y + 2, 5, 'rgba(23,17,28,.35)'); P.oval(x, y, 4.6, 4.4, P.C.t('stone', 0.2), { ink: 2 }); };
function bars(P, off, j) {
  const C = P.C, S2 = [[196, 590, 0.09, 316, 'wood'], [206, 398, -0.07, 322, 'wood'], [116, 520, 0.5, 0, 'lock'], [292, 536, -0.3, 0, 'lock'], [200, 644, -0.03, 296, 'tape']]; S2.forEach(([x, y, a, w, kind], i) => { const u = clamp01(off * 1.7 - i * 0.12), s = i % 2 ? 1 : -1; if (u >= 1) return; P.at(x + s * u * 60 + j * (i % 2 ? 1 : 0.6), y + u * u * 640 - S(Math.min(1, u * 3) * Math.PI) * 26, 1, a + s * u * 1.1, () => {
    if (kind === 'wood') { P.dark(poly(-w / 2 + 3, -12, w / 2 + 5, -13, w / 2 + 4, 23, -w / 2 + 3, 24), 0.3); P.shape([[-w / 2, -17, true], [w / 2 - 6, -19, true], [w / 2 + 3, -7, true], [w / 2 - 5, 2, true], [w / 2 + 1, 16, true], [-w / 2 + 5, 18, true], [-w / 2 - 4, 6, true], [-w / 2 + 3, -4, true]], C.t('brown', 0.32 - i * 0.1), { ink: 3.8, shade: [0, 6] }); P.stroke([-w / 2 + 24, -6, -20, -8, 40, -4, w / 2 - 30, -7], 1.8, C.t('brown', 0.02)); P.stroke([-w / 2 + 40, 8, 10, 6, w / 2 - 44, 9], 1.8, C.t('brown', 0.02)); for (const q of [-w / 2 + 14, -w / 2 + 28, w / 2 - 26, w / 2 - 14]) nail(P, q, q % 3 > 0 ? -5 : 5); if (i === 0) P.letters('KEEP SCROLLING', 0, 10, 27, C.t('brown', -0.45), { weight: 900 }); }
    else if (kind === 'lock') { P.stroke('-10,-8 -10,-22 0,-29 10,-22 10,-8', 8, 'ink'); P.stroke('-10,-8 -10,-22 0,-29 10,-22 10,-8', 3.4, C.t('stone', 0.3)); P.shape('-20,-10 0,-12 20,-10 21,18 0,22 -21,18', i === 2 ? 'red' : 'pink', { ink: 3.2, shade: 4 }); P.dot(0, 1, 4, 'ink'); P.stroke([0, 2, 0, 11], 4, 'ink'); }
    else { P.flat(poly(-w / 2 + 2, -9, w / 2 + 2, -10, w / 2 + 3, 16, -w / 2 + 2, 17), '#17111c', 0.2); const T = [[-w / 2, -13, true], [w / 2, -14, true], [w / 2 - 6, -7, true], [w / 2, 0, true], [w / 2 - 6, 6, true], [w / 2, 13, true], [-w / 2, 14, true], [-w / 2 + 6, 7, true], [-w / 2, 0, true], [-w / 2 + 6, -6, true]]; P.shape(T, 'gold', { ink: 2.6, inside: () => { for (let q = -8; q < 9; q++) P.flat(poly(q * 26, -20, q * 26 + 12, -20, q * 26 - 4, 20, q * 26 - 16, 20), C.t('ink', 0.06)); } }); }
  }); });
}
// And a posh rope, so you know it means it.
function rope(P, sag, off = 0) {
  const C = P.C; if (off >= 1) return; const f = off * off * 420; P.at(0, 0, 1, 0, () => { const d = [[30, 652 + f], [92, 722 + sag + f], [200, 748 + sag + f], [308, 722 + sag + f], [370, 652 + f]].flat(); P.stroke(d.map((q, i) => i % 2 ? q + 9 : q + 3), 14, 'rgba(23,17,28,.25)', { flat: true }); P.stroke(d, 17, 'ink'); P.stroke(d, 10, C.t('teal', 0.12), { flat: true }); for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, x = 30 + u * 340, y = 652 + f + (748 + sag - 652) * (1 - Math.pow(Math.abs(u * 2 - 1), 2.5)); P.stroke([x - 4, y - 4, x + 5, y + 4], 2, C.t('teal', -0.3), { flat: true }); } });
  for (const s of [-1, 1]) P.at(200 + s * 174, 778, 1, s * off * 1.5, () => { P.dark('-26,2 0,-6 30,2 0,12', 0.3); P.shape([[-24, 0], [-14, -12], [14, -12], [24, 0], [0, 6]], C.t('gold', -0.2), { ink: 3.4 }); P.limb([0, -10, 0, -116], [13, 10], 'gold', { ink: 3.4, shade: 3 }); P.oval(0, -130, 15, 15, 'gold', { ink: 3.6, shade: 4 }); P.dot(-5, -135, 3.4, 'white'); });
}
function doors(P, t, open, rattle) {
  const C = P.C; for (const sd of [-1, 1]) { const w = lerp(140, -34, open), x0 = 200 + sd * 141, x1 = x0 - sd * w, j = sd * rattle * S(t * 50) * 3, y = open * 16 * (w < 0 ? -1 : 1); P.shape(poly(x0, 210, x1 + j, 209 - y, x1 + j, 670 + y, x0, 668), C.t('teal', open > 0.6 ? -0.2 : 0.2), { ink: 4.2, shade: [sd * 5, 6] }); if (w > 60) { for (const q of [0, 1]) P.shape(poly(x0 - sd * 20, 236 + q * 220, x1 + sd * 22 + j, 235 + q * 220, x1 + sd * 22 + j, 424 + q * 216, x0 - sd * 20, 425 + q * 216), C.t('teal', 0.3), { ink: 2.8, shade: [0, 5] }); } }
  if (open > 0.05) return; const j = rattle * S(t * 50) * 4;
  // chain, padlock, and somebody's fingertips
  for (let i = 0; i < 8; i++) P.at(90 + i * 31 + j, 432 + S(i * 1.4) * 9, 1, i % 2 ? 0.4 : -0.3, () => { const e = [[-16, 0], [-9, -8], [9, -8], [16, 0], [9, 8], [-9, 8], [-16, 0], [-9, -8]].flat(); P.stroke(e, 8, 'ink'); P.stroke(e, 3.6, C.t('stone', 0.3), { flat: true }); }); P.at(200 + j, 474, 1.25, S(t * 2) * 0.05 + rattle * 0.1, () => { P.stroke('-18,-10 -18,-34 0,-46 18,-34 18,-10', 9, 'ink'); P.stroke('-18,-10 -18,-34 0,-46 18,-34 18,-10', 4, C.t('stone', 0.3)); P.shape('-32,-12 0,-16 32,-12 34,30 0,38 -34,30', 'gold', { ink: 3.6, shade: 5 }); P.dot(-10, 6, 3.4, 'ink'); P.dot(10, 6, 3.4, 'ink'); P.stroke('-8,17 0,21 8,17', 2.6); });
  P.at(200, 304, 1, -0.05, () => { P.dark(poly(-104, -40, 114, -44, 116, 48, -102, 52), 0.3); P.shape(poly(-112, -46, 110, -50, 112, 42, -110, 46), 'white', { ink: 3.6 }); P.letters('NOT AVAILABLE!!', 0, -6, 33, 'red', { weight: 900 }); P.letters('nothing in here! promise!', 0, 24, 21, 'ink'); });
  if (rattle > 0.3) for (let i = 0; i < 4; i++) P.limb([200 + j, 556 + i * 15, 200 + (i % 2 ? 15 : -13), 558 + i * 15], [10, 7], '#1b1a2c', { ink: 1.8, line: C.t('sage', -0.2) });
}
function one(P, x, y, t, o) {
  const C = P.C, R = 96; P.oval(x, y, R, R * 1.08, 'white', { ink: 7, shade: 9, dark: 0.16 }); const r = o.c ? 74 : o.squint ? 36 : 54, X = x + o.L[0] * 2.6, Y = y + o.L[1] * 2.6; P.oval(X, Y, r + 8, r + 8, C.t(o.c ? 'red' : 'teal', o.c ? 0 : -0.1), { ink: 4 }); P.dot(X, Y, r * 0.78, 'ink'); P.dot(X - r * 0.34, Y - r * 0.4, r * 0.22, 'white'); P.dot(X + r * 0.3, Y + r * 0.32, r * 0.11, 'white');
  const l = Math.min(1, o.lid); if (l > 0.02) { const Y0 = y - R * 1.2, Y1 = y - R * 1.1 + R * 2.2 * l; P.clip([[x - R - 6, y, false], [x, y - R * 1.12, false], [x + R + 6, y, false], [x, y + R * 1.12, false]], () => { P.shape([x - R - 20, Y0 - 20, x + R + 20, Y0 - 20, x + R + 20, Y1 - 8, x, Y1 + 10, x - R - 20, Y1 - 8], C.t('gold', -0.1), { ink: 6 }); }); }
  if (o.squint) P.stroke([x - 78, y - 118, x, y - 146, x + 78, y - 126 + (x > 0 ? -18 : 12)], 11);
}
// One paw, sneaking in from the side to press the heart for you. (190 x 130, heart in the middle at 95,60)
export function sneak(P, t, k, on, sulk) {
  if (k < 0.01) return; const C = P.C, x = lerp(240, on ? 104 : 116, k) + S(t * (sulk ? 40 : 9)) * (sulk ? 3 : 2 * (1 - on)), y = 74 + S(t * 5) * 2 * (1 - on), s = on ? 0.5 + 0.03 * S(t * 12) : 0.5;
  P.limb([x + 130, y + 40, x + 66, y + 22, x + 8, y + 4], [44, 40, 34], C.t('gold', -0.08), { ink: 3.6, shade: 5 }); P.at(x, y, s, -1.2, () => { P.oval(0, 0, 50, 46, C.t('gold', -0.04), { ink: 6, shade: 6 }); P.shape('-24,18 -18,-4 0,-12 18,-4 24,18 0,30', C.t('red', 0.25), { ink: 4 }); for (const [i, j] of [[-34, -18], [-12, -36], [14, -36], [36, -16]]) P.oval(i, j, 11, 13, C.t('red', 0.25), { ink: 3.6 }); });
}
function paw(P, x, y, sd, s) { const C = P.C; P.limb([x + sd * 130, y + 260, x + sd * 50, y + 130, x, y + 20], [96, 88, 78], C.t('gold', -0.08), { ink: 5, shade: 9 }); P.at(x, y, [sd * s, s], 0, () => { P.oval(0, 0, 58, 54, C.t('gold', -0.04), { ink: 5, shade: 7 }); P.shape('-24,18 -18,-4 0,-12 18,-4 24,18 0,30', C.t('red', 0.25), { ink: 2.6 }); for (const [i, j] of [[-34, -18], [-12, -36], [14, -36], [36, -16]]) P.oval(i, j, 11, 13, C.t('red', 0.25), { ink: 2.4 }); }); }
// The big scary face was a cardboard one. Over it goes. And behind it, somebody's looking the wrong way.
function tiptoe(P, t, k, v, St) {
  const C = P.C, q = held(P, k, 4, 12), still = P.still, calm = still ? 0 : 1; P.fill(C.t('sage', 0.16)); for (let i = 0; i < 12; i++) if (i % 2) P.flat([[i * 60 - 200, -20, true], [i * 60 - 140, -20, true], [i * 60 + 6, 610, true], [i * 60 - 54, 610, true]], C.t('sage', 0.28)); P.shape(poly(-10, 590, 410, 584, 410, 606, -10, 612), 'cream', { ink: 3.6 }); P.flat(poly(-10, 610, 410, 604, 410, 910, -10, 910), C.t('teal', -0.06)); for (let i = -4; i < 9; i++) P.stroke([200 + (i - 2) * 60, 610, 200 + (i - 2) * 104, 910], 2.2, C.t('teal', -0.24));
  for (const [x, y, z, a] of [[352, 300, 60, 0.2], [64, 356, 44, -0.25]]) { const n = back(seg(q, 0.4, 0.5)); if (n > 0) P.at(x, y - (calm ? Math.abs(S(t * 2 + x)) * 8 : 0), n, a, () => P.letters('?', 0, z * 0.35, z * 1.5, 'gold', { weight: 900, edge: 10 })); }
  // It's got the magnifying glass out. Nothing over there, either.
  const look = q > 0.36, bend = look ? 0.1 : 0; P.dark('158,670 270,644 380,670 270,690', 0.3); P.at(272, 666, 1, bend + S(t * 2.4) * 0.02 * calm, () => { mo(P, 0, 0, 1.34, { t, mood: k > 0.7 ? 'sad' : 'happy', noArms: true, look: look ? [8, 3 + S(t * 1.8) * 3] : [0, 0], eyes: 1 }); if (look) P.at(66, -118 + S(t * 1.8) * 7 * calm, 1, 0.1, () => { P.limb([24, 44, 44, 92], [13, 15], 'brown', { ink: 3.4 }); P.oval(0, 0, 47, 47, C.t('teal', 0.7), { ink: 0, alpha: 0.35 }); const ring = [], h2 = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; ring.push([Math.cos(a) * 53, S(a) * 53]); h2.unshift([Math.cos(a) * 42, S(a) * 42]); } P.oval(-9, 9, 30, 32, 'white', { ink: 4 }); P.dot(3 + S(t * 1.8) * 3, 14, 19, 'ink'); P.dot(-4, 4, 7, 'white'); P.shape([...ring, ...h2], 'gold', { ink: 0 }); P.stroke(ring.flat(), 3.4); P.stroke(h2.flat(), 3.4); P.stroke([-26, -20, -12, -32], 5, 'white', { flat: true }); P.oval(42, 88, 19, 18, C.t('gold', -0.08), { ink: 3.4, shade: 3 }); }); });
  // Two fingers, on tiptoe.
  const u = seg(q, 0.36, 0.8), w = u < 1 ? u * 9 * Math.PI : 0, x = lerp(-46, 92, u), hop = u < 1 ? Math.abs(S(w)) * 9 : S(t * 2) * 1.5 * calm; if (u > 0) { P.dark([[x - 44, 718], [x, 708], [x + 46, 718], [x, 728]].flat().reduce((a, c, i, L) => i % 2 ? a : [...a, [c, L[i + 1]]], []), 0.3); P.at(x, 636 - hop, 1.12, 0.05, () => {
    P.limb([-190, -96, -96, -58, -30, -22], [78, 70, 56], C.navy, { ink: 4, shade: 6 }); P.limb([-52, -36, -26, -20], [62, 60], C.t('navy', 0.12), { ink: 3.6 }); const a = S(w) * 0.5, leg = (X, r, c) => P.at(X, 14, 1, r, () => { P.limb([0, 0, 3, 34, -2, 62], [23, 21, 18], c, { ink: 3.6 }); P.shape([[-9, 58], [7, 57], [7, 70], [-3, 73]], C.t(c, 0.3), { ink: 1.8 }); }); leg(-2, a, C.t(C.skinP, -0.12)); P.shape([[-34, -30], [4, -34], [34, -16], [36, 14], [14, 30], [-20, 24], [-38, 4]], C.skinP, { ink: 4, shade: 6 }); leg(18, -a, C.skinP); for (const [X, Y] of [[31, -2], [28, 11]]) P.oval(X, Y, 11, 7.6, C.skinP, { ink: 3 }); P.limb([-6, -22, 16, -20, 30, -8], [15, 14, 12], C.skinP, { ink: 3.2 }); });
    if (u < 1 && calm) P.letters('tip', x + 34, 592 - Math.floor(w / Math.PI) % 2 * 16, 26, 'cream', { edge: 7 }); }
  // Timber!
  const f = seg(q, 0.05, 0.3), g = f * f; if (f < 1) { const s = Math.cos(g * Math.PI / 2); P.dark(poly(-20, 888 - 888 * s - 30 * g, 420, 888 - 888 * s - 30 * g, 420, 910, -20, 910), 0.25 * (1 - g)); P.at(200, 888, [1 + g * 0.24, Math.max(0.012, s)], f > 0 && f < 0.3 ? S(t * 40) * 0.006 * calm : 0, () => P.at(-200, -888, 1, 0, () => { St.put(P, St.keep('face', Q => St.whole(Q, 1, Object.assign({}, v, { r: 0, wake: 0 })))); P.stroke([[0, 4, true], [400, 4, true]], 8); P.flat(poly(0, 0, 400, 0, 400, 888, 0, 888), '#17111c', g * 0.4); })); }
  else if (q < 0.4 && !still) for (const [X, Y, r] of [[30, 710, 26], [104, 744, 20], [300, 746, 22], [376, 710, 28]]) P.oval(X, Y - (q - 0.3) * 300, r * (1.3 - (q - 0.3) * 6), r * (1.1 - (q - 0.3) * 6), C.t('cream', 0.1), { ink: 3 });
  const l = seg(k, 0.62, 0.88); if (l > 0) P.letters(v.word || 'STILL CAN’T\nFEEL ME!', 200, 178, 78, 'cream', { by: 'me', write: l, edge: 13, weight: 900, lead: 0.9 });
}
function burst(P, [x, y], k, C) { if (k > 1) return; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 60 + k * 60; P.stroke([x + Math.cos(a) * r, y + S(a) * r, x + Math.cos(a) * (r + 34 * (1 - k)), y + S(a) * (r + 34 * (1 - k))], 8, 'gold', { flat: true }); } }
// You: hood up, one string longer than the other, lemon on the phone.
export function you(P, x, y, s, t, o = {}) {
  const C = P.C, br = S(t * 1.5) * 1.5, D = o.dark, coat = o.rim === 1 ? RIM : o.rim ? COAL : D ? C.t('navy', -0.6) : 'navy', L = o.rim ? (o.rim === 1 ? { ink: 8.5, line: RIM } : { ink: 0 }) : D ? { ink: 3, line: C.t('sage', -0.2) } : { ink: 3.8, shade: 9, dark: 0.4 }, up = o.up || 0; P.at(x, y, s, 0, () => {
    P.shape([-94, 200, -88, 60, -74, 0, -44, -40 + br, 0, -52 + br, 44, -40 + br, 74, 0, 88, 60, 94, 200], coat, L); P.shape([-62, -70 + br, -70, -130 + br, -50, -186 + br, 0, -206 + br, 50, -186 + br, 70, -130 + br, 62, -70 + br, 34, -34 + br, 0, -28 + br, -34, -34 + br], coat, L);
    if (o.rim === 1) return; if (o.rim) { P.stroke([-58, -64 + br, -34, -32 + br, 0, -25 + br, 34, -32 + br, 58, -64 + br], 2.4, C.t('navy', 0.16)); P.stroke([-66, 10, -58, 80, -62, 150], 2, C.t('navy', 0.1)); }
    P.shape([-40, -82 + br, -46, -128 + br, -32, -164 + br, 0, -176 + br, 32, -164 + br, 46, -128 + br, 40, -82 + br, 0, -58 + br], D ? '#0f0d17' : C.skinP, { ink: 2.8, shade: D ? 0 : 6 }); const Y = -118 + br;
    if (D) for (const k of [-16, 16]) P.dot(k, Y, 7, 'cream', 10); else { P.shape([-42, Y - 10, -34, Y - 42, 0, Y - 56, 34, Y - 42, 42, Y - 10, 22, Y - 26, 0, Y - 22, -20, Y - 28], C.t('brown', -0.3), { ink: 2.4 }); for (const k of [-16, 16]) eye(P, k, Y, 6.6, { open: o.shut ? 0 : 1, look: o.look || [D ? 1 : -1.6, 0] }); P.stroke([-9, Y + 26, 0, Y + 29 + (o.sad ? -5 : 2), 10, Y + 25], 3); P.stroke([-2, Y + 6, 3, Y + 13, -3, Y + 15], 2); }
    P.stroke([-20, -40 + br, -23, -10, -21, 22], 6, 'cream', { flat: true }); P.dot(-21, 25, 5, 'red'); P.stroke([20, -40 + br, 25, 20, 22, 92], 6, 'cream', { flat: true }); P.dot(22, 95, 5, 'red');
    if (o.noArm) return; const hx = -52, hy = lerp(70, 26, up); P.limb([-72, 22, -92, 90, hx, hy + 40], [44, 40, 34], coat, L); if (!o.empty) phoneBack(P, hx + 10, hy, 0.42, -0.1, { noShade: true }); for (let i = 0; i < 4; i++) { P.limb([hx - 26, hy - 18 + i * 13, hx - 6, hy - 17 + i * 13], [12, 10], D ? '#2a2940' : C.skinP, { ink: 2.4 }); if (o.tips) P.limb([hx - 16, hy - 17.5 + i * 13, hx - 6, hy - 17 + i * 13], [11, 10], '#2a2940', { ink: 2 }); }
  });
}
