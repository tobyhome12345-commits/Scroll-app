// The tutorial's five reveals. Each one takes an ordinary post apart in its own
// way. (Level 1's reveals are drawn by the posts themselves.)
// art.at = [x, y, size] where the shadow was standing. v.word = the word.
import { lerp, rnd, seg, ease, out, back, clamp01, poly, W, H, TAU, sketch } from './ink.js';
import { shadow, mo, pell, nana, dez, soup } from './cast.js';
import { cloud } from './props.js';
import { theirs } from './quirks.js';
import { card, cutout, spring } from './paper.js';
import { held } from './rips.js';
import { outline, piece, rolled, concertina, boing, tiles } from './folds.js';
const S = Math.sin, DARK = '#15131f';
const word = (P, v, k, y, size, o = {}) => { const L = (v.word || '').split('\n'); P.letters(v.word || '', 200, y - (L.length - 1) * size * 0.42, size, o.color || 'cream', Object.assign({ write: k, edge: 9, lead: 0.92, weight: 900 }, o)); };

const leaf = (P, x, y, s, a, [d, n, m], head, col, foot) => P.at(x, y, s, a, () => { const C = P.C; P.dark(poly(-78, -96, 92, -100, 96, 118, -74, 122), 0.34); for (const k of [2, 1]) P.shape(poly(-84 + k * 3, -100 + k * 5, 84 + k * 3, -102 + k * 5, 84 + k * 3, 108 + k * 5, -84 + k * 3, 110 + k * 5), C.t('cream', -0.08 * k), { ink: 3 }); P.shape(poly(-84, -104, 84, -106, 85, 106, -84, 108), 'white', { ink: 4.4 }); P.shape(poly(-84, -104, 84, -106, 84, -54, -84, -52), col, { ink: 3.6 }); P.letters(d, 0, -68, 40, 'cream', { neat: true }); P.letters(n, 0, 58, 122, 'ink', { weight: 900, neat: true }); P.letters(m, 0, 92, 32, C.t(col, -0.05), { neat: true }); for (const i of [-1, 1]) P.limb([i * 44, -122, i * 44, -92], [8, 8], 'stone', { ink: 2.6 }); P.letters(head, 0, -136, 38, 'cream', { edge: 9, weight: 900 }); if (foot) P.letters(foot, 0, 146, 32, 'gold', { edge: 8, weight: 900 }); });

// Paper scissors. open: 0..1
const scissors = (P, x, y, s, open) => P.at(x, y, s, Math.PI / 2 + 0.2, () => { for (const d of [-1, 1]) P.at(0, 0, 1, d * (0.08 + open * 0.34), () => { P.shape([[-4, -4, true], [-52, -3 * d - 1, true], [-50, 3, true], [2, 6, true]], P.C.t('stone', 0.35), { ink: 2.6 }); P.oval(22, d * 7, 15, 10, 'red', { ink: 2.8, shade: 3 }); P.oval(22, d * 7, 8, 4.6, P.C.t('ink', 0.05), { ink: 1.8 }); }); P.oval(0, 0, 4, 4, 'gold', { ink: 2 }); });

