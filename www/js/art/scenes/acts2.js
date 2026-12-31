// More pages between acts: a shadow theatre you light yourself, a dress-up doll
// off the back of a comic, and a tunnel book with hands in it. (See acts.js.)
import { rnd, poly, lerp, clamp01, seg, ease, TAU } from '../ink.js';
import { juno, soup, pigeon, mo, hand, seagull } from '../cast.js';
import { card, tape, crease, spring, under, peer, jag, step } from '../paper.js';
import { hooks } from '../creature.js';
import { page, mine, handset } from './acts.js';
const S = Math.sin;
const star = (x, y, r, a = 0) => Array.from({ length: 10 }, (_, i) => { const b = a - TAU / 4 + i / 10 * TAU, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(b) * q, y + S(b) * q, true]; });

// ── "What is the shadow?": a shadow theatre ──────────────
const SCR = [[50, 182, true], [120, 178], [200, 180], [280, 177], [351, 182, true], [354, 300], [352, 424, true], [200, 427], [48, 424, true], [46, 300]];
// A puppet cut out of black card, with its joints pinned and holes for eyes. Origin: its feet.
function puppet(P, x, y, s, o) {
  const ink = '#1d1826', lit = o.lit, t = o.t, up = o.up, L = o.look || [0, 0], N = { ink: 0 }, sway = o.sway || 0, pinhole = (X, Y) => P.dot(X, Y, 3.4 / Math.max(1, s * 0.9), lit);
  P.at(x, y, s, sway * 0.1, () => {
    for (const [k, q] of [[-1, 0], [1, 0.06]]) P.at(k * 15, -148, 1, sway * 0.16 * k + q * k, () => { P.shape([[-13, -8], [13, -8], [10, 70], [8, 146, true], [-10 + k * 2, 146, true], [-10, 70]], ink, N); P.shape(k < 0 ? '-18,142 6,138 8,150 -19,150' : '-7,138 18,142 19,150 -8,150', ink, N); pinhole(0, 2); });
    P.shape([-33, -146, -38, -200, -46, -262, -26, -286, 0, -290, 27, -286, 47, -262, 39, -200, 34, -146, 0, -138], ink, N);
    for (const k of [-1, 1]) { const a = k < 0 ? 0.26 + S(t * 1.4) * 0.08 : lerp(-0.26, -2.35, up) + S(t * 2.4) * 0.1 * up; P.at(k * 36, -262, 1, a + sway * 0.2, () => { P.limb([0, 0, 0, 64], [25, 18], ink, N); pinhole(0, 0); P.at(0, 64, 1, k < 0 ? 0.1 : lerp(-0.1, -0.5, up), () => { P.limb([0, 0, 0, 62], [18, 13], ink, N); pinhole(0, 0); P.at(0, 66, 1.05, Math.PI / 2, () => hand(P, 0, 0, 0, ink, 'open', 1, { extra: true, line: ink, spread: up > 0.4 && k > 0 ? 1.3 : 0.9 })); }); }); }
    P.at(0, -284, 1, sway * 0.18, () => { P.shape([-36, 0, -41, -42, -26, -76, 2, -87, 28, -74, 41, -42, 35, 0, 0, 6], ink, N); const h = o.eyes; for (const k of [-1, 1]) if (h < 0.2) P.stroke([k * 15 - 8 + L[0], -36, k * 15 + 8 + L[0], -36], 3, lit, { flat: true }); else P.shape([[k * 15 - 8 + L[0] * 4, -36 + L[1] * 3, false], [k * 15 + L[0] * 4, -36 - 11 * h + L[1] * 3, false], [k * 15 + 8 + L[0] * 4, -36 + L[1] * 3, false], [k * 15 + L[0] * 4, -36 + 11 * h + L[1] * 3, false]], lit, N); });
  });
}
const swag = (P, x0, x1, y, h, c) => { const C = P.C, n = 4, d = [[x0, y - 26, true]]; for (let i = 0; i <= n; i++) d.push([lerp(x0, x1, i / n), y, true], ...(i < n ? [[lerp(x0, x1, (i + 0.5) / n), y + h]] : [])); d.push([x1, y - 26, true]); under(P, d, 7, 0.4); P.shape(d, c, { ink: 3.4 }); for (let i = 0; i < n; i++) for (const q of [0.3, 0.7]) P.stroke([lerp(x0, x1, (i + q) / n), y - 18, lerp(x0, x1, (i + 0.4 + q * 0.2) / n), y + h * 0.42], 2.4, C.t(c, -0.4), { flat: true }); };

