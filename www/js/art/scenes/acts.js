// The page between acts: your phone on your quilt, seen from above. The same
// spot, four times, while the date on the screen creeps towards today.
import { rnd, poly, lerp, clamp01 } from '../ink.js';
import { soup, shadow, hand } from '../cast.js';
import { steam } from '../props.js';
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
const page = (P, o) => { const C = P.C, [d, n, m] = (o.date || ['TUE 5 JAN'])[0].split(' '); return { d, n, m, w: (o.date || [0, 'in 7 days'])[1] }; };
function handset(P, x, y, s, a, o, dk) {
  P.at(x, y, s, a, () => {
    const C = P.C, q = page(P, o); P.dark(poly(-78, -150, 116, -160, 122, 186, -74, 192), 0.42); P.shape('-100,-168 -90,-182 90,-182 100,-168 100,168 90,182 -90,182 -100,168', 'ink', { shade: 0, ink: 5 }); P.shape('-90,-160! 90,-160! 90,160! -90,160!', C.t('gold', 0.62 + dk * 0.3), { ink: 2 });
    // A tear-off calendar, except it tears backwards.
    P.dark(poly(-62, -104, 78, -108, 80, 92, -60, 96), 0.22); for (const k of [2, 1]) P.shape(poly(-70 + k * 2, -110 + k * 4, 70 + k * 2, -112 + k * 4, 70 + k * 2, 84 + k * 4, -70 + k * 2, 86 + k * 4), C.t('cream', -0.08 * k), { ink: 2.4 }); P.shape(poly(-70, -110, 70, -112, 71, 83, -70, 85), 'white', { ink: 3.4 }); P.shape(poly(-70, -110, 70, -112, 70, -68, -70, -66), 'red', { ink: 3 }); P.letters(q.d, 0, -78, 34, 'cream', { neat: true }); P.letters(q.n, 0, 48, 132, 'ink', { weight: 900, neat: true }); P.letters(q.m, 0, 76, 27, C.t('red', -0.05), { neat: true });
    for (const i of [-1, 1]) P.limb([i * 34, -126, i * 34, -98], [7, 7], 'stone', { ink: 2.4 }); P.letters(q.w, 0, 128, 31, 'ink', { neat: true }); P.letters('more.', 0, -134, 22, C.t('red', -0.05), { neat: true });
    P.light(poly(-90, -160, -20, -160, -74, 160, -90, 160), 0.22, 'white');
  });
}

// Your hand, and how much of it's still yours.
function holding(P, n, t, dk) {
  const C = P.C, tap = Math.pow(Math.max(0, S(t * 3.4)), 6) * 5, X = 306 - tap, Y = 402, D = C.t('navy', -0.55), ln = { ink: 3, line: C.t('navy', 0.25) }, sk = C.t('skinP', 0), draw = c => { hand(P, X, Y, Math.PI + 0.32, c, 'open', 1.9, { extra: true, spread: 0.9 }); };
  P.dark([300, 420, 440, 420, 440, 500, 330, 470], 0.3); P.limb([450, 520, 400, 462, 340, 418], [78, 64, 48], n > 2 ? D : C.t('navy', 0.1), n > 2 ? ln : { shade: 9, ink: 4 });
  if (n < 3) draw(sk); else draw(D); if (n === 2) { const e = X - 16; P.clip([200, 300, true, e + 6, 300, true, e, 350, false, e + 14, 372, false, e - 2, 396, false, e + 12, 420, false, e - 4, 446, false, e + 6, 500, true, 200, 500, true].reduce((r, q, i, a) => (i % 3 === 0 && r.push([a[i], a[i + 1], a[i + 2]]), r), []), () => draw(D)); }
}
// The days you didn't notice. (They blow over the top of the phone and down the side, never across the date.)
function pages(P, t, gone) { const C = P.C; (gone || []).forEach((g, i) => { const [d, n, m] = g.split(' '), u = (t / 8 + 0.12 + i * 0.5) % 1, w = clamp01((u - 0.68) / 0.32), x = -50 + clamp01(u / 0.68) * 400 + w * 110, y = 92 + S(t * 1.9 + i * 2) * 9 + w * w * 320; P.at(x, y, 0.94, S(t * 1.4 + i) * 0.5 + 0.2, () => { P.dark(poly(-28, -34, 40, -36, 42, 48, -26, 50), 0.3); P.shape(poly(-36, -44, 36, -46, 38, 40, -34, 42), 'cream', { ink: 3.4, shade: 4 }); P.shape(poly(-36, -44, 36, -46, 36, -24, -36, -22), C.t('teal', -0.05), { ink: 2.6 }); P.letters(d, 0, -28, 17, 'cream', { neat: true }); P.letters(n, 0, 16, 44, 'ink', { weight: 900, neat: true }); P.letters(m, 0, 35, 16, C.t('red', -0.05), { neat: true }); P.stroke([-26, 26, 28, -14], 5, 'red', { flat: true }); }); }); }

