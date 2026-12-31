// The pages between acts. Every one's a different sort of paper contraption, and
// every one opens up as you swipe onto it (v.open), and plays with your finger
// (v.at: where it is, -1 to 1; v.on: whether it's there; v.sw: how it's swinging).
// This file: the phone on your quilt, which unfolds like a map, and the pop-up book.
import { rnd, poly, lerp, clamp01, seg, ease } from '../ink.js';
import { soup, hand, seagull } from '../cast.js';
import { steam } from '../props.js';
import { card, tape, crease, popup, spring, under, pencil, nudge } from '../paper.js';
const S = Math.sin;

function quilt(P, dk) {
  const C = P.C, col = ['red', 'gold', 'teal', 'pink', 'red', 'navy']; P.fill(C.t('red', dk));
  for (let r = -1; r < 11; r++) for (let c = -1; c < 6; c++) {
    const X = (i, j) => [i * 86 - 28 + S(j * 1.3 + i) * 5, j * 92 - 46 + S(i * 1.7 + j * 0.8) * 6, true], k = [0, 1, 2, 4, 3, 5][(c + r * 2 + 60) % 6], f = col[k], p = [X(c, r), X(c + 1, r), X(c + 1, r + 1), X(c, r + 1)];
    P.shape(p, C.t(f, k === 5 ? 0.12 + dk * 0.4 : dk), { ink: 2.6, shade: [0, -5] });
    const m = (a, b, u) => [lerp(p[a][0], p[b][0], u), lerp(p[a][1], p[b][1], u)], cx = (p[0][0] + p[2][0]) / 2, cy = (p[0][1] + p[2][1]) / 2;
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) for (let i = 0; i < 5; i++) { const q = m(a, b, 0.13 + i * 0.17), w = m(a, b, 0.21 + i * 0.17), h = u => [lerp(u[0], cx, 0.17), lerp(u[1], cy, 0.17)]; P.stroke([...h(q), ...h(w)], 2, C.t('cream', dk * 1.2), { flat: true }); }
    const y = cy, x = cx; if (k === 0) for (const [dx, dy] of [[-14, -12], [14, -12], [0, 4], [-14, 18], [14, 18]]) P.dot(x + dx, y + dy, 3.4, C.t('cream', dk)); if (k === 2) for (const d of [-18, 0, 18]) P.stroke([x - 22, y + d, x + 22, y + d - 3], 4, C.t('teal', dk + 0.28)); if (k === 3) P.shape([x - 13, y + 2, x - 14, y - 12, x, y - 8, x + 14, y - 13, x + 13, y + 2, x, y + 15], C.t('red', dk + 0.1), { ink: 0 });
  }
  for (const d of ['-20,150 80,190 190,150 120,214 20,220', '230,560 330,610 430,570 420,630 320,650', '-20,530 60,560 150,528 90,590 -20,600']) P.dark(d, 0.12);
}
const cup = (P, x, y, full, dk) => P.at(x, y, 1, 0, () => { const C = P.C; P.dark('-40,10 0,-30 60,-10 62,40 10,62 -36,46', 0.35); P.limb('34,14 62,26 48,48 26,38', [10, 10], C.t('red', dk), { shade: 3 }); P.oval(0, 0, 44, 43, C.t('red', dk), { shade: 6, ink: 4 }); P.oval(0, 0, 35, 34, C.t('red', dk - 0.3), { ink: 2.6 }); if (full) { P.oval(0, 1, 32, 31, C.t('brown', 0.12 + dk), { ink: 0 }); P.oval(-9, -9, 10, 6, C.t('brown', 0.45), { ink: 0 }); } else P.oval(4, 6, 16, 12, C.t('brown', dk), { ink: 0 }); });
const biscuit = (P, x, y, a, bite, dk) => P.at(x, y, 1, a, () => { const C = P.C; P.dark('-24,-14 26,-22 34,20 -8,32', 0.3); P.shape(bite ? '-24,2 -18,-19 4,-24 12,-14 24,-10 22,12 4,24 -16,20' : '-24,2 -18,-19 4,-24 22,-14 25,6 12,22 -6,25 -20,17', C.t('gold', dk - 0.06), { shade: 5 }); for (const [i, j] of [[-10, -8], [4, -12], [-4, 6], [8, 4], [-14, 8]]) P.dot(i, j, 3.2, C.t('brown', dk)); });
export const page = (P, o) => { const C = P.C, [d, n, m] = (o.date || ['TUE 5 JAN'])[0].split(' '); return { d, n, m, w: (o.date || [0, 'in 7 days'])[1] }; };
export function handset(P, x, y, s, a, o, dk) {
  P.at(x, y, s, a, () => {
    const C = P.C, q = page(P, o); P.dark(poly(-78, -150, 116, -160, 122, 186, -74, 192), 0.42); P.shape('-100,-168 -90,-182 90,-182 100,-168 100,168 90,182 -90,182 -100,168', 'ink', { shade: 0, ink: 5 }); P.shape('-90,-160! 90,-160! 90,160! -90,160!', C.t('gold', 0.62 + dk * 0.3), { ink: 2 });
    // A tear-off calendar, except it tears backwards.
    P.dark(poly(-62, -104, 78, -108, 80, 92, -60, 96), 0.22); for (const k of [2, 1]) P.shape(poly(-70 + k * 2, -110 + k * 4, 70 + k * 2, -112 + k * 4, 70 + k * 2, 84 + k * 4, -70 + k * 2, 86 + k * 4), C.t('cream', -0.08 * k), { ink: 2.4 }); P.shape(poly(-70, -110, 70, -112, 71, 83, -70, 85), 'white', { ink: 3.4 }); P.shape(poly(-70, -110, 70, -112, 70, -68, -70, -66), 'red', { ink: 3 }); P.letters(q.d, 0, -78, 34, 'cream', { neat: true }); P.letters(q.n, 0, 48, 132, 'ink', { weight: 900, neat: true }); P.letters(q.m, 0, 76, 27, C.t('red', -0.05), { neat: true });
    for (const i of [-1, 1]) P.limb([i * 34, -126, i * 34, -98], [7, 7], 'stone', { ink: 2.4 }); P.letters(q.w, 0, 128, 31, 'ink', { neat: true }); P.letters('more.', 0, -134, 22, C.t('red', -0.05), { neat: true });
    P.light(poly(-90, -160, -20, -160, -74, 160, -90, 160), 0.22, 'white');
  });
}