// ── "What's wrong with Juno?": dress her up ──────────────
// (Every outfit's the same idea. They're all the feed's.)
const tabs = (P, L) => { for (const [x, y, a] of L) P.at(x, y, 1, a, () => { P.shape(poly(-9, -13, 9, -13, 8, 8, -8, 8), 'white', { ink: 2.4 }); P.stroke([-7, 1, 7, 1], 1.6, P.C.t('stone', 0), { flat: true }); }); };
const BODY = [[-84, 176, true], [-80, 110], [-72, 52], [-46, 24], [-18, 13, true], [0, 30], [20, 13, true], [48, 24], [72, 54], [80, 112], [84, 176, true]];
const OUTFITS = [
  P => { const C = P.C; tabs(P, [[-52, 18, -0.5], [54, 18, 0.5], [-86, 128, -1.5], [86, 128, 1.5]]); card(P, BODY, 'white', { t: 2.5, lift: 5 }); P.clip(BODY, () => { for (let i = 0; i < 7; i++) P.flat(poly(-100, 34 + i * 28, 100, 34 + i * 28, 100, 45 + i * 28, -100, 45 + i * 28), 'teal'); }); P.shape(poly(-46, 62, 48, 60, 49, 128, -45, 130), 'cream', { ink: 3 }); P.letters('I', -30, 88, 28, 'ink', { neat: true }); P.shape([2, 98, -12, 84, -13, 74, -6, 69, 1, 74, 8, 69, 15, 74, 14, 84], 'red', { ink: 2.4 }); P.letters('GULLS', 2, 122, 28, 'ink', { neat: true }); },
  P => { const C = P.C, w = C.t('stone', 0.4); tabs(P, [[-44, 18, -0.4], [46, 18, 0.4]]); for (const k of [-1, 1]) card(P, [[k * 52, 30], [k * 88, 60], [k * 112, 150, true], [k * 98, 138], [k * 92, 164, true], [k * 80, 146], [k * 72, 168, true], [k * 54, 130]], w, { t: 2.5, lift: 5 }); card(P, [[-58, 176, true], [-62, 90], [-46, 26], [-18, 13, true], [0, 30], [20, 13, true], [48, 26], [64, 90], [60, 176, true]], 'white', { t: 2.5, lift: 4 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) P.stroke([-38 + i * 24 + (r % 2) * 8, 62 + r * 27, -31 + i * 24 + (r % 2) * 8, 70 + r * 27, -23 + i * 24 + (r % 2) * 8, 62 + r * 27], 2.6, C.t('stone', 0.05)); },
  P => { const C = P.C; tabs(P, [[-52, 18, -0.5], [54, 18, 0.5], [-86, 128, -1.5], [86, 128, 1.5]]); card(P, BODY, 'red', { t: 2.5, lift: 5 }); P.shape([[-20, 14, true], [0, 32], [22, 14, true], [40, 24, true], [2, 82, true], [-38, 24, true]], 'white', { ink: 3 }); for (const y of [104, 134]) for (const x of [-22, 24]) { P.oval(x, y, 7, 7, 'gold', { ink: 2.6 }); } P.at(-46, 88, 0.26, 0, () => seagull(P, 0, 40, 1, 1, { look: 1 })); },
];
const HATS = [
  P => { tabs(P, [[-44, -4, -1.2], [44, -4, 1.2]]); P.at(-2, 6, 0.62, 0, () => seagull(P, 0, 0, 1, P.still ? 1 : P.T, { look: P.L > 0.1 ? 1 : P.L < -0.1 ? -1 : undefined })); },
  P => { const C = P.C; tabs(P, [[-40, 0, -1.2], [42, 0, 1.2]]); card(P, [[-46, 6, true], [-50, -22], [-34, -50], [0, -60], [36, -50], [50, -22], [48, 6, true]], 'white', { t: 2.5, lift: 4 }); for (const k of [-1, 1]) { P.oval(k * 20, -34, 8, 8.6, 'white', { ink: 2.8 }); P.dot(k * 20 + P.L * 3, -33, 4, 'ink'); } P.shape([[-20, -16, true], [22, -16, true], [34, 6], [2, 14, true], [-30, 6]], 'gold', { ink: 3, shade: 3 }); P.shape('4,2 12,2 9,9 2,9', 'red', { ink: 0 }); },
  P => { const C = P.C; tabs(P, [[-44, 0, -1.2], [44, 0, 1.2]]); card(P, [[-40, 0, true], [-54, -34], [-30, -46], [0, -40], [32, -46], [55, -34], [42, 0, true]], 'white', { t: 2.5, lift: 4 }); card(P, [[-46, 6, true], [-44, -10, true], [44, -10, true], [47, 6, true], [0, 12]], 'navy', { t: 2, lift: 2 }); P.shape(star(0, -24, 11), 'gold', { ink: 2.4 }); },
];
const dashes = (P, d, c = 'ink', w = 2.4) => { const q = P.line(d, true), g = P.g; g.save(); g.setLineDash([9, 7]); g.lineWidth = w; g.strokeStyle = P.C[c] || c; g.beginPath(); P.trace(q); g.stroke(); g.restore(); };
const snipper = (P, x, y, a, open) => P.at(x, y, 1, a, () => { const C = P.C; for (const k of [-1, 1]) P.at(0, 0, 1, k * (0.06 + open * 0.34), () => { P.shape([[-4, k * 2], [46, k * -3, true], [60, k * 1, true], [44, k * 7], [0, k * 8]], C.t('stone', 0.36), { ink: 2.8, shade: 2 }); P.limb([-4, k * 2, -24, k * 13], [9, 9], 'red', { ink: 2.6 }); P.oval(-38, k * 19, 16, 12, 'red', { ink: 3 }); P.oval(-38, k * 19, 8.5, 5.6, C.t('pink', 0.2), { ink: 2 }); }); P.oval(0, 0, 4, 4, 'gold', { ink: 2.2 }); });

// ── "How do I get out?": a tunnel book ───────────────────
const RINGS = 6, MID = [200, 306];
const mouth = (i, sd) => { const n = 18, r = []; for (let j = 0; j < n; j++) { const a = j / n * TAU; r.push([Math.cos(a) * (128 + (rnd(sd + j * 1.7) - 0.5) * 30), S(a) * (148 + (rnd(sd + j * 2.9 + 4) - 0.5) * 32), true]); } return r; };
const HOLES = Array.from({ length: RINGS }, (_, i) => mouth(i, 7 + i * 31));

// Two dozen hands is a lot to draw every time, so each sort gets drawn once and stamped.
function palm(P, St, i, wide, skin, line, x, y, a, s) {
  const M = St.memo.palms || (St.memo.palms = {}), k = Math.min(3, (P.K || 1) * 1.1), id = i * 2 + wide; let c = M[id]; if (!c || c.k !== k) { c = M[id] = document.createElement('canvas'); c.k = k; c.width = Math.ceil(76 * k); c.height = Math.ceil(80 * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 24 * k, 40 * k); const Q = P.sub(g); Q.scale = Math.max(0.5, s); hand(Q, 0, 0, 0, skin, 'open', 1, { extra: true, line, spread: 1 + wide * 0.35 }); }
  const g = P.g; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.drawImage(c, -24, -40, 76, 80); g.restore();
}

export default {
  'act-theatre': {
    bg(P, o) {
      const C = P.C, q = page(P, o); P.fill(C.t('navy', -0.5)); for (let i = 0; i < 12; i++) P.flat(poly(i * 36 - 14, -60, i * 36 + 4, -60, i * 36 + 4, 1000, i * 36 - 14, 1000), C.t('navy', -0.42)); P.light('-40,60! 440,60! 400,560 0,560', 0.05, 'gold');
      // the box: a wooden toy theatre with its front off
      card(P, poly(14, 150, 386, 150, 392, 462, 8, 462), C.t('red', -0.24), { t: 6, lift: 14, ink: 4 }); card(P, [[24, 168, true], [376, 168, true], [380, 448, true], [20, 448, true]], C.t('gold', -0.04), { t: 0, lift: 0 }); for (const x of [34, 366]) for (let i = 0; i < 6; i++) P.shape(star(x, 204 + i * 42, 9.5, 0.1), i % 2 ? 'cream' : 'red', { ink: 2.2 });
      P.shape(SCR, C.t('brown', -0.4), { ink: 4 });
      // its name up in lights
      card(P, [[56, 160, true], [60, 118], [92, 100, true], [200, 88], [308, 100, true], [340, 118], [344, 160, true]], C.t('red', -0.04), { t: 5, lift: 9, ink: 4 }); P.shape([[70, 151, true], [74, 122], [98, 110, true], [200, 99], [302, 110, true], [326, 122], [330, 151, true]], 'cream', { ink: 3 }); P.letters(`${q.d} ${q.n} ${q.m}`, 200, 143, 40, 'ink', { weight: 900, neat: true });
      card(P, poly(26, 446, 374, 446, 388, 470, 12, 470), C.t('wood', 0.02), { t: 6, lift: 6 });
    },
    live(P, t, v, o) {
      const C = P.C, k = v.open === undefined ? 1 : v.open, L = v.at || [0, 0], on = v.on || 0, sw = P.still ? 0 : (v.sw || 0), idle = P.still ? 0 : S(t * 0.6) * 0.34 * (1 - on), q = page(P, o), u = clamp01(L[0] * 0.5 * (on || Math.abs(L[0]) > 0.02 ? 1 : 0) + idle + 0.42), lx = lerp(80, 320, u), ly = 398 + L[1] * 10, T = P.still ? 1 : step(t, 8), flick = P.still ? 0 : (rnd(Math.floor(t * 8)) - 0.5) * 5;
      const gx = lx, gy = 326; P.clip(SCR, () => { P.flat(SCR, C.t('red', -0.36)); for (const [r, c] of [[250, C.t('red', -0.16)], [196, C.t('gold', -0.3)], [148, C.t('gold', -0.08)], [100, C.t('gold', 0.22)], [54, C.t('gold', 0.6)]]) P.oval(gx, gy, r + flick, (r + flick) * 0.94, c, { ink: 0 });
        // The nearer something is to the light, the bigger its shadow, and the faster it runs away from it.
        const pr = (d, x, y, fn, s = 1) => { const m = 1 + d, X = lx + (x - lx) * m, Y = ly + (y - ly) * m; fn(X, Y, s * m); };
        const far = C.t('brown', -0.2); pr(0.05, 200, 426, (X, Y, s) => P.at(X, Y, s, 0, () => { for (const [x, w, h, r] of [[-190, 52, 92, 1], [-138, 40, 128, 0], [-98, 56, 74, 1], [66, 44, 104, 1], [112, 50, 72, 0], [150, 60, 130, 1]]) { P.flat(r ? [[x, -h, true], [x + w / 2, -h - 26, true], [x + w, -h, true], [x + w, 10, true], [x, 10, true]] : poly(x, -h, x + w, -h, x + w, 10, x, 10), far); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (rnd(x + i * 3 + j) > 0.45) P.flat(poly(x + 9 + i * 18, -h + 14 + j * 22, x + 18 + i * 18, -h + 14 + j * 22, x + 18 + i * 18, -h + 26 + j * 22, x + 9 + i * 18, -h + 26 + j * 22), C.t('gold', 0.1)); } }));
        const mid = C.t('brown', -0.5); pr(0.2, 326, 432, (X, Y, s) => P.at(X, Y, s, 0, () => { P.limb([0, 10, 0, -150, -14, -172, -34, -168], [8, 6, 5], mid, { ink: 0 }); P.shape([[-46, -168, true], [-22, -168, true], [-28, -146, true], [-40, -146, true]], mid, { ink: 0 }); }));
        const near = Math.max(0, 1 - Math.abs(lx - 190) / 130), wide = 0.3 + 0.34 * near; pr(wide, 200, 434, (X, Y, s) => { P.limb([X - 60 * s * 0.5, Y + 40, X - 46 * s * 0.42, Y - 60 * s], [4, 3], '#1d1826', { ink: 0 }); puppet(P, X, Y + 2, s * 0.415, { t: T, up: P.still ? 1 : ease(clamp01(0.5 + S(t * 0.8) * 1.4 + near)), sway: sw * 0.8 + (P.still ? 0 : S(T * 1.1) * 0.12), look: [clamp01((lx - X) / 160 + 0.5) * 2 - 1, 0.6], eyes: P.still ? 0.7 : S(t * 0.9) > 0.97 ? 0 : 0.5 + 0.5 * near, lit: C.t('gold', 0.45) }); });
        P.pen(P.line(SCR, true), 9, C.t('brown', -0.6)); });
      // curtains, and the bit that hangs down over the top
      const c = ease(k), red = C.t('red', -0.1); for (const s of [-1, 1]) { const e = 200 + s * lerp(-2, 124, c) , w = lerp(158, 34, c), x0 = 200 + s * 156, d = [[x0, 172, true], [e, 172, true], [e + s * 10 * c + sw * 6, 260], [e + s * 22 * c + sw * 9, 350], [e + s * 6 * c, 438, true], [x0, 438, true]]; under(P, d, 5, 0.3); P.shape(d, red, { ink: 3.4 }); for (let i = 1; i < 5; i++) { const f = i / 5; P.stroke([lerp(x0, e, f), 176, lerp(x0, e + s * 12 * c, f), 300, lerp(x0, e + s * 4 * c, f), 434], 2.8, C.t('red', -0.46), { flat: true }); } if (c > 0.5) P.limb([x0, 360, e + s * 8 * c, 356], [9, 8], 'gold', { ink: 2.4 }); }
      swag(P, 44, 356, 190, 24, C.t('red', 0.02)); card(P, poly(136, 158, 266, 156, 267, 184, 135, 186), 'gold', { t: 2.5, lift: 5 }); P.letters(q.w, 200, 180, 26, 'ink', { neat: true });
      // your hand, holding the light
      const hx = lx, hy = ly + 24; mine(P, hx + 12, hy + 20, -Math.PI / 2 - 0.3, 1.5, 2, [392, 620, lerp(hx, 390, 0.5), 560, hx + 16, hy + 40]); P.at(hx, hy - 6, 1, sw * 0.2, () => { P.light([[-26, -20], [0, -46], [26, -20], [20, 14], [-20, 14]], 0.32, C.t('gold', 0.5)); P.shape(poly(-14, -22, 14, -22, 16, 16, -16, 16), C.t('gold', 0.55), { ink: 3.2 }); P.shape([[0, -17 - flick * 0.6, true], [6, -2], [0, 8], [-6, -2]], 'red', { ink: 2 }); P.shape(poly(-19, -22, 19, -22, 10, -34, -10, -34), 'teal', { ink: 3 }); P.shape(poly(-19, 14, 19, 14, 20, 23, -20, 23), 'teal', { ink: 3 }); });
      // The front row. One of them isn't watching the show.
      const dk = '#231c30', rim = { ink: 3, line: C.t('gold', -0.25) }, bob = i => P.still ? 0 : S(T * 2 + i * 2) * 2; const at = (x, y, fn) => P.at(x, y, 1, 0, fn);
      at(50, 474 + bob(0), () => { P.shape([[-34, 30, true], [-30, -14], [-34, -44, true], [-12, -28], [12, -28], [32, -46, true], [30, -12], [34, 30, true]], dk, rim); }); at(122, 480 + bob(1), () => { P.shape([[-20, 30, true], [-18, -8], [-14, -28], [2, -36], [18, -26], [30, -16, true], [18, -10], [22, 30, true]], dk, rim); });
      at(354, 476 + bob(2), () => { P.oval(2, -42, 17, 15, dk, rim); P.shape([[-32, 30, true], [-30, -10], [-20, -32], [4, -36], [26, -26], [32, -4], [34, 30, true]], dk, rim); });
      at(270, 478 + bob(3), () => { const turn = on > 0.3 || !P.still && (t % 9) > 6.6; if (turn) { P.clip(poly(-70, -90, 70, -90, 70, 22, -70, 22), () => mo(P, 0, 48, 0.62, { t, noArms: true, look: [L[0] * 6, -3], mood: 'happy', want: 0.2 })); } else { const d = []; for (let i = 0; i < 20; i++) { const a = Math.PI + i / 19 * Math.PI, r = i % 2 ? 41 : 52; d.push([Math.cos(a) * r, S(a) * r * 0.94 + 4, true]); } P.shape([...d, [46, 30, true], [-46, 30, true]], dk, rim); } });
    },
  },
  'act-doll': {
    bg(P, o) {
      const C = P.C, q = page(P, o); P.fill('pink'); for (let j = 0; j < 34; j++) for (let i = 0; i < 15; i++) P.dot(i * 29 - 4 + (j % 2) * 14, j * 28 - 20, 4.2, C.t('pink', 0.24));
      // a glossy sort of page. It's been stapled into something
      P.shape([[104, 206], [150, 176], [206, 168], [262, 178], [306, 210], [312, 330], [306, 480], [300, 620, true], [98, 620, true], [92, 470], [90, 330]], C.t('cream', 0.2), { ink: 0 }); dashes(P, [[104, 206], [150, 176], [206, 168], [262, 178], [306, 210], [312, 330], [306, 480], [300, 620, true], [98, 620, true], [92, 470], [90, 330]], 'ink', 2.6);
      P.at(212, 126, 1, -0.02, () => { card(P, [[-150, -26, true], [152, -30, true], [138, 0, true], [154, 28, true], [-150, 30, true], [-138, 2, true]], 'red', { t: 4, lift: 6 }); P.letters('DRESS UP JUNO!', 0, 17, 47, 'cream', { weight: 900 }); });
      // spare bits, waiting to be cut out
      const box = (x, y, w, h, a, fn) => P.at(x, y, 1, a, () => { const d = poly(-w / 2, -h / 2, w / 2, -h / 2, w / 2, h / 2, -w / 2, h / 2); P.flat(d, 'white', 0.94); dashes(P, d); fn(); });
      box(49, 212, 70, 76, -0.05, () => { P.at(0, 26, 0.46, 0, () => seagull(P, 0, 0, 1, 1, { look: 1 })); }); box(48, 305, 68, 76, 0.04, () => { for (const y of [-22, 0, 22]) { P.stroke([-22, y - 5, 0, y + 7, 24, y - 6], 4); P.stroke([22, y - 10, 27, y - 2], 2.4); } });
      box(49, 393, 70, 70, -0.03, () => { P.at(0, -7, 0.9, 0, () => { P.shape(star(0, 0, 26), 'gold', { ink: 3 }); P.dot(-6, -3, 2.6, 'ink'); P.dot(7, -3, 2.6, 'ink'); P.stroke([-7, 6, 0, 11, 8, 6], 2.6); }); P.letters('GOOD GIRL', 0, 30, 14, 'ink', { neat: true }); });
      P.letters('SMILES', 48, 357, 15, 'ink', { neat: true }); P.letters('HAT', 49, 264, 15, 'ink', { neat: true });
      // the coupon
      P.at(345, 268, 1, 0.05, () => { const d = poly(-42, -62, 42, -62, 42, 62, -42, 62); P.flat(d, 'cream'); dashes(P, d, 'red', 3); P.flat(poly(-37, -57, 37, -57, 37, -34, -37, -34), 'red'); P.letters(q.d, 0, -38, 24, 'cream', { neat: true }); P.letters(q.n, 0, 18, 66, 'ink', { weight: 900, neat: true }); P.letters(q.m, 0, 36, 20, 'red', { neat: true }); P.letters(q.w, 0, 56, 18, 'ink', { neat: true }); });
      P.at(200, 494, 1, 0, () => { P.shape('-96,10 -70,-8 0,-14 72,-8 98,10 70,24 -70,24', 'teal', { ink: 3.4, shade: 4 }); });
    },
    live(P, t, v, o, St) {
      const C = P.C, k = v.open === undefined ? 1 : v.open, L = v.at || [0, 0], on = v.on || 0, sw = P.still ? 0 : (v.sw || 0), M = St.memo.doll || (St.memo.doll = { i: 0, was: 0, at: -9, side: 0 }), T = P.still ? 1 : step(t, 8);
      // Which outfit: whichever third of the page your finger's over. (On its own it gets bored and changes her anyway.)
      const want = on > 0.25 ? Math.min(2, Math.floor((L[0] + 1) * 1.5)) : P.still ? 0 : Math.floor(t / 4.5) % 3; if (want !== M.i) { M.was = M.i; M.i = want; M.at = t; } let u = P.still ? 1 : clamp01((t - M.at) / 0.42); u = Math.floor(u * 6) / 6; if (k < 1) u = 1;
      P.L = L[0]; P.T = t; const hang = sw * 0.16 + (P.still ? 0 : S(T * 1.3) * 0.02);
      P.at(204, 340, 0.98, hang, () => {
        const white = d => { P.shape(d, 'white', { ink: 3 }); };
        // she's printed on card, with the white left on round the edge
        P.at(0, 0, 1, 0, () => { under(P, [-90, 160, -86, 50, -50, 16, -68, -20, -66, -100, -30, -140, 30, -142, 66, -100, 68, -14, 56, 16, 88, 50, 92, 160], 9, 0.4); white([[-94, 162, true], [-90, 104], [-80, 46], [-56, 16], [-70, -8], [-72, -60], [-64, -112], [-30, -142], [0, -146], [38, -136], [66, -104], [68, -50], [64, -4], [56, 16], [82, 46], [92, 108], [94, 162, true]]); });
        P.clip(poly(-100, -190, 100, -190, 100, 160, -100, 160), () => { juno(P, 0, 0, 1, { t: P.still ? 1 : t, mood: 'grin', look: on > 0.2 ? [L[0] * 4, L[1] * 3] : [0.4, 0], tilt: hang * 0.5, body: BODY.flatMap(p => [p[0] * 0.86, p[1]]) });
          // (in her vest, till something lands on her)
        });
        const put = (list, i, y, f) => { if (f <= 0.02) return; P.at(0, y, [1, f], (1 - f) * 0.1, () => P.at(0, -y, 1, 0, () => list[i](P))); };
        const dress = i => { const f = k < 1 ? spring(seg(k, 0.35, 0.8)) : 1; return f; };
        if (u < 0.5 && k >= 1) put(OUTFITS, M.was, 14, 1 - u * 2); else put(OUTFITS, M.i, 14, k < 1 ? dress() : spring((u - 0.5) * 2, 4) || 0.1);
        P.at(2, -132, 1, hang * 0.6, () => { if (u < 0.5 && k >= 1) put(HATS, M.was, 0, 1 - u * 2); else put(HATS, M.i, 0, k < 1 ? spring(seg(k, 0.55, 1)) : spring((u - 0.5) * 2, 4) || 0.1); });
        P.oval(0, 170, 5, 5, 'gold', { ink: 2.2 });
      });
      // Snip snip. It's cutting the next bit out, and it does look where you are.
      const e = seg(k, 0.3, 0.9), sx = (P.still ? 0 : S(t * 0.7) * 6) + on * L[0] * 12; P.at(404 + sx + (1 - e) * 100, 184 + on * Math.min(0, L[1]) * 8, [-1, 1], -0.14, () => { P.at(-14, 0, 1, Math.PI / 2, () => hooks(P, 0, 1, 1, t)); snipper(P, 44, 2, S(T) * 0.04, P.still ? 0.6 : 0.5 + 0.5 * S(T * 5)); });
      // Your hand. All of it, now.
      const h = seg(k, 0.6, 1); if (h > 0) mine(P, 352 + (1 - h) * 120 + sw * 4, 372, Math.PI + 1.0, 1.66, 3, [470, 560, 420 + (1 - h) * 120, 470, 366 + (1 - h) * 120, 396]);
    },
  },
  'act-tunnel': {
    deep: 1,
    bg(P) { P.fill('#0f0c15'); },
    // the far end
    under(P, o) {
      const C = P.C, q = page(P, o), [x, y] = MID; P.fill(C.t('gold', 0.5)); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; P.flat([[x, y, true], [x + Math.cos(a) * 420, y + S(a) * 420, true], [x + Math.cos(a + 0.13) * 420, y + S(a + 0.13) * 420, true]], C.t('gold', 0.22)); }
      P.flat([[x - 200, y + 74, true], [x - 60, y + 66], [x + 60, y + 72], [x + 200, y + 66, true], [x + 200, y + 220, true], [x - 200, y + 220, true]], C.t('teal', 0.14)); P.stroke([x - 200, y + 74, x - 60, y + 66, x + 60, y + 72, x + 200, y + 66], 3); 
      P.at(x, y + 6, 1, -0.03, () => { card(P, poly(-46, -66, 46, -66, 47, 58, -47, 58), 'white', { t: 3, lift: 8 }); P.shape(poly(-46, -66, 46, -66, 46, -38, -46, -38), 'red', { ink: 2.8 }); P.letters(q.d, 0, -43, 27, 'cream', { neat: true }); P.letters(q.n, 0, 30, 84, 'ink', { weight: 900, neat: true }); P.letters(q.m, 0, 51, 20, 'red', { neat: true }); });
    },
    live(P, t, v, o, St) {
      const C = P.C, k = v.open === undefined ? 1 : v.open, L = v.at || [0, 0], on = v.on || 0, sw = P.still ? 0 : (v.sw || 0), T = P.still ? 1 : step(t, 8), [cx, cy] = MID, q = page(P, o), long = P.still ? 1 : ease(k), sway = P.still ? [0, 0] : [L[0] + S(t * 0.4) * 0.12, L[1] + S(t * 0.33 + 1) * 0.12];
      const cols = [C.t('gold', -0.12), C.t('red', 0.02), C.t('red', -0.26), C.t('brown', -0.36), C.t('navy', -0.3), C.t('navy', -0.62)], skins = ['#1b1a2c', '#1b1a2c', '#1d1a2a', '#191724', '#15131d', '#100e16'];
      // (i: 0 is the far end, 5 is right in front of you)
      const depth = i => { const z = (RINGS - 1 - i) / (RINGS - 1); return lerp(1.12, lerp(1.26, 0.5, Math.pow(z, 0.72)), long); }, place = i => { const z = i / (RINGS - 1); return [cx - sway[0] * lerp(-20, 26, z) * long, cy - sway[1] * lerp(-14, 18, z) * long]; };
      const P0 = place(0), g = P.g; g.save(); g.translate(P0[0], P0[1]); g.scale(lerp(1, 0.94, long), lerp(1, 0.94, long)); g.translate(-cx, -cy); P.clip([[cx - 190, cy - 220, true], [cx + 190, cy - 220, true], [cx + 190, cy + 220, true], [cx - 190, cy + 220, true]], () => St.pic(P, 'under')); g.restore();
      for (let i = 0; i < RINGS; i++) {
        const s = depth(i), [x, y] = place(i), H = HOLES[i], c = cols[i], w = P.lw; const D = H.map(([a, b]) => [x + a * s, y + b * s, true]);
        // the sheet itself: a page with a hole ripped in it
        g.save(); g.beginPath(); P.trace(P.line(D, true)); g.rect(1000, -200, -1600, 1500); g.clip('evenodd'); const R = i === RINGS - 1 ? 900 : 210 * s + 60; g.fillStyle = c; g.fillRect(x - R, y - R * 1.3, R * 2, R * 2.9); g.restore();
        P.pen(P.line(H.map(([a, b]) => [x + a * s * 1.035, y + b * s * 1.035, true]), true), 7 * s + 1, C.t(c, 0.5)); P.pen(P.line(D, true), 3);
        const W = P.still ? 0 : S(T * 1.3 + i * 1.7) * 0.07; const n = i < 2 ? 4 : 5; for (let j = 0; j < n; j++) {
          const a0 = (j + rnd(i * 5 + j) * 0.5 + i * 0.37) / n * TAU, down = S(a0) > 0.55 && i > 2; if (down) continue; let a = a0 + W; const rx = 134 * s, ry = 154 * s, X = x + Math.cos(a) * rx, Y = y + S(a) * ry, grab = i === RINGS - 1 || i === RINGS - 2 ? on : 0, len = (0.6 + rnd(i + j * 3) * 0.3 + 0.12 * (P.still ? 0 : S(T * 1.7 + j * 2 + i))) * (i < 2 ? 27 : 44) * s * (0.55 + 0.45 * long), fx = 200 + L[0] * 200, fy = 444 + L[1] * 444, in0 = Math.atan2(y - Y, x - X), to = Math.atan2(fy - Y, fx - X); let da = ((to - in0 + Math.PI * 3) % TAU) - Math.PI; da = Math.max(-0.7, Math.min(0.7, da)) * grab; const dir = in0 + da, reach = len + grab * 16;
          const ex = X + Math.cos(dir) * reach, ey = Y + S(dir) * reach; const root = i === RINGS - 1 ? 300 : 150 * (depth(i + 1) - s) + 34; P.limb([X - Math.cos(in0) * root, Y - S(in0) * root, lerp(X, ex, 0.5) + S(j) * 4, lerp(Y, ey, 0.5), ex, ey], [24 * s, 20 * s, 15 * s], skins[i], { ink: 2.6, line: C.t(c, 0.42) }); palm(P, St, i, grab > 0.4 ? 1 : 0, skins[i], C.t(c, 0.42), ex, ey, dir, (i < 2 ? 0.8 : 1.02) * s);
        }
        if (i > 1 && i < RINGS) for (const [e, f, r] of [[[-1.18, -0.62], 0, 6], [[1.16, 0.28], 3, 7], [[0.62, -1.16], 5, 5]]) if ((i + f) % 2) { const X = x + e[0] * 132 * s, Y = y + e[1] * 150 * s; if (X > 26 && X < 374 && Y > 96) peer(P, X, Y, r * s, { look: on > 0.2 ? [clamp01((200 + L[0] * 200 - X) / 200 + 0.5) * 2 - 1, clamp01((444 + L[1] * 444 - Y) / 300 + 0.5) * 2 - 1] : [0, 0.2], open: P.still ? 1 : S(T * 0.8 + i * 3 + f) > 0.94 ? 0 : 1 }); }
      }
      // The sign's hung on the front page.
      P.at(200 - sway[0] * 26, 92, 1, sw * 0.12 + (P.still ? 0 : S(t * 0.9) * 0.015), () => { P.stroke([-70, -30, -62, 12], 2.4, C.t('gold', 0.2), { flat: true }); P.stroke([70, -30, 62, 12], 2.4, C.t('gold', 0.2), { flat: true }); card(P, poly(-84, 10, 84, 8, 85, 50, -84, 52), 'gold', { t: 4, lift: 8 }); P.letters(q.w.toUpperCase(), 0, 43, 36, 'ink', { weight: 900, neat: true }); });
      // Both hands, holding it open.
      const h = seg(k, 0.4, 1); for (const s of [-1, 1]) mine(P, 200 + s * (150 + (1 - h) * 100) - sway[0] * 26, 430, -Math.PI / 2 - s * 0.5, 1.75, 3, [200 + s * 260, 660, 200 + s * (196 + (1 - h) * 100), 560, 200 + s * (158 + (1 - h) * 100) - sway[0] * 26, 452]);
    },
  },
};