// Words on typewriter keys, banged down one at a time.
const keycaps = (P, text, y, k) => {
  if (k <= 0) return; const L0 = text.split('\n'), rows = L0.some(l => l.length > 6) ? text.split(/\s/) : L0, wide = Math.max(...rows.map(l => [...l].reduce((a, c) => a + (c === ' ' ? 0.55 : 1), 0))), w = Math.min(59, 380 / wide), rad = w * 0.46, n = text.replace(/\s/g, '').length; let i = 0; y = Math.max(y, (P.top || 0) + 78 + rad);
  rows.forEach((l, ri) => { let x = 200 - [...l].reduce((a, c) => a + (c === ' ' ? 0.55 : 1), 0) * w / 2; for (const c of l) { if (c === ' ') { x += w * 0.55; continue; } const u = P.still ? 1 : clamp01((k * (n + 3) - i) / 3), f = u >= 1 ? 0 : 1 - Math.ceil(u * 3) / 3; if (u > 0) P.at(x + w / 2, y + ri * w * 1.18 + (rnd(i * 7) - 0.5) * 6, 1 + f * 0.6, (rnd(i * 3) - 0.5) * 0.16, () => { P.dot(2, 7 + f * 20, rad * 1.04, 'rgba(23,17,28,.4)'); P.oval(0, 3, rad * 1.02, rad * 1.02, P.C.t('stone', -0.3), { ink: 3.4 }); P.oval(0, 0, rad, rad * 0.98, 'cream', { ink: 2.6 }); P.oval(0, 0, rad * 0.8, rad * 0.78, 'ink', { ink: 0 }); P.letters(c, 0, rad * 0.45, rad * 1.32, i % 4 === 2 ? 'gold' : 'cream', { weight: 900 }); }); x += w; i++; } });
};
const mitt = (P, x, y, s = 1, a = 0) => P.at(x, y, s, a, () => { const C = P.C; P.oval(0, 0, 25, 23, C.t('gold', -0.06), { ink: 3.6, shade: 4 }); P.shape('-11,9 -9,-1 0,-5 9,-1 11,9 0,14', C.t('red', 0.25), { ink: 0 }); for (const [i, j] of [[-15, -8], [-5, -15], [7, -15], [16, -7]]) P.dot(i, j, 4.4, C.t('red', 0.25)); });
// Things the feed would rather you hadn't seen. Pinned up in its coat.
const LOOT = [
  P => { P.shape(poly(-24, -28, 24, -29, 25, 30, -23, 31), 'white', { ink: 3 }); const d = poly(-18, -22, 18, -23, 18, 15, -18, 16); P.shape(d, P.C.t('pink', 0.1), { ink: 2 }); P.clip(d, () => shadow(P, 0, 26, 0.17, { t: 1, wake: 1, wave: 1, solid: 1, color: DARK })); },
  P => P.shape([[-20, -18, true], [-6, -18, true], [-8, -27], [0, -33], [8, -27], [6, -18, true], [20, -18, true], [20, -5, true], [29, -7], [34, 1], [29, 8], [20, 6, true], [20, 20, true], [-20, 20, true]], 'gold', { ink: 3, shade: 4 }),
  P => { P.shape(poly(-29, -18, 29, -19, 30, 19, -28, 20), 'cream', { ink: 3 }); P.stroke([-28, -17, 0, 6, 29, -18], 2.4); P.oval(0, 6, 6, 6, 'red', { ink: 2 }); },
  P => { P.oval(0, 0, 24, 24, 'red', { ink: 3.2, shade: 4 }); P.oval(0, 0, 17, 17, 'cream', { ink: 2 }); P.stroke([0, 0, 13, 2], 3.6); P.stroke([0, 0, 7, -8], 3.6); P.dot(0, 0, 3, 'ink'); },
  P => P.at(0, 0, 0.42, 0, () => theirs(P)),
  P => { P.shape([[-11, -26, true], [11, -27, true], [12, 2], [27, 14], [24, 27], [-2, 26], [-12, 14]], 'teal', { ink: 3, shade: 4 }); P.stroke([-10, -17, 11, -18], 4, 'cream', { flat: true }); P.stroke([-11, -8, 11, -9], 4, 'cream', { flat: true }); },
];