export default {
  // n: 1 cosy, 2 everything twice, 3 somebody's standing over you, 4 hands off
  'act-quilt': {
    bg(P, o) {
      const C = P.C, n = o.n, dk = [0, 0.02, -0.06, -0.24, -0.3][n]; quilt(P, dk);
      if (n < 3) { P.light('-40,-20! 260,-20! 470,470 120,560 -40,330!', 0.16, C.t('gold', 0.6)); }
      cup(P, 60, 92, n < 3, dk); biscuit(P, 330, 84, 0.2, n > 1, dk); if (n === 2) { cup(P, 78, 218, true, dk); biscuit(P, 350, 150, 0.2, true, dk); } if (n === 3) biscuit(P, 60, 380, 1.4, true, dk);
      if (n > 2) for (let i = 0; i < 14; i++) P.dot(290 + rnd(i) * 90, 60 + rnd(i * 3) * 90, 1.6 + rnd(i * 5) * 1.6, C.t('gold', -0.2));
      if (n === 2) handset(P, 268, 366, 0.86, 0.13, o, dk); if (n !== 3) handset(P, n === 2 ? 168 : 206, n === 2 ? 330 : 318, n === 2 ? 0.86 : 1.02, -0.07, o, dk);
    },
    live(P, t, v, o) {
      const C = P.C, n = o.n, b = 0.5 + 0.5 * S(t * 1.3); P.light('200,20 330,120 350,330 300,500 200,560 90,510 40,320 80,110', 0.05 + 0.05 * b, C.t('gold', 0.6));
      if (n < 3) { steam(P, 60, 78, t, { n: 2, h: 64, gap: 18, w: 7 }); if (n === 2) steam(P, 78, 204, t, { n: 2, h: 64, gap: 18, w: 7 }); }
      if (n === 1) P.at(62, 512, 0.62, 0.06, () => soup(P, 0, 0, 1, { t, pose: 'loaf', lid: 1 }));
      // A little arrow, hopping on the spot. Go on. Go on.
      const h = Math.pow(Math.max(0, S(t * 3.4)), 2) * 8; if (n < 4) P.at(n === 2 ? 170 : 208, (n === 2 ? 494 : 506) - h, 0.62, -0.07, () => P.shape(poly(0, -26, 26, 4, 11, 4, 11, 24, -11, 24, -11, 4, -26, 4), 'red', { ink: 5, shade: 4 }));
      if (n === 3) { P.g.save(); P.g.globalAlpha *= 0.62; shadow(P, 196 + S(t * 0.5) * 5, 1096, 3.1, { t, wake: 0.5 + 0.2 * b, solid: 0.75, color: C.t('navy', -0.6) }); P.g.restore(); handset(P, 206, 318, 1.02, -0.07, o, -0.05); }  // (it falls across the quilt, not across the date)
      if (n < 4) holding(P, n, t); pages(P, t, o.gone);
      if (n === 4) { P.wash('navy', 0.1 + 0.05 * b); for (const s of [-1, 1]) { const d = 6 + 5 * S(t * 1.1 + s); P.limb([200 + s * 240, 640, 200 + s * 190, 520, 200 + s * (150 + d), 396], [66, 52, 40], C.t('navy', -0.5), { ink: 3, line: C.t('navy', 0.25) }); P.at(200 + s * (148 + d), 372, [1.9 * s, 1.9], 0, () => hand(P, 0, 0, -1.75, C.t('navy', -0.5), 'open', 1, { extra: true, line: C.t('navy', 0.25) })); } }
    },
    fg() {},
  },
};