// Your hand, and how much of it's still yours. (n: 1 all of it, 2 half, 3 none.) Fingers point up at (0, 0).
export function mine(P, x, y, a, s, n, arm, kind = 'open') {
  const C = P.C, D = C.t('navy', -0.55), ln = { ink: 3, line: C.t('navy', 0.25) }, sk = C.t('skinP', 0), draw = c => hand(P, x, y, a, c, kind, s, { extra: true, spread: 0.9 });
  if (arm) P.limb(arm, [70, 56, 40], n > 2 ? D : C.t('navy', 0.1), n > 2 ? ln : { shade: 9, ink: 4 }); if (n < 3) draw(sk); else draw(D);
  if (n === 2) { const c = Math.cos(a), q = S(a), at = (u, w) => [x + c * u * s - q * w * s, y + q * u * s + c * w * s, true]; P.clip([at(60, -40), at(60, 40), at(8, 40), at(14, 22), at(4, 10), at(13, -2), at(3, -12), at(11, -24), at(4, -40)], () => draw(D)); }
}

// ── "The phone": a quilt you unfold like a map ───────────
const flaps = (P, St, k) => { // the sheet's in quarters. The right half opens, then the bottom half.
  const C = P.C, g = P.g, a = clamp01(k / 0.55), b = clamp01((k - 0.45) / 0.55), sx = -Math.cos(a * Math.PI), sy = -Math.cos(b * Math.PI), my = 452, back = d => { P.shape(d, C.t('teal', 0.1), { ink: 4 }); P.clip(d, () => { for (let j = 0; j < 24; j++) for (let i = 0; i < 11; i++) { const X = i * 40 + (j % 2) * 20, Y = j * 40 - 14; P.shape([X, Y + 6, X - 8, Y - 2, X - 4, Y - 7, X, Y - 4, X + 4, Y - 7, X + 8, Y - 2], C.t('teal', 0.42), { ink: 0 }); } }); };
  if (k >= 1) { St.pic(P, 'under'); crease(P, 200, -40, 202, 940, 0.4); crease(P, -20, my, 420, my + 2, 0.4); return; }
  const half = (d, sc, about, pic) => { if (Math.abs(sc) < 0.03) return; g.save(); if (about[0]) { g.translate(200, 0); g.scale(sc, 1); g.translate(-200, 0); } else { g.translate(0, my); g.scale(1, sc); g.translate(0, -my); } if (sc > 0) { P.clip(d, () => St.pic(P, 'under')); P.pen(P.line(d, true), 3); } else back(d); P.flat(d, '#17111c', 0.3 * (1 - Math.abs(sc))); g.restore(); };
  P.clip(poly(-20, -60, 201, -60, 201, my, -20, my), () => St.pic(P, 'under')); half(poly(200, -60, 440, -60, 440, my, 200, my), sx, [1]); if (a >= 1) half(poly(-20, my, 440, my, 440, 980, -20, 980), sy, [0]); else P.shape(poly(-20, my - 3, 201, my - 3, 201, my + 5, -20, my + 5), C.t('cream', -0.1), { ink: 2.6 });
};
const plop = (P, k, a, x, y, fn) => { const u = seg(k, a, a + 0.16); if (u <= 0) return; const s = P.still || u >= 1 ? 1 : 1.35 - 0.35 * u; P.at(x, y, s, (1 - u) * 0.12, fn); };