export const styles = {
  // Two calendars. They don't agree. (v.today, v.then: 'WED 6 JAN', and so on)
  dates: {
    draw(P, t, k, v, o, St) {
      const C = P.C, T = (v.today || 'WED 6 JAN').split(' '), N = (v.then || 'WED 13 JAN').split(' '), z = ease(seg(k, 0, 0.16)); St.whole(P, t, {}); P.wash('ink', 0.62 * z); leaf(P, lerp(-140, 106, back(seg(k, 0.04, 0.2))), 380, 1, -0.05, T, 'TODAY', 'teal'); if (k < 0.3) return; const n = 7, q = seg(k, 0.32, 0.66), i = Math.min(n, Math.floor(q * (n + 1))), f = (q * (n + 1)) % 1;
      const day = j => { const D = new Date(2000, 0, 1); return [N[0], String(((+T[1] + j - 1) % 31) + 1), T[2]]; }; leaf(P, lerp(560, 294, back(seg(k, 0.26, 0.38))), 392, 1, 0.05, i >= n ? N : [['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][(['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].indexOf(T[0]) + i) % 7], day(i)[1], N[2]], 'THIS POST', 'red', k > 0.66 ? '7 DAYS AWAY!' : '');
      if (i < n && q > 0) P.at(294 + f * 90, 392 + f * f * 420, 1, f * 2, () => P.shape(poly(-84, -104, 84, -106, 85, 106, -84, 108), 'white', { ink: 4 })); const w = seg(k, 0.68, 0.92); if (w > 0) P.letters(v.word || 'IT HASN’T\nHAPPENED YET', 200, 146, 68, 'cream', { write: w, edge: 12, weight: 900, lead: 0.9 });
    },
  },
  // Caught, with a boxful of other people's names.
  busted: {
    draw(P, t, k, v, o, St) {
      // The whole post rolls up like a poster. Caught, with a boxful of other people's faces.
      const C = P.C, q = held(P, k, 4, 12), z = ease(seg(q, 0.03, 0.34)); P.fill(C.t('navy', 0.04)); for (let i = 0; i < 9; i++) P.flat([[200, 700, true], [200 + Math.cos(-2.9 + i * 0.32) * 1100, 700 + S(-2.9 + i * 0.32) * 1100, true], [200 + Math.cos(-2.75 + i * 0.32) * 1100, 700 + S(-2.75 + i * 0.32) * 1100, true]], C.t('navy', 0.13)); P.flat(poly(-10, 660, 410, 656, 410, 900, -10, 900), C.t('brown', -0.2)); P.at(200, 640, 1, 0, () => mo(P, 0, 0, 1.7, { t, mood: k > 0.5 ? 'sad' : 'happy', look: k > 0.5 ? [S(t * 2) * 8, 5] : [0, 6], armL: k > 0.44 ? 1 : 0.1, armR: k > 0.44 ? 1 : 0.1, hands: true, eyes: 1 }));
      P.shape(poly(30, 636, 370, 630, 384, 700, 16, 706), 'wood', { ink: 4.6, shade: [0, 8] }); P.shape(poly(16, 700, 384, 696, 384, 900, 16, 900), C.t('wood', -0.18), { ink: 4 }); const masks = [['pell', 78, 610, -0.2], ['nana', 322, 606, 0.16], ['dez', 200, 664, 0.04]]; masks.forEach(([w, x, y, a], i) => P.at(x, y, 0.5, a + S(t * 2 + i) * 0.03, () => { P.limb([0, 40, 0, 150], [16, 16], C.t('gold', 0.3), { ink: 4 }); (w === 'pell' ? pell : w === 'nana' ? nana : dez)(P, 0, w === 'pell' ? 110 : 70, 0.9, { t: 1, eyes: 1, body: false }); }));
      for (let i = 0; i < 5; i++) { const q = back(seg(k, 0.3 + i * 0.05, 0.42 + i * 0.05)); if (q > 0) P.at([70, 206, 334, 84, 322][i], [300, 262, 310, 408, 420][i], 0.62 * q, [-0.1, 0.05, 0.12, -0.07, 0.08][i], () => { card(P, '-88,-30 -78,-40 78,-42 88,-30 88,28 78,38 -40,38 -58,60 -62,38 -78,38 -88,28', 'cream', { ink: 5, t: 5, lift: 9 }); P.letters(['great post!!', 'keep going!!', 'so good!!', 'next one!!', 'don’t stop!!'][i], 0, 12, 34, 'ink', { weight: 900 }); }); }
      if (z < 1) rolled(P, St, St.keep('all', Q => St.whole(Q, 1, {})), lerp(H - 20, (P.top || 0) - 90, z)); tiles(P, v.word || 'THE FEED\nWROTE THEM!', 200, 112, 56, seg(k, 0.56, 0.86), { cols: ['gold', 'cream', 'red', 'cream'] });
    },
  },
  // The post was only ever the top of the page. It's sitting there, typing the rest.
  typing: {
    draw(P, t, k, v, o, St) {
      const C = P.C, q = held(P, k, 4, 12), still = P.still; P.fill(C.t('teal', -0.36)); P.flat([[150, -20, true], [250, -20, true], [470, 700, true], [-70, 700, true]], C.t('teal', -0.2)); P.flat([[176, -20, true], [224, -20, true], [360, 700, true], [40, 700, true]], C.t('teal', -0.06)); P.shape(poly(-10, 676, 410, 670, 410, 910, -10, 910), C.t('brown', -0.06), { ink: 4 }); for (const y of [716, 770, 830]) P.stroke([-10, y, 410, y - 5], 2.4, C.t('brown', -0.28));
      const lines = ['keep going!!', 'next one’s better!!', 'KEEP GOING!!'], typed = seg(q, 0.42, 0.62) * 3, on = typed > 0 && typed < 3, row = Math.min(2, Math.floor(typed)), hit = on && !still ? Math.floor(t * 12) : -1, cx = on ? 26 - (typed % 1) * 52 : 0, caught = q > 0.64;
      mo(P, 200, 604, 1.7, { t, mood: caught ? 'sad' : 'happy', want: on ? 0.3 : 0, noArms: true, look: caught ? [S(t * 2) * 5, -3] : on ? [cx * -0.2, 7] : [0, 6], eyes: 1, tilt: on ? S(t * 22) * 0.012 : 0 });
      // The post, wound in like any old bit of paper. Out it comes!
      const z = ease(seg(q, 0.02, 0.2)), up = seg(q, 0.25, 0.37); if (up < 1) P.at(200, lerp(444, 356, z) - up * up * 1100, lerp(1, 0.575, z), up * 0.24 + (z < 1 || still ? 0 : S(t * 30) * 0.008), () => P.at(-200, -444, 1, 0, () => { P.dark(poly(6, 14, 412, 14, 412, 906, 6, 906), 0.4 * z); P.clip(poly(0, 0, 400, 0, 400, 888, 0, 888), () => St.put(P, St.keep('all', Q => St.whole(Q, 1, {})))); if (z > 0) P.stroke([[0, 0, true], [400, 0, true], [400, 888, true], [0, 888, true], [0, 0, true]], 7); }));
      const r = back(seg(q, 0.36, 0.46)); if (r > 0) P.at(200 + cx, 604, 1, 0, () => { const H1 = 142 * r; card(P, [[-116, -H1, true], [0, -H1 - 3, true], [116, -H1 + 1, true], [117, 10, true], [-117, 10, true]], 'cream', { t: 3, lift: 8, ink: 3.6 }); P.clip(poly(-116, -H1, 116, -H1, 117, 8, -117, 8), () => lines.forEach((l, i) => { const u = clamp01(typed - i); if (u > 0) P.letters(l.slice(0, Math.ceil(l.length * u)), 0, -108 + i * 37, i === 2 ? 34 : 27, i === 2 ? 'red' : 'ink', { weight: i === 2 ? 900 : 400 }); })); });
      // The typewriter.
      const inn = still ? 0 : (1 - back(seg(q, 0.02, 0.18))) * 330; P.at(cx, inn, 1, 0, () => { P.limb([44, 602, 356, 598], [30, 30], C.t('ink', 0.16), { ink: 4 }); for (const x of [32, 368]) P.shape(poly(x - 11, 578, x + 11, 577, x + 11, 623, x - 11, 624), 'gold', { ink: 3.6, shade: 3 }); P.limb([356, 590, 386, 566], [7, 7], 'stone', { ink: 2.6 }); }); P.at(0, inn, 1, 0, () => { card(P, [[68, 616, true], [332, 612, true], [352, 700], [384, 774], [382, 800, true], [18, 802, true], [16, 776], [48, 702]], 'red', { t: 7, lift: 12, ink: 4.4, shade: [0, 9] }); P.shape(poly(128, 628, 272, 626, 274, 660, 126, 662), 'cream', { ink: 3 }); P.letters('more.', 200, 655, 34, 'red', { weight: 900 });
      for (let i = 0; i < 24; i++) { const rr = Math.floor(i / 8), x = 84 + (i % 8) * 33 + rr * 1.5 - rr * 5 + (i % 8) * rr * 1.4, y = 684 + rr * 26, dn = hit >= 0 && (hit * 7 + 3) % 24 === i ? 5 : 0; P.oval(x, y + 4, 11.5, 10, C.t('ink', 0.05), { ink: 0 }); P.oval(x, y + dn, 11, 9.4, i % 7 === 3 ? 'gold' : 'cream', { ink: 2.8 }); } });
      const a = on && !still ? hit % 2 : 0; for (const s of [-1, 1]) { const dn = on && !still && (s > 0) === !!a; const X = caught ? 200 + s * 150 : 200 + s * (92 - (hit >= 0 ? hit % 3 * 14 : 0)), Y = caught ? 470 + S(t * 5 + s) * 3 : dn ? 690 : 664; if (q < 0.3) continue; P.limb([200 + s * 214, caught ? 660 : 640, 200 + s * 188, caught ? 590 : 636, X, Y], [30, 28, 26], C.t('gold', -0.1), { ink: 3.6, shade: 4 }); mitt(P, X, Y, 1.05, s * (caught ? 0.2 : 0.5)); if (dn) for (const e of [-1, 1]) P.stroke([X + e * 28, Y - 14, X + e * 40, Y - 24], 4, 'cream', { flat: true }); }
      keycaps(P, v.word || 'THAT’S\nTHE FEED!', 120, seg(k, 0.62, 0.88));
    },
  },
  // A very tall gentleman in a very long coat. What's he got in there?
  coat: {
    draw(P, t, k, v, o, St) {
      const C = P.C, q = held(P, k, 4, 12), still = P.still; P.fill(C.t('navy', 0.02)); for (let y = 0; y < 17; y++) for (let x = 0; x < 6; x++) if (rnd(x * 5 + y * 3) > 0.42) P.flat(poly(x * 76 - 30 + (y % 2) * 38, y * 42 + 3, x * 76 + 38 + (y % 2) * 38, y * 42 + 3, x * 76 + 38 + (y % 2) * 38, y * 42 + 37, x * 76 - 30 + (y % 2) * 38, y * 42 + 37), C.t('navy', 0.09)); P.flat([[170, -20, true], [230, -20, true], [420, 720, true], [-20, 720, true]], 'gold', 0.14); P.shape(poly(-10, 706, 410, 702, 410, 910, -10, 910), C.t('navy', -0.3), { ink: 4 }); P.oval(200, 742, 210, 34, C.t('gold', -0.3), { ink: 0, alpha: 0.4 });
      const op = P.still ? ease(seg(q, 0.3, 0.44)) : seg(q, 0.3, 0.44) >= 1 ? 1 : Math.min(1.12, spring(seg(q, 0.3, 0.44), 6)), shy = q > 0.6;
      // Inside: a stepladder. (It isn't tall at all.)
      P.dark('70,772 200,752 336,772 200,794', 0.4); P.shape([[132, 404, true], [268, 404, true], [300, 470], [312, 764, true], [88, 764, true], [100, 470]], C.t('red', -0.42), { ink: 4.4 }); for (const s of [-1, 1]) P.limb([200 + s * 34, 440, 200 + s * 60, 764], [13, 13], 'wood', { ink: 3.4 }); for (let i = 0; i < 5; i++) P.shape(poly(200 - 37 - i * 6, 486 + i * 60, 200 + 37 + i * 6, 485 + i * 60, 200 + 38 + i * 6, 500 + i * 60, 200 - 38 - i * 6, 501 + i * 60), C.t('wood', 0.12), { ink: 3 }); P.shape(poly(152, 428, 248, 426, 252, 446, 148, 448), C.t('wood', 0.12), { ink: 3.4 });
      const fx = lerp(-1, 1, clamp01(op)) + Math.max(0, op - 1); for (const s of [-1, 1]) P.at(200 + s * 98, 0, [Math.abs(fx) < 0.05 ? 0.05 : fx * s, 1], 0, () => {
        const F = [[-14, 412, true], [40, 420, true], [92, 446], [102, 600], [100, 768, true], [2, 768, true]]; if (fx < 0) { P.shape(F, C.t('wood', 0.02), { ink: 4.2, shade: [-6, 0] }); P.shape([[12, 420, true], [98, 432, true], [74, 520, true], [46, 486, true]], C.t('wood', 0.16), { ink: 3.4 }); for (const y of [560, 640]) P.oval(78, y, 8, 8, C.t('wood', -0.4), { ink: 2.6 }); P.shape(poly(0, 584, 102, 584, 102, 612, 0, 612), C.t('wood', -0.2), { ink: 3.2 }); return; }
        P.shape(F, C.t('wood', 0.02), { ink: 4.2 }); P.clip(F, () => { P.fill(C.t('red', -0.04)); for (let i = 0; i < 8; i++) P.flat(poly(i * 16 - 8, 400, i * 16 - 1, 400, i * 16 - 1, 780, i * 16 - 8, 780), C.t('red', 0.22)); P.stroke([88, 440, 97, 600, 95, 780], 12, C.t('wood', 0.02), { flat: true }); });
        for (let i = 0; i < 3; i++) { const j = (s > 0 ? 3 : 0) + i, y = 512 + i * 82, w = still ? 0 : S(t * 3.2 + j * 1.7) * 0.07 + S(q * 60 + j) * 0.5 * clamp01(1 - (q - 0.4) / 0.14) * (q > 0.4 ? 1 : 0); P.at(i % 2 ? 62 : 38, y, [s * 1.16, 1.16], w, () => { P.stroke([0, -30, 0, 0], 2.6, 'cream', { flat: true }); P.dot(0, -31, 4, 'gold'); P.at(0, 8, 1, 0, () => LOOT[j](P)); }); }
      });
      mo(P, 200, 440, 1.16, { t, mood: shy ? 'sad' : 'happy', noArms: true, look: shy ? [S(t * 2.2) * 6, 2] : q > 0.3 ? [0, 7] : [S(t * 4) * 6, 0], eyes: 1, tilt: still ? 0 : S(t * 2.4) * 0.03 }); P.shape([[126, 420, true], [150, 400], [200, 430], [250, 400], [274, 420, true], [252, 466, true], [200, 440, true], [148, 466, true]], C.t('wood', 0.2), { ink: 4, shade: [0, 5] });
      P.shape([[136, 300], [146, 286], [254, 282], [266, 296], [234, 304], [166, 306]], C.t('wood', -0.1), { ink: 4 }); P.shape([[160, 288, true], [164, 240], [200, 248], [236, 236], [242, 284, true]], C.t('wood', 0.05), { ink: 4, shade: 5 }); P.shape(poly(160, 274, 241, 270, 242, 284, 160, 288), 'ink', { ink: 0 });
      for (const s of [-1, 1]) { const X = 200 + s * (98 + fx * 80), Y = lerp(560, 418, clamp01(fx)); P.limb([200 + s * 88, 440, 200 + s * (124 + fx * 12), lerp(492, 470, clamp01(fx)), X, Y], [42, 38, 32], C.t('wood', 0.08), { ink: 4, shade: 5 }); mitt(P, X, Y + 8, 0.9, s * 0.3); }
      // The page opens down the middle first, like a coat.
      const sw = ease(seg(q, 0.03, 0.22)); if (sw < 1) { const pic = St.keep('all', Q => St.whole(Q, 1, {})), c = Math.cos(sw * Math.PI / 2); for (const s of [-1, 1]) P.at(s < 0 ? 0 : 400, 0, [Math.max(0.02, c), 1], 0, () => P.at(s < 0 ? 0 : -400, 0, 1, 0, () => { piece(P, St, pic, s < 0 ? -10 : 200, -80, 210, 1080); P.flat(poly(s < 0 ? -10 : 200, -80, s < 0 ? 200 : 410, -80, s < 0 ? 200 : 410, 1000, s < 0 ? -10 : 200, 1000), '#17111c', sw * 0.4); P.stroke([200, -80, 200, 1000], 5); })); }
      const w = seg(k, 0.6, 0.86); if (w > 0) word(P, v, w, 158, 70, { edge: 13, lead: 0.84, by: 'me' });
    },
  },
  // Three phones, face down. Three people, outside.
  putdown: {
    draw(P, t, k, v, o, St) {
      // The page folds up like a fan. Outside: three people, up they pop, and down go three phones.
      const C = P.C, q = held(P, k, 4, 12), fold = ease(seg(q, 0.02, 0.26)); P.fill(C.t('sage', 0.4)); P.oval(330, 290, 46, 46, 'gold', { ink: 0 }); cloud(P, 90, 300, 0.8); P.flat('-10,500 120,470 280,486 410,460 410,900 -10,900', C.t('teal', 0.25)); P.stroke('-10,500 120,470 280,486 410,460', 3.6);
      [[72, 520, 0.62, pell, { mood: 'proud' }], [200, 526, 0.72, nana, { mood: 'smile' }], [330, 520, 0.66, dez, { mood: 'grin' }]].forEach(([x, y, s, f, p], i) => { const u = seg(q, 0.2 + i * 0.07, 0.44 + i * 0.07); if (u <= 0) return; const Y = y + (P.still ? 320 * (1 - ease(u)) : 320 * Math.exp(-5.5 * u) * Math.cos(11 * u) * (1 - u)) - (u >= 1 && !P.still ? Math.abs(S(t * 3 + i)) * 7 : 0); boing(P, x, 700, x, Math.min(690, Y + 70), 54, [['red', 'cream'], ['teal', 'cream'], ['gold', 'cream']][i], { n: 7 }); P.at(x, Y, 1, S(u * 14) * 0.08 * (1 - u), () => f(P, 0, 0, s, Object.assign({ t: t + i }, p))); });
      const tb = back(seg(q, 0.12, 0.28)); if (tb > 0) P.at(0, 906, [1, Math.max(0.03, tb)], 0, () => P.at(0, -906, 1, 0, () => { card(P, poly(-14, 588, 414, 582, 414, 920, -14, 920), 'wood', { ink: 4, t: 0, lift: -9 }); for (const y of [640, 700, 770]) P.stroke([-10, y, 410, y - 5], 2.4, C.t('wood', -0.25)); }));
      for (let i = 0; i < 3; i++) { const u = seg(q, 0.46 + i * 0.07, 0.54 + i * 0.07); if (u > 0) P.at(78 + i * 122, lerp(200, 652, u * u), lerp(1.4, 1, u), (i - 1) * 0.14 + (1 - u) * 1.6, () => { P.dark([-30, -46, 36 + (1 - u) * 30, -46, 38 + (1 - u) * 30, 56 + (1 - u) * 40, -28, 58 + (1 - u) * 40], 0.35); P.at(0, 0, 1.1, 0, () => theirs(P)); }); }
      if (fold < 1) concertina(P, St, St.keep('all', Q => St.whole(Q, 1, {})), fold, 8); const w = seg(k, 0.66, 0.9); if (w > 0) P.letters(v.word || 'PUT IT\nDOWN.', 200, 160, 108, 'cream', { write: w, edge: 15, weight: 900, lead: 0.88 });
    },
  },
  // It peels itself off the wall and walks up to you.
  stepout: {
    draw(P, t, k, v, o, St) {
      // Somebody's cutting it out of the wallpaper. Then it gets down and walks up to you.
      const C = P.C, [x, y, s] = o.at || [200, 600, 0.9], q = held(P, k, 4, 10), pose = (n, up) => St.keep('cut' + n, Q => cutout(Q, 10, 40, 380, 846, () => shadow(Q, 200, 862, 2.1, { t: 0, still: true, wake: 1, solid: 1, color: DARK, up }), { rim: 9, torn: true, lift: 10, seed: 4 + n })), A = pose(0, 0), B = pose(1, 1);
      St.whole(P, t, { hide: 1 }); const at = (X, Y, z, a, pic, sx = 1) => P.at(X, Y, [z / 2.1 * sx, z / 2.1], a, () => P.at(-200, -862, 1, 0, () => St.put(P, pic)));
      const cut = seg(q, 0.02, 0.2), hop = seg(q, 0.32, 0.72); P.wash('ink', 0.5 * seg(k, 0.26, 0.6));
      // the hole it leaves: bare plaster, and a bit of old brick
      if (q > 0.2) { const g = P.g; at(x, y, s, 0, outline(St, 'gap', A, C.t('cream', -0.06))); g.save(); at(x - 3, y - 4, s * 0.985, 0, outline(St, 'gap2', A, C.t('brown', -0.5))); g.restore(); }
      if (cut < 1) { shadow(P, x, y, s, { t, wake: 1, solid: 0.9, color: DARK }); const Y = lerp(y - 390 * s, y + 10, cut); P.clip(poly(-60, -60, 460, -60, 460, Y, -60, Y), () => at(x, y, s, 0, A)); scissors(P, x + 62 * s + S(cut * 40) * 6, Y, 1.05, Math.abs(S(cut * 34))); }
      else { const n = 4, i = Math.min(n - 1, Math.floor(hop * n)), u = clamp01((hop * n - i) * 1.7), z = (i + (hop >= 1 ? 1 : ease(u))) / n, up = q < 0.32 || P.still ? 0 : S(clamp01(u) * Math.PI) * 34, lean = P.still ? 0 : q < 0.32 ? S(seg(q, 0.2, 0.32) * Math.PI) * 0.16 : (i % 2 ? -1 : 1) * 0.06 * S(clamp01(u) * Math.PI); at(lerp(x, 200, z), lerp(y, 1010, z) - up, lerp(s, 2.1, z), lean, !P.still && hop > 0 && hop < 1 && i > 0 && i < 3 ? B : A); }
      tiles(P, v.word || 'STOP\nSCROLLING', 200, 560, 84, seg(k, 0.74, 0.95), { by: 'shadow', cols: ['cream', 'red', 'cream', 'gold'] });
    },
  },
  // The colour runs down the page and off the bottom.
  drain: {
    under(P, o, St) { const keep = P.C; P.C = sketch(); P.fill('cream'); St.def.bg(P, o, St); St.def.live(P, 1, { hide: 1 }, o, St); if (St.def.fg) St.def.fg(P, o, St); P.C = keep; },
    draw(P, t, k, v, o, St) {
      const C = P.C, e = seg(k, 0.04, 0.62), n = 16, top = [], pts = [[-20, 960, true]]; for (let i = 0; i <= n; i++) { const x = i * (400 / n), d = rnd(i * 2.3) * 0.34, u = clamp01((e * 1.36 - d)); top.push([x, lerp(-60, 960, u * u * (3 - 2 * u))]); } pts.push([-20, top[0][1], true]); top.forEach(([x, y], i) => { pts.push([x - 9, y - 6, false], [x, y + (i % 2 ? 44 : -30) * S(e * Math.PI), false], [x + 9, y - 6, false]); }); pts.push([420, top[n][1], true], [420, 960, true]);
      St.pic(P, 'under'); if (e < 1) { P.clip(pts, () => St.whole(P, t, { hide: 1 })); P.pen(P.line(pts, true), 4); for (let i = 0; i < 9; i++) { const x = 20 + i * 45, y = top[Math.min(n, Math.round(x / 25))][1] - 30 - rnd(i) * 90, c = ['red', 'gold', 'teal', 'pink'][i % 4]; if (y > 0) P.limb([x, y, x + 1, y + 20 + rnd(i * 3) * 30], [5, 12], c, { ink: 2.6 }); } }
      const [x, y, s] = o.at || [200, 600, 0.9], q = seg(k, 0.4, 0.66); shadow(P, x, y, s * (1 + 0.06 * q), { t, wake: 1, solid: 0.97, color: DARK, wave: seg(k, 0.66, 0.74) }); word(P, v, seg(k, 0.7, 0.92), 246, 124, { edge: 16, line: 'cream', color: 'ink' });
    },
  },
  // Two hands take hold of the picture and tear it in half.
  tear: {
    draw(P, t, k, v, o, St) {
      const C = P.C, rip = ease(seg(k, 0.12, 0.42)), open = ease(seg(k, 0.36, 0.7)), e = [[214, -70]]; for (let i = 1; i <= 26; i++) e.push([200 + S(i * 1.7) * 13 + (rnd(i) - 0.5) * 22 + (i - 13) * -1.6, -70 + i * 40]); P.fill('ink'); P.light('200,-60! 420,900! -20,900!', 0.05, 'white');
      shadow(P, 200, lerp(980, 930, open), 1.7, { t, wake: seg(k, 0.4, 0.55), solid: 1, color: C.t('navy', -0.3) }); word(P, v, seg(k, 0.7, 0.92), 660, 150);
      const ripY = lerp(-70, 970, rip), side = sd => { const d = sd * (open * 168 + (rip < 1 ? 5 : 8)), a = sd * open * 0.09, edge = e.map(([x, y]) => [x + (y > ripY ? 0 : 0), y]); P.g.save(); P.g.translate(200 + d, 900); P.g.rotate(a); P.g.translate(-200, -900); const poly2 = [...edge.map(p => [p[0], p[1], true]), [200 + sd * 260, 970, true], [200 + sd * 260, -70, true]]; P.clip(poly2, () => St.whole(P, t, { hide: 1 })); P.shape([...edge.filter(p => p[1] <= ripY).map(p => [p[0], p[1], true]), ...edge.filter(p => p[1] <= ripY).reverse().map(([x, y], i) => [x + sd * (7 + rnd(i) * 7), y, true])], 'white', { ink: 2.6 }); P.g.restore(); };
      if (rip < 1 && open === 0) { St.whole(P, t, { hide: 1 }); const E = e.filter(p => p[1] <= ripY); if (E.length > 1) P.shape([...E.map(([x, y]) => [x - 7 * (1 - y / 1000), y, true]), ...E.slice().reverse().map(([x, y]) => [x + 9 * (1 - y / 1000), y, true])], 'ink', { ink: 5, line: C.white }); } else { side(-1); side(1); }
      if (open < 1) for (const sd of [-1, 1]) { const X = 200 + sd * (18 + open * 168), Y = 118 - open * 20 + (1 - seg(k, 0.02, 0.12)) * -160; for (let i = 0; i < 4; i++) P.limb([X - sd * 6, Y - 40 + i * 17, X + sd * 26, Y - 44 + i * 18], [13, 9], DARK, { ink: 2, line: C.t('sage', -0.3) }); }
    },
  },
  // Pulled up like a blind.
  blind: {
    draw(P, t, k, v, o, St) {
      const C = P.C, n = 7, u = ease(seg(k, 0.16, 0.6)), snap = seg(k, 0.02, 0.14), y0 = -40, h = 970, fall = S(seg(k, 0.6, 0.8) * Math.PI * 3) * 14 * (1 - seg(k, 0.6, 0.8)); P.fill(C.t('navy', -0.5)); for (let i = 0; i < 40; i++) P.dot(rnd(i) * 400, 120 + rnd(i * 3) * 560, 1 + rnd(i) * 1.6, 'cream'); shadow(P, 200, 1000, 1.9, { t, wake: seg(k, 0.36, 0.5), solid: 1, color: DARK, up: seg(k, 0.2, 0.3) * (1 - seg(k, 0.62, 0.74)) }); word(P, v, seg(k, 0.7, 0.94), 640, 112);
      const show = lerp(1, 0.1, u), g = P.g; for (let i = 0; i < n; i++) { const a = y0 + h / n * i, H1 = h / n, Y = y0 + (H1 * show) * i + fall + (snap < 1 ? S(snap * 9) * 5 : 0); g.save(); g.translate(0, Y); g.scale(1, show); g.beginPath(); g.rect(-20, 0, 440, H1 + 0.6); g.clip(); g.translate(0, -a); St.whole(P, t, { hide: 1 }); g.restore(); if (u > 0 && u <= 1) { g.save(); g.globalAlpha *= Math.min(1, u * 3) * (i % 2 ? 0.45 : 0.12); g.fillStyle = C.ink; g.fillRect(-20, Y, 440, H1 * show); g.restore(); if (u > 0.04) P.stroke([-10, Y + H1 * show, 200, Y + H1 * show + 1, 410, Y + H1 * show], 2.4, 'ink', { flat: true }); } }
      const by = y0 + h * show + fall; if (u > 0) { P.shape(poly(-20, by - 4, 420, by - 4, 420, by + 14, -20, by + 14), 'wood', { shade: [0, 4], ink: 3.4 }); P.stroke([200, by + 12, 200, by + 52], 2.4, C.t('cream', -0.1)); P.oval(200, by + 58, 7, 9, 'red', { ink: 2.6 }); }
    },
  },
  // The camera pulls back. The whole post was on a phone. It's holding the phone.
  pullout: {
    draw(P, t, k, v, o, St) {
      const C = P.C, z = ease(seg(k, 0.04, 0.5)), s = lerp(1, 0.31, z), cx = 200, cy = lerp(444, 636, z), g = P.g; P.fill(C.t('navy', -0.62));  shadow(P, 200, 1112, 2.15, { t, wake: seg(k, 0.34, 0.52), solid: 1, color: DARK });
      const w = 200 * s, h = 444 * s; P.flat(poly(cx - w, cy - h, cx + w, cy - h, cx + 150, 330, cx - 150, 330), C.t('gold', 0.5), 0.1 * z);
      g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-200, -444); P.shape(poly(-34, -46, 434, -46, 434, 934, -34, 934), 'ink', { ink: 10, line: C.t('navy', 0.25) }); g.beginPath(); g.rect(-6, -6, 412, 900); g.clip(); St.whole(P, t, { hide: 1 }); g.restore();
      const hd = seg(k, 0.1, 0.34); for (const sd of [-1, 1]) { const X = cx + sd * (w + 34 * s + (1 - hd) * 180), Y = cy + h * 0.32; const c = C.t('navy', -0.45), O = { ink: 2.6, line: C.t('sage', -0.35) }; P.limb([X + sd * 150, 1010, X + sd * 44, Y + 120, X + sd * 14, Y + 16], [70, 52, 44], c, O); for (let i = 0; i < 4; i++) P.limb([X + sd * 16, Y - 40 + i * 20, X - sd * 16, Y - 42 + i * 21], [18, 13], c, O); P.limb([X + sd * 14, Y + 30, X - sd * 24, Y + 4], [20, 14], c, O); }
      word(P, v, seg(k, 0.6, 0.86), 246, 92);
    },
  },
};
