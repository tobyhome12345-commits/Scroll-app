// Pell's bakery: window on the left, shelves on the right, him in the middle.
import { lerp, rnd, seg, ease, out, back, poly, W, H, TAU } from '../ink.js';
import { pell, hand, soup, shadow, pigeon } from '../cast.js';
import { loaf, steam, lamp, windowBox, roofs, sign } from '../props.js';
import { hid, blip, faded } from '../odd.js';
import { shift } from '../paper.js';
import { held } from '../rips.js';
const S = Math.sin;

function room(P, o) {
  const C = P.C, wall = C.t('gold', 0.42); P.fill(wall);
  P.brush(null, C.t('gold', 0.62), { n: 16, a: -0.5, len: 170, w: 26, alpha: 0.4, seed: 2, box: [0, 0, 400, 420] });
  P.flat('-10,430! 410,424! 410,900! -10,900!', C.t('sage', 0.5)); for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) if (rnd(r * 9 + c) > 0.72) P.flat(`${c * 48 - 10 + (r % 2) * 24},${430 + r * 34}! ${c * 48 + 37 + (r % 2) * 24},${430 + r * 34}! ${c * 48 + 37 + (r % 2) * 24},${463 + r * 34}! ${c * 48 - 10 + (r % 2) * 24},${463 + r * 34}!`, 'teal', 0.2);
  for (let r = 1; r < 6; r++) P.stroke([-10, 430 + r * 34, 200, 429 + r * 34, 410, 430 + r * 34], 1.6, C.t('teal', -0.1), { flat: true }); for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) P.stroke([c * 48 - 10 + (r % 2) * 24, 430 + r * 34, c * 48 - 10 + (r % 2) * 24, 464 + r * 34], 1.4, C.t('teal', -0.1), { flat: true });
  P.shape('-10,420! 410,414! 410,430! -10,436!', 'red', { shade: [0, 6], ink: 3 });
  // Street outside, just waking up.
  windowBox(P, 28, 128, 142, 188, { h: 1, v: 1, up: 22, frame: 'cream' }, () => { const night = o.time === 'night'; P.flat('0,100! 200,100! 200,340! 0,340!', night ? 'night' : C.t('pink', 0.32)); if (!night) { P.oval(126, 262, 34, 34, C.t('gold', 0.3), { ink: 0 }); P.flat('20,204 90,196 180,208 180,216 90,210 20,214', 'cream', 0.7); P.flat('60,168 120,160 176,170 120,172', 'cream', 0.6); } roofs(P, 318, { color: night ? 'ink' : C.t('teal', 0.25), seed: 4, s: 0.72, x0: 14, x1: 190, win: 'gold', lit: night ? 0.5 : 0.12 }); roofs(P, 346, { color: night ? C.t('navy', -0.2) : 'navy', seed: 9, s: 0.8, x0: 10, x1: 190, win: 'gold', lit: 0.3 }); });
  // Shelves and what's on them.
  const shelf = (y, x0 = 212) => { if (x0 > 212) { P.dark(`${x0 + 4},${y + 12}! 410,${y + 10}! 410,${y + 34}! ${x0 + 14},${y + 36}!`, 0.24); P.shape(`${x0},${y}! 412,${y - 2}! 412,${y + 11}! ${x0},${y + 13}!`, 'wood', { shade: [0, 5], ink: 3.4 }); P.shape(`370,${y + 12}! 380,${y + 12}! 378,${y + 27}!`, 'wood', { ink: 2.6 }); return; } P.dark(`214,${y + 12}! 410,${y + 10}! 410,${y + 34}! 226,${y + 36}!`, 0.24); P.shape(`212,${y}! 412,${y - 2}! 412,${y + 11}! 212,${y + 13}!`, 'wood', { shade: [0, 5], ink: 3.4 }); P.shape(`236,${y + 13}! 246,${y + 13}! 244,${y + 28}!`, 'wood', { ink: 2.6 }); P.shape(`370,${y + 12}! 380,${y + 12}! 378,${y + 27}!`, 'wood', { ink: 2.6 }); };
  shelf(206); shelf(292, o.odd === 'float' ? 344 : 212); shelf(378); loaf(P, 256, 205, 0.94); loaf(P, 326, 204, 0.86, 'tin'); loaf(P, 386, 203, 0.94); if (o.odd === 'float') loaf(P, 297, 290, 0.94); else loaf(P, 300, 290, 1, 'long'); loaf(P, 392, 290, 0.9, 'tin'); for (const k of [238, 278, 318, 258, 298]) loaf(P, k, k === 258 || k === 298 ? 358 : 377, 0.92, 'bun'); loaf(P, 372, 377, 0.95);
  if (!o.plain) sign(P, 308, 94, 164, 62, o.sign || 'TODAY: BREAD\nTOMORROW: BREAD', /WELCOME/.test(o.sign) ? 19.5 : 23, { bg: C.t('teal', -0.55), tilt: -0.01 }); if (!o.plain) P.stroke('240,94 262,76 308,66 350,76 376,94', 2);
}
function bench(P, o = {}) { const C = P.C; P.dark('-10,640! 410,632! 410,664! -10,672!', 0.18); P.shape('-14,662! 414,654! 414,694! -14,702!', 'wood', { shade: [0, 10], ink: 4, lit: 0 }); P.shape('-14,700! 414,692! 414,1000! -14,1000!', C.t('brown', -0.1), { ink: 4 }); for (const x of [52, 148, 246, 340]) P.stroke([x, 700, x + 2, 1000], 2.4); P.brush('-14,700! 414,692! 414,1000! -14,1000!', C.t('brown', 0.18), { n: 22, a: 1.57, len: 150, w: 5, alpha: 0.4, box: [0, 700, 400, 270], bend: 4 }); }
export default {
  bakery: {
    bg(P, o) {
      room(P, o); const C = P.C;
      if (o.time !== 'night') { P.light('40,128! 170,128! 420,560! 420,760! 200,760!', 0.3, C.t('gold', 0.75)); P.dark('-10,436! 30,436! 150,760! -10,760!', 0.2); } else P.wash('navy', 0.55);
      P.flat('60,700 100,560 200,520 300,560 350,700', P.deep('navy'), 0.2);
    },
    live(P, t, v, o) {
      const C = P.C, y = 520; const sad = o.mood === 'sad'; if (o.who && !v.hide) { shadow(P, 128, 660, 1.06, { t, wake: v.wake || 0, wave: v.reach || 0, solid: 0.4 + 0.45 * (v.wake || 0), stretch: 1.02, color: o.time === 'night' ? C.t('navy', -0.7) : undefined }); }
      if (o.alone) return;
      pell(P, 204, y, 1.12, { t, mood: o.mood || 'proud', tilt: sad ? 0.06 : -0.05, armsFront: br => {
        if (o.empty) return;
        P.at(0, 62 + br, 1, S(t * 1.1) * 0.03, () => { loaf(P, 2, 32, 2.05); if (o.ugly) { P.dot(-16, -14, 3.4, 'ink'); P.dot(16, -14, 3.4, 'ink'); P.stroke('-8,2 0,6 9,1', 2.6); } });
        for (const k of [-1, 1]) { P.limb([k * 88, 4, k * 112, 62, k * 66, 88 + br], [54, 46, 40], 'red', { shade: 8, cut: true, ink: 3.4 }); P.limb([k * 84, 78, k * 50, 92 + br, k * 16, 88 + br], [36, 30, 23], C.skinP, { shade: 6, ink: 3 }); P.at(k * 14, 88 + br, [k, 1], 0, () => { P.shape('16,-13 -6,-15 -20,-8 -23,3 -16,13 8,14', C.skinP, { shade: 4, ink: 3 }); P.stroke('-20,-5 -9,-4', 2); P.stroke('-22,3 -10,3', 2); P.stroke('-17,10 -8,9', 2); }); }
      } });
      steam(P, 206, y + 26, t, { n: 4, h: 105, gap: 46, w: 10, a: 0.6 });
    },
    fg(P, o) {
      const C = P.C; P.dark('-10,640! 410,632! 410,664! -10,672!', 0.18);
      P.shape('-14,662! 414,654! 414,694! -14,702!', 'wood', { shade: [0, 10], ink: 4, lit: 0 }); P.shape('-14,700! 414,692! 414,1000! -14,1000!', C.t('brown', -0.1), { ink: 4 }); for (const x of [52, 148, 246, 340]) P.stroke([x, 700, x + 2, 1000], 2.4); P.brush('-14,700! 414,692! 414,1000! -14,1000!', C.t('brown', 0.18), { n: 22, a: 1.57, len: 150, w: 5, alpha: 0.4, box: [0, 700, 400, 270], bend: 4 });
      P.flat('150,662 210,656 300,658 330,670 240,682 160,678', 'white', 0.85); P.flat('330,664 350,660 356,668 340,672', 'white', 0.8);
      // Flour sack, buns, and a pigeon who has opinions.
      P.dark('6,672 100,664 126,676 20,684', 0.3); P.shape('6,674 -6,610 6,566 26,556! 78,554! 100,572 108,622 98,672', C.t('cream', -0.06), { shade: 12, ink: 4 }); P.shape('22,560 14,536 36,544 52,530 68,544 90,532 82,558 52,564', C.t('cream', -0.03), { shade: 4 }); P.stroke('20,562 52,568 84,560', 4, 'red', { flat: true }); P.letters('FLOUR', 52, 630, 30, 'red', { tilt: 0.02 }); P.stroke('22,588 26,600', 2); P.stroke('90,592 88,604', 2);
      loaf(P, 352, 662, 1, 'bun'); loaf(P, 388, 664, 1, 'bun'); loaf(P, 370, 646, 1, 'bun');
    },
  },
  // The queue. They have exact change.
  'bakery-queue': {
    bg(P, o) { room(P, { sign: 'TODAY: BREAD\n(PIGEONS WELCOME)' }); P.light('40,128! 170,128! 420,560! 420,760! 200,760!', 0.22, P.C.t('gold', 0.75)); },
    live(P, t, v, o) { const C = P.C; pell(P, 250, 500, 1.02, { t, mood: 'worry', look: [-3, 3], tilt: -0.08, armsFront: br => { P.limb([88, 4, 116, 62, 74, 104], [54, 46, 40], 'red', { shade: 8, cut: true, ink: 3.4 }); P.limb([-88, 4, -122, 50, -104, 96], [54, 46, 40], 'red', { shade: 8, cut: true, ink: 3.4 }); } }); for (let i = 0; i < 5; i++) { const x = 40 + i * 68, y = 664; if (i === 2) pigeon(P, x + 6, y - 4, 1.16, { t: t + i, hat: true, flip: true }); else pigeon(P, x, y, 0.94 + rnd(i) * 0.12, { t: t * 1.1 + i * 3, flip: true }); } const u = S(t * 3) * 3; P.at(366, 640 + u * 0.3, 1, 0, () => loaf(P, 0, 12, 0.94)); },
    fg(P, o) { bench(P); const C = P.C; for (const [x, y] of [[196, 672], [208, 676], [220, 671]]) P.oval(x, y, 7, 5, 'gold', { ink: 2 }); },
  },
  // Something is writing in the flour while he isn't looking.
  'bakery-flour': {
    bg(P, o) { room(P, { odd: o.odd, plain: 1 }); if (o.odd === 'steps') for (let i = 0; i < 5; i++) P.at(44 + (i % 2 ? 22 : 0) + i * 2, 578 - i * 31, 0.62, 0.08, () => { P.shape('-9,20 -12,2 -9,-14 0,-18 9,-13 10,2 7,20 0,25', 'white', { ink: 1.9, line: P.C.t('teal', -0.1) }); for (let q = 0; q < 4; q++) P.dot(-8 + q * 5.6, -23 - (q === 1 || q === 2 ? 2 : 0), 3.2, 'white', 4.2); }); P.light('40,128! 170,128! 420,560! 420,760! 200,760!', 0.22, P.C.t('gold', 0.75)); },
    live(P, t, v, o) { const C = P.C, wk = v.wake || 0; pell(P, 232, 470, 0.96, { t, mood: 'proud', tilt: 0.05, armsFront: br => { for (const k of [-1, 1]) P.limb([k * 86, 6, k * 118, 62, k * 72, 112], [54, 46, 38], 'red', { shade: 8, cut: true, ink: 3.4 }); for (const k of [-1, 1]) hand(P, k * 56, 116 + S(t * 5) * 4 * k, k > 0 ? 2.4 : 0.7, C.skinP, 'fist', 1.5); P.shape('-58,128 -50,108 0,98 52,108 60,128 0,136', C.t('gold', 0.55), { shade: 5 }); } }); table(P); flour(P, wk, t, o); if (o.odd === 'breath') sack(P, o, 0.5 + 0.5 * S(t * 1.5)); },
    fg() {},
    reveal(P, t, k, v, o, St) {
      // The whole worktop tips up on a crease, right in front of you. And something writes in the flour.
      const C = P.C, q = held(P, k, 4, 12), u = seg(q, 0.05, 0.32), tip = u >= 1 ? 1 : back(u), B = P.low || H, hinge = 596; St.pic(P, 'bg'); P.wash('ink', 0.35 * Math.min(1, tip)); pell(P, 232, 470 - tip * 46, 0.96 + tip * 0.06, { t: 0.4, eyes: tip > 0.5 ? 1 : 0, mood: tip > 0.5 ? 'o' : 'proud', look: [-1, 5] });
      const top = lerp(hinge, 400, tip), y = 496, sheet = poly(18 - 34 * tip, top, 382 + 34 * tip, top - 4, 430, 930, -30, 930); P.flat(shift(sheet, 0, -10 - tip * 14), '#17111c', 0.4); P.shape(sheet, 'wood', { ink: 5 }); for (let i = 0; i < 5; i++) P.stroke([-20, top + 40 + i * lerp(60, 98, tip), 420, top + 34 + i * lerp(60, 98, tip)], 2.4, C.t('wood', -0.25)); P.shape(poly(18 - 34 * tip, top, 382 + 34 * tip, top - 4, 384 + 34 * tip, top + 16, 16 - 34 * tip, top + 20), C.t('wood', 0.3), { ink: 4 });
      const fz = lerp(0.3, 1, tip); P.at(0, lerp(648, y + 66, tip), [1, fz], 0, () => P.at(0, -(y + 66), 1, 0, () => { P.flat([22, y + 6, 90, y - 26, 220, y - 32, 340, y - 22, 392, y + 22, 384, y + 136, 300, y + 172, 120, y + 176, 28, y + 146], '#17111c', 0.22); P.shape([18, y, 90, y - 32, 220, y - 38, 340, y - 28, 388, y + 16, 380, y + 130, 300, y + 168, 120, y + 172, 24, y + 140], 'white', { ink: 0, shade: 6 }); for (let i = 0; i < 26; i++) P.dot(16 + rnd(i) * 370, y - 34 + rnd(i * 3) * 216, 1 + rnd(i) * 2, 'white'); }));
      // everything that was standing on it slides off
      const s = seg(q, 0.08, 0.34); if (s < 1) { P.at(355 + s * 20, 694 + s * s * 420, 1.05, s * 1.6, () => { P.shape('-33,-4 -39,-54 -17,-74 17,-72 39,-52 33,0', 'cream', { shade: 8 }); P.letters('FLOUR', 0, -26, 18, 'red', { weight: 900 }); }); } const pf = seg(k, 0.1, 0.4); if (pf > 0 && pf < 1) for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, r = 60 + pf * (120 + rnd(i * 3) * 160); P.oval(200 + Math.cos(a) * r, 560 + S(a) * r * 0.6 + pf * pf * 120, 24 * (1 - pf), 19 * (1 - pf), 'white', { ink: 0 }); }
      const T = [['I SAID “ONE MINUTE.”', y + 44, 42], ['I NEVER STOPPED.', y + 108, 52]]; let write = seg(k, 0.34, 0.92), at = null; T.forEach(([s, yy, z2], i) => { const w = seg(write, i * 0.52, i * 0.52 + 0.48); P.letters(s, 200, yy + 2, z2, C.t('cream', -0.12), { write: w }); P.letters(s, 200, yy, z2, C.t('brown', -0.1), { write: w }); if (w > 0 && w < 1) at = [lerp(52, 352, w), yy - 14]; }); if (k > 0.28) { const p = at || (k < 0.42 ? [50, y + 30] : [lerp(330, 500, seg(k, 0.92, 0.99)), y + 108 + 46 * seg(k, 0.92, 0.99)]); const a = '#17151f', X = p[0] + 6 + (1 - ease(seg(k, 0.28, 0.34))) * 420, Y = p[1] + S(t * 16) * 3, arm = (c, o) => { P.limb([440 + X - p[0], y - 260, X + 86, Y - 120, X + 22, Y - 34], o ? [60, 48, 38] : [46, 34, 24], c, { ink: 0 }); P.at(X + 14, Y - 18, 1.7, 2.1, () => hand(P, 0, 0, 0, a, 'point', 1)); }; arm('white', 1); arm(a, 0); }
    },
  },
  // He looked down for one second.
  'bakery-burnt': {
    bg(P, o) { room(P, { sign: 'TODAY: CHARCOAL' }); P.brush(null, C3(P), { n: 16, len: 220, w: 40, alpha: 0.35, seed: 9, a: -0.15, box: [0, 60, 400, 260] }); },
    live(P, t, v, o) { const C = P.C; for (let i = 0; i < 5; i++) { const u = (t * 0.16 + i * 0.21) % 1; P.g.save(); P.g.globalAlpha *= 0.55 * S(u * Math.PI); P.oval(170 + i * 26 + S(t + i) * 14, 560 - u * 380, 26 + u * 40, 20 + u * 30, C.t('stone', 0.05), { ink: 0 }); P.g.restore(); } pell(P, 204, 520, 1.12, { t, mood: 'sad', tilt: 0.09, eyes: 1, look: [0, 5], armsFront: br => { P.shape(poly(-92, 74 + br, 92, 72 + br, 84, 98 + br, -84, 100 + br), C.t('stone', -0.2), { shade: 5 }); for (const x of [-52, 0, 52]) P.at(x, 74 + br, 1, 0, () => { P.shape('-27,0 -31,-15 -16,-31 8,-34 28,-22 30,-7 24,0', C.t('ink', 0.1), { shade: 5 }); P.stroke('-14,-24 -6,-14 -10,-6', 2.4, 'red'); P.stroke('6,-28 13,-14 8,-6', 2.4, C.t('ink', 0.4)); }); for (const k of [-1, 1]) { P.limb([k * 88, 4, k * 118, 60, k * 96, 92 + br], [54, 46, 40], 'red', { shade: 8, cut: true, ink: 3.4 }); P.shape([k * 72, 70 + br, k * 104, 66 + br, k * 112, 104 + br, k * 78, 112 + br], 'teal', { shade: 4 }); } } }); steam(P, 206, 584, t, { n: 4, h: 120, gap: 44, w: 13, color: C.t('stone', -0.1), a: 0.7 }); },
    fg(P, o) { const C = P.C; bench(P); P.at(312, 676, 1, 1.32, () => P.at(0, 0, 0.8, 0, () => { P.shape('-24,-46 -18,-52 18,-52 24,-46 24,46 18,52 -18,52 -24,46', 'ink', { ink: 2.6 }); P.flat(poly(-20, -44, 20, -44, 20, 44, -20, 44), C.t('gold', 0.5)); P.shape(poly(0, -20, 14, -2, 6, -2, 6, 16, -6, 16, -6, -2, -14, -2), 'red', { ink: 2 }); })); },
  },
  // Shutters down.
  'bakery-closed': {
    bg(P, o) {
      const C = P.C; P.fill(C.t('sage', 0.1)); for (let r = 0; r < 14; r++) for (let c = 0; c < 9; c++) if (rnd(r * 9 + c * 2) > 0.45) P.flat(poly(c * 50 - 10 + (r % 2) * 25, r * 30, c * 50 + 36 + (r % 2) * 25, r * 30, c * 50 + 36 + (r % 2) * 25, r * 30 + 25, c * 50 - 10 + (r % 2) * 25, r * 30 + 25), C.t('red', 0.1), 0.35); P.shape(poly(16, 246, 384, 240, 386, 640, 14, 646), C.t('stone', 0.18), { ink: 4 }); for (let i = 0; i < 16; i++) P.stroke([18, 268 + i * 24, 200, 266 + i * 24, 382, 263 + i * 24], 3, C.t('stone', -0.3), { flat: true }); P.shape(poly(4, 146, 396, 138, 410, 246, -10, 254), 'red', { ink: 4 }); for (let i = 0; i < 5; i++) P.flat(poly(12 + i * 82, 146, 48 + i * 80, 145, 50 + i * 84, 250, 8 + i * 84, 252), 'cream'); for (let i = 0; i < 10; i++) P.shape([i * 42 - 10, 246, i * 42 + 10, 270, i * 42 + 32, 246], i % 2 ? 'cream' : 'red', { ink: 3 }); P.stroke('-10,248 200,247 410,244', 3); P.shape(poly(88, 90, 312, 84, 314, 142, 86, 146), 'brown', { shade: 6, ink: 4 }); P.letters('PELL\'S', 200, 134, 50, 'gold', { weight: 900 });
      P.flat(poly(-10, 640, 410, 636, 410, 900, -10, 900), C.t('stone', -0.12)); for (let i = 0; i < 6; i++) P.stroke([i * 84 - 30, 640, i * 92 - 60, 900], 2, C.t('stone', -0.45), { flat: true }); P.stroke('-10,642 200,640 410,637', 4); P.stroke('-10,736 200,733 410,730', 2.4, C.t('stone', -0.45));
      // He couldn't get out of it fast enough.
      P.oval(356, 300, 8, 8, 'gold', { ink: 3 }); P.at(356, 306, 1, 0.05, () => { P.flat('-22,4 26,2 40,60 38,170 -24,172 -28,60', '#17111c', 0.28); P.stroke([-10, 40, 0, -2, 14, 40], 5, 'ink', { flat: true }); P.stroke([-10, 40, 0, -2, 14, 40], 2.4, 'cream', { flat: true }); P.shape([[-16, 38, true], [18, 36, true], [22, 74], [34, 90, true], [36, 166], [4, 172], [-30, 166], [-28, 92, true], [-19, 76]], 'red', { ink: 3.4, shade: 5 }); for (const x of [-18, -4, 11, 25]) P.stroke([x, 98, x + 1, 164], 4.4, 'cream', { flat: true }); P.shape(poly(-14, 108, 20, 107, 19, 138, -13, 139), C.t('red', 0.16), { ink: 2.4 }); });
      P.at(350, 296, 1, 0.24, () => { P.flat('-26,4 34,4 32,20 -22,20', '#17111c', 0.22); P.shape([[-22, 2], [-34, -18], [-20, -34], [0, -40], [22, -34], [34, -16], [22, 2]], 'white', { ink: 3.2, shade: 5 }); P.shape(poly(-23, 0, 23, -2, 22, 18, -21, 19), 'white', { ink: 3 }); for (const x of [-10, 2, 12]) P.stroke([x, 3, x, 15], 1.8, C.t('stone', 0)); });
      // Flour all over his shoes.
      [[214, 660, 0.9], [244, 684, 1.1], [286, 664, 1], [322, 690, 1.12], [366, 672, 1.06], [398, 700, 1.16]].forEach(([x, y, s], i) => P.at(x, y, s, 1.35 + (i % 2) * 0.14, () => { P.g.save(); P.g.globalAlpha *= 0.86 - i * 0.07; P.oval(0, -9, 8.4, 13, 'white', { ink: 0 }); P.oval(0, 13, 6.4, 7, 'white', { ink: 0 }); P.g.restore(); })); for (let i = 0; i < 26; i++) P.dot(196 + rnd(i) * 190, 652 + rnd(i * 3) * 46, 1.2 + rnd(i * 5) * 1.8, 'white');
      // Help yourselves!
      P.flat(poly(12, 632, 112, 632, 118, 646, 8, 646), '#17111c', 0.35); P.shape(poly(16, 560, 108, 556, 106, 584, 18, 586), C.t('wood', -0.42), { ink: 3 }); for (const [x, y, k, a] of [[42, 562, 'round', -0.2], [82, 558, 'round', 0.24], [62, 548, 'round', 0.05]]) loaf(P, x, y, 0.62, k, a); for (let i = 0; i < 2; i++) P.shape(poly(12, 574 + i * 34, 112, 570 + i * 34, 111, 602 + i * 33, 13, 605 + i * 34), i ? 'wood' : C.t('wood', 0.12), { ink: 3.2, shade: 3 }); P.at(62, 604, 1, -0.05, () => { P.shape(poly(-41, -17, 40, -18, 41, 16, -40, 17), 'cream', { ink: 2.8 }); P.letters('TAKE ONE', 0, 8, 21, 'red', { weight: 900 }); });
    },
    live(P, t, v, o) { const C = P.C; P.at(180, 396, 1, S(t * 1.1) * 0.025, () => { P.stroke('-60,-6 0,-44 60,-6', 2.4); P.shape(poly(-104, -8, 104, -12, 106, 118, -102, 122), 'cream', { shade: 7, ink: 4 }); P.letters('CLOSED.', 0, 34, 50, 'red', { weight: 900 }); P.letters('GONE OUTSIDE.\nYOU SHOULD TRY IT.', 0, 66, 23, 'ink', { lead: 1.12 }); }); for (let i = 0; i < 4; i++) { const u = (t * 0.09 + rnd(i)) % 1; P.at(-20 + u * 440, 668 + rnd(i * 3) * 70 + S(t * 2 + i) * 8, 1, t * 2 + i, () => P.shape('-9,0 -3,-6 6,-4 11,0 5,5 -4,5', ['red', 'gold', 'brown', 'gold'][i], { ink: 1.8 })); } pigeon(P, 342, 738, 1.05, { t }); pigeon(P, 142, 712, 1.1, { t: t + 2, flip: true, hat: true }); },
    fg(P, o) { const C = P.C; for (const [x, y] of [[206, 726], [224, 732], [242, 724], [258, 730], [232, 718]]) P.dot(x, y, 2.6, 'gold'); },
  },
};
const C3 = P => P.C.t('stone', -0.1);
function table(P, big) { const C = P.C; P.shape('-14,596! 414,590! 440,900! -40,900!', 'wood', { ink: 4 }); P.brush('-14,596! 414,590! 440,900! -40,900!', C.t('brown', 0.4), { n: 20, len: 200, w: 5, alpha: 0.35, box: [0, 600, 400, 240] }); }
function sack(P, o, b) { P.at(355, 694, [1 + b * 0.1, 1 + b * 0.07], 0, () => { P.shape('-33,-4 -39,-54 -17,-74 17,-72 39,-52 33,0', 'cream', { shade: 8 }); P.letters('FLOUR', -1, -26, 21, 'red', { mirror: o.odd === 'backwards' }); }); }
function flour(P, wk, t, o = {}) { const C = P.C; P.flat('60,640 110,618 220,612 330,622 350,646 300,668 180,676 84,668', 'white', 0.94); if (o.fair) { const see = hid(o, wk), b = o.odd === 'writes' ? blip(t, 6, 2.6, 0.3) : 0; if (b && !see) { const u = ((t - 1.8) % 6 + 6) % 6 / 2.6; P.letters('yo', 170, 660, 38, C.t('brown', 0.2), { write: Math.min(1, u * 2.4), alpha: b }); } if (!see) { P.stroke([250, 640, 262, 634, 276, 640], 2.4, C.t('gold', 0.3)); return; } } P.letters('ONE MINUTE…', 200, 660, 32, C.t('brown', 0.1)); }