// ── "Whose phone is this?": a pop-up book ────────────────
const HINGE = 336;
const waves = (P, y, x, h, c, k, seed) => popup(P, 200 + x, y, k, () => { const d = [[-230, 8, true]]; for (let i = 0; i <= 11; i++) { const X = -230 + i * 42; d.push([X, -h + 7 + S(i * 2 + seed) * 3, true], [X + 14, -h - 9 + S(i + seed) * 3], [X + 30, -h - 2]); } d.push([240, 8, true]); under(P, d, 5, 0.26); P.shape(d, c, { ink: 3.2, lit: 3 }); for (let i = 0; i < 8; i++) P.stroke([-190 + i * 52 + seed * 7, -h + 15 + (i % 3) * 7, -166 + i * 52 + seed * 7, -h + 13 + (i % 3) * 7], 2.4, P.C.t(c, 0.4), { flat: true }); }, { tab: false });
function town(P, k) { popup(P, 318, HINGE, k, () => { const C = P.C, b = (x, w, h, c, roof) => { const d = roof ? [[x, -h, true], [x + w / 2, -h - 22, true], [x + w, -h, true], [x + w, 2, true], [x, 2, true]] : poly(x, -h, x + w, -h - 2, x + w, 2, x, 2); card(P, d, c, { t: 2.5, lift: 4, ink: 2.8 }); for (let r = 0; r < Math.floor(h / 26); r++) for (let i = 0; i < Math.floor(w / 18); i++) P.flat(poly(x + 7 + i * 17, -h + 9 + r * 24, x + 16 + i * 17, -h + 9 + r * 24, x + 16 + i * 17, -h + 21 + r * 24, x + 7 + i * 17, -h + 21 + r * 24), rnd(i + r * 5 + x) > 0.4 ? C.t(c, -0.4) : 'cream'); }; b(-26, 44, 84, C.t('teal', 0.3)); b(14, 40, 122, 'pink', 1); b(50, 44, 76, C.t('gold', 0.1)); b(-56, 34, 60, C.t('red', 0.12), 1); }, { w: 70 }); }
function pier(P, k, t) { popup(P, 78, 420, k, () => { const C = P.C, w = C.t('wood', 0); for (const x of [-64, -18, 30, 74]) P.limb([x, -58, x + 1, 2], [12, 12], C.t('wood', -0.22), { cut: true, ink: 3 }); card(P, poly(-112, -74, 100, -72, 100, -54, -112, -54), w, { t: 5, lift: 6 }); for (let x = -96; x < 96; x += 22) P.stroke([x, -72, x + 1, -56], 2, C.t('wood', -0.4), { flat: true });
  P.limb([80, -74, 80, -148], [7, 6], 'ink', { ink: 2 }); P.shape([[68, -146, true], [92, -146, true], [87, -166, true], [73, -166, true]], 'gold', { ink: 3 }); P.shape('64,-166! 80,-180! 96,-166!', 'red', { ink: 3 }); 
  for (const y of [-92, -106]) P.limb([-66, y, -2, y + 1], [8, 8], 'red', { ink: 2.6 }); P.limb([-58, -88, -58, -74], [6, 6], 'ink', { ink: 0 }); P.limb([-10, -88, -10, -74], [6, 6], 'ink', { ink: 0 }); }, { w: 90 }); }

export default {
  // n: 1 cosy
  'act-map': {
    deep: 1,
    bg(P) { const C = P.C; P.fill(C.t('wood', -0.36)); for (let y = -20, r = 0; y < 920; y += 74, r++) { P.stroke([-20, y, 420, y + 3], 4, C.t('wood', -0.62), { flat: true }); const x = rnd(r) * 360; P.stroke([x, y, x + 2, y + 74], 3.4, C.t('wood', -0.62), { flat: true }); P.stroke([x - 60, y + 30, x - 20, y + 24, x + 20, y + 34], 2, C.t('wood', -0.5)); } },
    under(P) { quilt(P, 0.02); P.light('-40,-20! 260,-20! 470,470 120,560 -40,330!', 0.16, P.C.t('gold', 0.6)); },
    live(P, t, v, o, St) {
      const k = v.open === undefined ? 1 : v.open, L = v.at || [0, 0], C = P.C, b = 0.5 + 0.5 * S(t * 1.3), on = v.on || 0; flaps(P, St, clamp01(k / 0.72)); if (k > 0.72) P.light('200,20 330,120 350,330 300,500 200,560 90,510 40,320 80,110', 0.05 + 0.05 * b, C.t('gold', 0.6));
      plop(P, k, 0.72, 60, 92, () => { cup(P, 0, 0, true, 0); steam(P, 0, -14, t, { n: 2, h: 64, gap: 18, w: 7 }); }); plop(P, k, 0.78, 330, 84, () => biscuit(P, 0, 0, 0.2, false, 0));
      plop(P, k, 0.8, 206, 318, () => handset(P, 0, 0, 1.02, -0.07 + (v.sw || 0) * 0.05, o, 0));
      // Paper cat. Wants whatever your finger is.
      if (k > 0.9) P.at(62, 512, 0.62, 0.06, () => { soup(P, 0, 0, 1, { t, pose: 'loaf', lid: on > 0.4 ? 0 : 1, eyes: on > 0.4 ? 1 : undefined, look: [L[0] * 3 + 2, L[1] * 2] }); if (on > 0.3) { const q = P.still ? 0 : Math.max(0, S(t * 9)) * 8, a = Math.atan2((L[1] * 400 + 444 - 500), (L[0] * 200 + 200 - 90)); P.limb([52, -34, 52 + Math.cos(a) * 34, -34 + S(a) * 30, 52 + Math.cos(a) * (62 + q), -34 + S(a) * (56 + q)], [22, 19, 23], 'cream', { ink: 3.6, shade: 3 }); } });
      const h = Math.pow(Math.max(0, S(t * 3.4)), 2) * 8; if (k > 0.92) P.at(208, 506 - h, 0.62, -0.07, () => P.shape(poly(0, -26, 26, 4, 11, 4, 11, 24, -11, 24, -11, 4, -26, 4), 'red', { ink: 5, shade: 4 }));
      const u = seg(k, 0.84, 1), tap = Math.pow(Math.max(0, S(t * 3.4)), 6) * 5; if (u > 0) mine(P, 306 - tap + (1 - u) * 160, 402 + (1 - u) * 60, Math.PI + 0.32, 1.9, 1, [450 + (1 - u) * 160, 520, 400 + (1 - u) * 160, 462, 340 + (1 - u) * 160, 418 + (1 - u) * 60]);
    },
  },
  'act-book': {
    bg(P) {
      const C = P.C; P.fill(C.t('navy', -0.12)); for (let i = 0; i < 90; i++) { const x = (i % 9) * 52 - 8 + (Math.floor(i / 9) % 2) * 26, y = Math.floor(i / 9) * 92 - 10; P.stroke([x, y - 6, x, y + 6], 3, C.t('navy', 0.14), { flat: true }); P.stroke([x - 6, y, x + 6, y], 3, C.t('navy', 0.14), { flat: true }); }
      // the covers, a wodge of pages, then the two on top
      card(P, [[6, 80, true], [200, 84], [394, 80, true], [398, 336], [404, 940, true], [-4, 940, true], [2, 336]], 'red', { t: 6, lift: 12, ink: 4 }); for (const i of [3, 2, 1]) P.shape([[14 - i, 92 - i * 2.4, true], [386 + i, 92 - i * 2.4, true], [390 + i, 336], [394 + i, 940, true], [6 - i, 940, true], [10 - i, 336]], C.t('cream', -0.05 * i), { ink: 1.8 });
      const sky = [[14, 92, true], [200, 95], [386, 92, true], [389, 215], [391, HINGE, true], [9, HINGE, true], [11, 215]]; P.shape(sky, C.t('pink', 0.42), { ink: 3 });
      P.clip(sky, () => { P.flat('-20,250 90,222 210,240 330,214 430,236 430,380! -20,380!', C.t('pink', 0.16)); P.flat('-20,300 110,284 250,296 430,276 430,380! -20,380!', C.t('gold', 0.42)); for (let i = 0; i < 13; i++) { const a = Math.PI + i / 12 * Math.PI, q = 0.1; P.flat([[104, 300, true], [104 + Math.cos(a) * 330, 300 + S(a) * 330, true], [104 + Math.cos(a + q) * 330, 300 + S(a + q) * 330, true]], 'cream', 0.42); }
        P.oval(107, 303, 46, 46, C.t('red', 0.1), { ink: 0 }); P.oval(104, 300, 46, 46, 'gold', { ink: 3 }); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) P.dot(290 + i * 11 + (j % 2) * 5, 118 + j * 10, 3.6 - j * 0.42, C.t('red', 0.3)); });
      const low = [[9, HINGE, true], [391, HINGE, true], [394, 620], [396, 940, true], [4, 940, true], [6, 620]]; P.shape(low, 'cream', { ink: 3 }); P.clip(low, () => { P.flat([[0, HINGE, true], [400, HINGE, true], [400, 486, true], [320, 498], [210, 484], [110, 500], [0, 488, true]], 'teal'); P.stroke([0, 490, 110, 502, 210, 486, 320, 500, 400, 488], 3); for (let i = 0; i < 16; i++) { const x = rnd(i) * 360, y = 352 + rnd(i * 3) * 120; P.stroke([x, y, x + 20 + rnd(i * 5) * 20, y - 1], 2.6, C.t('teal', 0.34), { flat: true }); } P.flat(poly(0, HINGE, 400, HINGE, 400, HINGE + 16, 0, HINGE + 16), '#17111c', 0.2); });
      P.flat(poly(9, HINGE - 14, 391, HINGE - 14, 391, HINGE, 9, HINGE), '#17111c', 0.12); P.stroke([8, HINGE, 392, HINGE], 3.6); P.text('7', 370, 872, 15, C.t('brown', 0.2));
    },
    live(P, t, v, o) {
      const C = P.C, k = v.open === undefined ? 1 : v.open, L = v.at || [0, 0], x = L[0], on = v.on || 0, up = (a, n) => P.still ? (k > 0 ? 1 : 0) : spring(seg(k, a, a + 0.42), n || 7) * (1 - 0.05 * L[1]), sw = P.still ? 0 : (v.sw || 0), rock = P.still ? 0 : S(t * 1.1);
      // a cloud on a thread, a boat on a slider
      P.at(300 + x * 5, 168, 1, 0, () => { P.stroke([0, -80, 0, -18], 1.8, C.t('brown', 0.1), { flat: true }); P.at(0, 0, 1, sw * 0.3 + rock * 0.03, () => { const d = '-46,14 -54,2 -40,-8 -30,-6 -22,-20 -2,-24 14,-14 26,-18 38,-8 50,0 44,14'; P.at(3, 5, 1, 0, () => P.flat(d, '#17111c', 0.18)); P.shape(d, 'white', { ink: 3, shade: 4 }); }); });
      town(P, up(0)); P.at(x * 4, 0, 1, 0, () => waves(P, 356, rock * 5, 16, C.t('teal', 0.24), up(0.08), 1));
      popup(P, 334 - x * 46, 374, up(0.16), () => P.at(0, 0, 1, S(t * 1.6) * 0.05 * (P.still ? 0 : 1) - sw * 0.2, () => { P.limb([0, -14, 0, -58], [4, 4], 'ink', { ink: 0 }); P.shape([[3, -58, true], [32, -22, true], [3, -20, true]], 'white', { ink: 2.8, shade: 3 }); P.shape([[-3, -50, true], [-22, -22, true], [-3, -20, true]], 'red', { ink: 2.8 }); P.shape([[-32, -16, true], [36, -16, true], [24, 4, true], [-22, 4, true]], C.t('wood', 0.1), { ink: 3, shade: 3 }); }), { tab: false });
      P.at(x * 8, 0, 1, 0, () => waves(P, 384, -rock * 8, 18, C.t('teal', 0.08), up(0.14), 4)); pier(P, up(0.2), t); P.at(x * 12, 0, 1, 0, () => waves(P, 428, rock * 9, 16, 'teal', up(0.24), 2));
      // It stands right up off the page. Whose is it?
      P.at(196 + x * 14, 462, 1, 0, () => popup(P, 0, 0, up(0.36), () => { P.at(0, 0, 1, sw * 0.05 + (on ? 0 : rock * 0.01), () => { handset(P, 0, -132, 0.7, 0, o, 0); P.at(66, -206, 1, Math.min(0.24, -0.02 + rock * 0.07 + sw * 0.5), () => { P.stroke([0, 0, 14, 26, 24, 44], 3, C.t('brown', 0.1)); P.at(26, 44, 1, Math.min(0.3, 0.1 + sw * 0.25), () => { card(P, [[-22, 12, true], [-10, 0, true], [52, 0, true], [53, 96, true], [-21, 97, true]], C.t('gold', 0.36), { t: 2.5, lift: 8 }); P.oval(0, 11, 5, 5, 'red', { ink: 2.4 }); P.letters('BELONGS TO:', 16, 33, 14, 'ink', { neat: true }); P.letters('?', 16, 86, 60, 'red', { weight: 900, neat: true }); }); }); }); }, { w: 60 }));
      P.at(x * 20, 0, 1, 0, () => waves(P, 486, -rock * 10, 18, C.t('teal', -0.16), up(0.42), 7));
      popup(P, 58 + x * 18, 482, up(0.5), () => { P.limb([0, 4, 0, -52], [20, 18], C.t('wood', -0.1), { cut: true, ink: 3 }); seagull(P, 2, -44, 0.62, P.still ? 1 : t, { look: on > 0.2 ? (x < -0.6 ? -1 : 1) : undefined, cross: on > 0.5 }); }, { w: 24 });
      // a paper tab at the side, and you've got hold of it
      const u = seg(k, 0.7, 1), px = 372 + x * 12 + (1 - u) * 60; if (u > 0) { card(P, poly(px - 52, 462, px + 60, 462, px + 60, 490, px - 52, 490), 'white', { t: 2, lift: 4 }); P.shape(poly(px - 46, 476, px - 30, 465, px - 30, 487), 'red', { ink: 2 }); mine(P, px + 6, 482, Math.PI + 0.1, 1.5, 1, [px + 130, 550, px + 80, 516, px + 30, 490], 'hold'); }
    },
  },
};
