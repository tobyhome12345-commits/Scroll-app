// Nana Bo's living room, and (later) her garden.
import { lerp, rnd, seg, ease, poly, W, H, TAU } from '../ink.js';
import { nana, soup, hand, shadow } from '../cast.js';
import { steam, lamp, windowBox, roofs, sign, cloud, mug, phone, clock } from '../props.js';
const S = Math.sin;

function room(P, o) {
  const C = P.C, night = o.time !== 'day'; P.fill(C.t('pink', 0.28));
  for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { const x = c * 56 + (r % 2) * 28 - 6, y = r * 52 + 14; P.flat([x, y - 9, x + 6, y, x, y + 9, x - 6, y], C.t('red', 0.25), 0.55); P.stroke([x, y + 9, x + 2, y + 20], 1.6, C.t('teal', 0.35)); }
  P.shape('-10,440! 410,434! 410,462! -10,468!', 'wood', { shade: [0, 7], ink: 3.4 }); P.flat('-10,466! 410,460! 410,900! -10,900!', C.t('brown', 0.14)); for (let i = 0; i < 6; i++) P.stroke([-10, 500 + i * 44, 200, 497 + i * 44, 410, 495 + i * 44], 1.8, C.t('brown', -0.25), { flat: true }); 
  P.shape('30,560 120,530 300,528 384,556 392,640 300,676 90,680 16,640', 'teal', { shade: 6, ink: 3.4 }); P.pen(P.line('52,570 130,546 292,544 364,568 370,632 290,660 98,664 38,630', true), 4, C.t('gold', 0.1));
  windowBox(P, 26, 132, 110, 158, { h: 1, v: 1, up: 24, frame: 'cream' }, () => { P.flat('0,100! 200,100! 200,320! 0,320!', night ? 'navy' : C.t('sage', 0.45)); if (night) { P.oval(104, 172, 17, 17, 'cream', { ink: 0 }); for (const [x, y] of [[48, 152], [66, 186], [126, 214]]) P.dot(x, y, 1.6, 'cream'); } else cloud(P, 82, 180, 0.6); roofs(P, 290, { seed: 14, s: 0.62, x0: 10, x1: 160, color: night ? 'ink' : 'red', win: 'gold', lit: night ? 0.5 : 0 }); });
  P.shape('8,104! 38,104 44,210 30,316 6,330!', 'red', { shade: 7 }); P.shape('152,104! 124,104 120,210 132,316 158,330!', 'red', { shade: 7 }); P.limb('-2,104 166,102', [7, 7], 'gold', { ink: 2.6 });
  // Family photos. Everyone's on this wall somewhere.
  const frame = (x, y, w, h, fn) => { P.dark(`${x + 5},${y + 6}! ${x + w + 6},${y + 6}! ${x + w + 6},${y + h + 7}! ${x + 5},${y + h + 7}!`, 0.25); P.shape(`${x},${y}! ${x + w},${y}! ${x + w},${y + h}! ${x},${y + h}!`, 'gold', { ink: 3 }); const d = `${x + 7},${y + 7}! ${x + w - 7},${y + 7}! ${x + w - 7},${y + h - 7}! ${x + 7},${y + h - 7}!`; P.shape(d, C.t('sage', 0.3), { ink: 2 }); P.clip(d, fn); };
  frame(186, 132, 62, 74, () => { P.shape('190,214! 198,184 236,184 246,214!', C.skinP, { ink: 2 }); P.oval(217, 170, 14, 16, C.skinP, { ink: 2 }); P.shape('198,174 217,170 236,174 226,180 208,180', C.t('stone', 0.3), { ink: 1.8 }); P.shape('203,158 206,146 228,146 232,158', 'cream', { ink: 1.8 }); });
  frame(262, 118, 54, 54, () => { P.shape('270,176! 276,156 304,156 310,176!', 'cream', { ink: 1.8 }); P.at(290, 150, 0.36, 0, () => P.shape('-40,-10 -42,-44! -20,-34 20,-34 42,-44! 42,-8 0,16', 'cream', { ink: 5 })); P.flat('291,136 306,132 305,152 292,152', 'red'); P.dot(283, 147, 1.7, 'ink'); P.dot(297, 147, 1.7, 'ink'); });
  frame(196, 220, 48, 58, () => { P.flat('190,250! 250,250! 250,290! 190,290!', 'gold'); P.shape('206,262 206,238 220,230 234,238 234,262', 'ink', { ink: 0 }); P.oval(220, 246, 9, 11, C.skinJ, { ink: 1.6 }); P.flat('209,238! 231,238! 231,243! 209,243!', 'ink'); });
  P.at(o.lampX || 352, 0, 1, 0, () => { P.limb([0, 560, 0, 230], [7, 7], 'gold', { ink: 2.8 }); P.shape('-26,566 -20,554 20,554 26,566', 'gold', { shade: 3 }); if (night) P.light('-34,232! 34,232! 150,560! -170,560!', 0.26, C.t('gold', 0.6)); P.shape('-40,236! -26,176! 26,176! 40,236!', C.t('gold', 0.25), { shade: 8, ink: 3.6 }); for (const k of [-20, 0, 20]) P.stroke([k * 0.8, 178, k * 1.5, 234], 1.8, C.t('gold', -0.25)); P.stroke('16,238 16,262', 1.8); P.dot(16, 264, 3.2, 'red'); });
}
function chair(P, o = {}) { const C = P.C, c = o.color || 'sage'; P.dark('56,640 200,606 350,640 360,672 60,676', 0.3); P.shape('76,640 70,440 96,372 190,352 288,372 314,440 308,640', c, { shade: 14, ink: 4 }); for (const [x, y] of [[140, 410], [192, 402], [246, 410], [166, 448], [220, 448]]) { P.dot(x, y, 3, C.t(c, -0.4)); P.stroke([x - 9, y - 7, x, y, x + 9, y - 7], 1.7, C.t(c, -0.3)); } }
function arms(P) { const C = P.C, c = 'sage'; for (const k of [-1, 1]) P.at(192, 0, [k, 1], 0, () => { P.shape('92,676 84,560 92,524 118,514 142,526 146,560 140,680', c, { shade: 9, ink: 4 }); P.oval(114, 536, 21, 19, C.t(c, 0.15), { ink: 2.6 }); P.stroke('106,536 114,530 120,538 113,543', 1.8); P.limb('100,676 98,700', [10, 7], 'brown', { ink: 2.6 }); P.limb('132,676 134,700', [10, 7], 'brown', { ink: 2.6 }); }); P.shape('100,640 110,600 270,600 284,640 280,676 104,676', c, { shade: [0, 9], ink: 4 }); }
// The scarf that never ends
function scarf(P, d, w = 34) { const C = P.C; P.limb(d, [w, w], 'red', { shade: 8, ink: 3.6 }); const q = P.line(d, false); for (let i = 6; i < q.length - 6; i += 8) { const dx = q[i + 2] - q[i - 2], dy = q[i + 3] - q[i - 1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w * 0.36, ny = dx / l * w * 0.36, c = (i / 8 | 0) % 6 === 0 ? C.cream : C.t('red', -0.32); P.stroke([q[i] - nx, q[i + 1] - ny, q[i] + nx, q[i + 1] + ny], (i / 8 | 0) % 6 === 0 ? 4 : 1.7, c, { flat: true }); } }
function knitting(P, t, x, y, o = {}) { const C = P.C, k = S(t * 7) * 0.12; P.shape([x - 34, y + 4, x + 34, y + 2, x + 30, y + 64, x - 30, y + 66], 'red', { shade: 6 }); for (let i = 0; i < 5; i++) P.stroke([x - 32, y + 14 + i * 11, x, y + 17 + i * 11, x + 31, y + 13 + i * 11], 1.7, C.t('red', -0.35)); for (const s of [-1, 1]) P.at(x + s * 22, y + 2, [s, 1], k * s - 0.5, () => { P.limb('-50,0 30,0', [3.4, 5], C.t('gold', 0.2), { ink: 2.2 }); P.dot(32, 0, 5.6, 'red'); }); for (const s of [-1, 1]) hand(P, x + s * 40, y + 6 + k * 20 * s, s > 0 ? Math.PI - 0.2 : 0.2, C.skinN, 'fist', 0.92); }

export default {
  // Hint two: "the more you pull the tighter it gets"
  'nana-scarf': {
    bg(P, o) { room(P, o); chair(P); },
    live(P, t, v, o) {
      const C = P.C, tug = o.knot ? Math.pow(Math.max(0, S(t * 2.2)), 3) : 0;
      if (o.who && !v.hide) P.clip('150,100! 420,100! 420,452! 150,452!', () => shadow(P, 262, 470, 0.86, { t, wake: v.wake || 0, wave: v.reach || 0, solid: 0.4 + 0.42 * (v.wake || 0), stretch: 1.06 }));
      if (o.who) { chair(P); }
      nana(P, 192, 500, 1.02, { t, mood: o.knot ? 'flat' : 'smile', look: o.knot ? [2, 4] : [0, 3], armsFront: () => { for (const s of [-1, 1]) P.limb([s * 74, 62, s * 84, 108, s * (52 + tug * 14), 120], [44, 38, 30], 'teal', { shade: 7 }); } });
      arms(P);
      if (o.knot) { P.at(192, 618, 1 - tug * 0.12, S(t * 2.2) * 0.05, () => { scarf(P, [-52, -8, -20, -26, 16, -20, 30, 6, 4, 22, -24, 10, -14, -16, 14, -8, 24, 20], 21); scarf(P, [-26, 20, -4, -4, 20, -26, 50, -12], 20); }); hand(P, 128 - tug * 12, 624, 0.1, C.skinN, 'fist', 0.95); hand(P, 256 + tug * 12, 624, Math.PI - 0.1, C.skinN, 'fist', 0.95); } else knitting(P, t, 192, 590);
    },
    fg(P, o) {
      const C = P.C; if (o.tidy) { P.shape('30,716 24,664 60,640 104,648 118,690 104,722', 'gold', { shade: 9 }); for (const d of ['40,664 70,690 106,668', '32,690 66,704 112,694', '50,650 60,690 54,716', '84,646 88,684 78,720']) P.stroke(d, 2.4, C.t('gold', -0.35)); P.limb('104,712 150,730 190,718 230,734', [4, 4], 'gold', { ink: 2 }); return; }
      scarf(P, '-20,744 40,706 110,730 170,768 250,730 330,716 420,752', 44); scarf(P, '-20,800 60,772 140,802 230,776 320,796 420,776', 50); scarf(P, '-20,860 90,838 200,858 310,836 420,860', 54); scarf(P, '340,560 366,620 344,680 300,716', 30);
      soup(P, 306, 768, 0.72, { t: 1, pose: 'loaf', lid: 0.55, look: [-2, -1] }); scarf(P, '226,772 280,752 344,756 396,780', 36);
    },
  },
  // One piece missing. It's person-shaped.
  // Hint: he wins by not moving.
  'nana-chess': {
    bg(P, o) { room(P, Object.assign({ time: 'day', lampX: -200 }, o)); const C = P.C; P.g.save(); P.g.translate(-74, -58); chair(P); P.g.restore(); sign(P, 334, 300, 104, 88, 'SOUP 14\nBO 0', 30, { bg: 'ink', color: 'cream', tilt: 0.03 }); P.limb('300,650 296,560', [12, 10], 'brown', { ink: 3 }); },
    live(P, t, v, o) {
      const C = P.C, u = t % 6, at = u < 2.4 ? [3, 5] : u < 4.6 ? [6, 0] : [3, 5]; nana(P, 122, 440, 1.02, { t, mood: 'flat', look: at, tilt: 0.05, armsFront: () => { P.limb([-72, 60, -98, 112, -40, 134], [44, 38, 30], 'teal', { shade: 7 }); P.limb([72, 62, 92, 104, 46, 40], [44, 36, 28], 'teal', { shade: 7 }); hand(P, 40, 26, -2.2, C.skinN, 'fist', 1); } });
      P.shape('250,640 246,520 262,440 306,424 350,440 368,520 366,640', 'red', { shade: 10, ink: 4 }); soup(P, 306, 588, 0.98, { t, look: u > 2.4 && u < 4.6 ? [-4, 0] : [-3, 4], lid: 0.45 });
    },
    fg(P, o) {
      const C = P.C; P.shape(poly(-14, 566, 414, 560, 424, 920, -24, 920), 'wood', { ink: 4.4, shade: [0, 9] }); P.brush(poly(-14, 570, 414, 564, 424, 920, -24, 920), C.t('wood', -0.16), { n: 18, len: 160, w: 4, alpha: 0.5, seed: 4, box: [0, 580, 400, 300] });
      const q = (u, w) => { const y = lerp(582, 676, w), a = lerp(104, 70, w), b = lerp(296, 334, w); return [lerp(a, b, u), y - u * 2]; }; P.dark(poly(78, 592, 306, 588, 350, 690, 66, 694), 0.28); P.shape(poly(...q(0, 0), ...q(1, 0), ...q(1, 1), ...q(0, 1)), 'cream', { ink: 4 }); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if ((r + c) % 2) P.flat(poly(...q(c / 6, r / 6), ...q((c + 1) / 6, r / 6), ...q((c + 1) / 6, (r + 1) / 6), ...q(c / 6, (r + 1) / 6)), C.t('teal', -0.1)); P.pen(P.line(poly(...q(0, 0), ...q(1, 0), ...q(1, 1), ...q(0, 1)), true), 4);
      const man = (x, y, s, c, k) => P.at(x, y, s, 0, () => { P.dark('-14,2 18,-2 24,6 -8,8', 0.3); P.shape('-15,4 -13,-7 -6,-12 -5,-30 5,-30 6,-12 13,-7 15,4', c, { shade: 4, ink: 3 }); P.oval(0, -36, 10, 10, c, { ink: 3, shade: 3 }); if (k) { P.shape('-9,-42 -14,-60! -5,-52 0,-64! 5,-52 14,-60! 9,-42', c, { ink: 2.8 }); } });
      const g = (u, w, c, k) => { const [x, y] = q(u, w); man(x, y, lerp(0.74, 1.02, w), c, k); }; g(0.42, 0.24, 'gold'); g(0.75, 0.42, 'red'); g(0.25, 0.58, 'gold', 1); g(0.58, 0.58, 'red', 1); g(0.42, 0.92, 'red');
      for (let i = 0; i < 5; i++) man(352 + (i % 2) * 24, 604 + i * 21, 0.76, 'gold', i === 3); // everything he's taken
      clock(P, 38, 622, 25, { h: 1, m: 55 });
    },
  },
  'nana-jigsaw': {
    bg(P, o) { room(P, Object.assign({ time: 'day' }, o)); P.g.save(); P.g.translate(0, -70); chair(P); P.g.restore(); },
    live(P, t, v, o) { const C = P.C, h = S(t * 1.1) * 5; P.g.save(); P.g.translate(0, -78); nana(P, 196, 452, 1.06, { t, mood: 'o', look: [S(t * 0.8) * 3, 5], tilt: 0.1, armsFront: () => { P.limb([74, 60, 108, 112, 82, 150], [44, 38, 30], 'teal', { shade: 7 }); P.limb([-72, 60, -108, 96, -96, 56], [44, 38, 30], 'teal', { shade: 7 }); } }); P.at(92 + h, 488, 1, -0.3, () => { P.limb('0,34 0,64', [9, 11], 'brown', { ink: 2.6 }); P.oval(0, 0, 33, 33, C.t('sage', 0.55), { ink: 0, alpha: 0.35 }); P.pen(P.line([33, 0, 23, 23, 0, 33, -23, 23, -33, 0, -23, -23, 0, -33, 23, -23], true), 9, C.ink); P.pen(P.line([33, 0, 23, 23, 0, 33, -23, 23, -33, 0, -23, -23, 0, -33, 23, -23], true), 4.4, C.gold); P.stroke('-18,-10 -8,-20', 4, 'white'); }); hand(P, 97 + h, 534, -1.9, C.skinN, 'fist', 1); P.g.restore(); },
    fg(P, o) {
      const C = P.C; P.g.save(); P.g.translate(0, -150); P.shape('-20,640! 420,632! 430,1100! -30,1100!', 'wood', { ink: 4 }); P.shape('-20,640! 420,632! 430,900! -30,900!', 'wood', { ink: 4 }); P.brush('-20,640! 420,632! 430,900! -30,900!', C.t('brown', 0.35), { n: 20, len: 220, w: 5, alpha: 0.4, box: [0, 640, 400, 240] });
      // The picture is the street outside. Every window has someone in it but one.
      const d = '44,668! 356,656! 378,846! 26,858!'; P.dark('54,680! 366,668! 390,858! 38,868!', 0.35); P.shape(d, C.t('sage', 0.4), { ink: 3.6 }); P.clip(d, () => { P.flat('0,640! 400,640! 400,720! 0,728!', C.t('gold', 0.35)); roofs(P, 742, { seed: 41, s: 0.95, x0: 20, color: 'pink', win: 'navy', lit: 0.6 }); P.flat('0,770! 400,760! 400,900! 0,900!', C.t('stone', 0.3)); P.shape('70,790! 72,742! 128,738! 130,788!', 'red', { ink: 2.4 }); P.shape('270,782! 268,726! 330,722! 334,778!', 'teal', { ink: 2.4 }); for (const [x, c] of [[160, 'red'], [246, 'gold']]) { P.shape([x - 9, 806, x - 8, 780, x + 8, 779, x + 10, 806], c, { ink: 2 }); P.oval(x, 771, 7.5, 8.5, C.skinJ, { ink: 1.8 }); }
        for (let i = 1; i < 7; i++) { const x = 34 + i * 48; P.stroke([x, 650, x + (i % 2 ? 5 : -5), 690, x - 3, 730, x + (i % 2 ? -5 : 5), 780, x + 2, 862], 1.7, C.t('ink', 0.1), { flat: true }); } for (let i = 1; i < 5; i++) { const y = 662 + i * 38; P.stroke([24, y, 90, y + (i % 2 ? 5 : -5), 160, y - 2, 230, y + (i % 2 ? -5 : 5), 300, y, 380, y - 4], 1.7, C.t('ink', 0.1), { flat: true }); } });
      P.shape('190,816! 192,790 186,784 188,762 194,756 192,742 203,734 215,742 213,756 220,762 222,786 215,790 216,816!', C.t('brown', 0.05), { ink: 3 }); P.shape('310,872 304,850 318,846 322,836 334,842 340,850 352,848 354,868 336,870 330,880', 'gold', { shade: 3 }); P.shape('16,656 12,640 28,640 32,630 44,636 48,646 58,648 56,662 36,660', 'red', { shade: 3 }); P.g.restore();
    },
  },
  'nana-asleep': {
    bg(P, o) { room(P, o); chair(P); P.wash('navy', 0.32); P.light('60,470! 330,470! 400,700! 0,700!', 0.05, 'white'); },
    live(P, t, v, o) {
      const C = P.C; nana(P, 192, 494, 1.02, { t: t * 0.6, mood: 'sleep', noGlasses: true, eyes: 1, tilt: 0.2, armsFront: () => { for (const s of [-1, 1]) P.limb([s * 74, 62, s * 92, 112, s * 60, 136], [44, 38, 30], 'teal', { shade: 7 }); } }); arms(P);
      hand(P, 130, 636, 0.4, C.skinN, 'hold', 0.95); hand(P, 258, 636, 2.8, C.skinN, 'hold', 0.95);
      // The phone, buzzing away under a very comfortable cat
      const b = v.calm ? 0 : S(t * 40) * (S(t * 1.7) > 0.4 ? 1.6 : 0); P.g.save(); P.g.globalAlpha *= 0.4 + 0.1 * S(t * 9); P.flat('110,664 194,560 280,664', C.t('gold', 0.5), 0.5); P.g.restore(); P.at(236 + b, 660, 0.9, 1.45, () => phone(P, 0, 0, 1, { screen: C.t('gold', 0.55) })); soup(P, 190, 664, 0.8, { t, pose: 'loaf', lid: 0.9, look: [0, 1] });
      const u = (t * 0.4) % 1; P.letters('z', 250 + u * 26, 380 - u * 60, 26 + u * 16, 'cream', { alpha: S(u * Math.PI) }); const w = (u + 0.5) % 1; P.letters('z', 250 + w * 26, 380 - w * 60, 26 + w * 16, 'cream', { alpha: S(w * Math.PI) });
    },
    fg(P, o) { const C = P.C; P.shape('300,730 304,694 392,690 420,700 420,900! 306,900!', 'brown', { shade: 8, ink: 4 }); P.at(352, 694, 1, 0, () => { for (const k of [-1, 1]) P.pen(P.line([k * 17 - 14, -10, k * 17, -22, k * 17 + 14, -10, k * 17, 2], true), 4, C.ink); P.stroke('-4,-12 4,-12', 3); }); mug(P, 326, 688, 0.7, { color: 'teal', chip: false }); scarf(P, '-20,820 60,770 150,800 240,840 420,818', 46); },
  },
  // She put it down. Look at the colour out here.
  'nana-garden': {
    bg(P, o) {
      const C = P.C; P.fill(C.t('sage', 0.5)); P.brush(null, C.t('gold', 0.55), { n: 14, len: 200, w: 26, alpha: 0.5, seed: 4, a: -0.1, box: [0, 0, 400, 280] }); P.oval(86, 176, 40, 40, 'gold', { ink: 0 }); cloud(P, 262, 160, 0.95); cloud(P, 352, 236, 0.6); roofs(P, 392, { seed: 14, s: 0.9, color: 'pink', win: 'cream', lit: 0.3 }); P.flat('-10,396! 410,388! 410,900! -10,900!', C.t('teal', 0.25)); for (let i = 0; i < 14; i++) { const x = i * 31 - 6; P.shape(`${x},470! ${x},372! ${x + 12},358! ${x + 24},372! ${x + 24},470!`, 'cream', { shade: 4, ink: 2.8 }); } P.shape('-10,400! 410,396! 410,406! -10,410!', 'cream', { ink: 2.4 });
      P.shape('-10,470 80,452 200,460 320,450 410,466 410,900! -10,900!', C.t('teal', 0.12), { ink: 3.4 }); P.brush('-10,480! 410,480! 410,900! -10,900!', C.t('teal', 0.35), { n: 50, a: -1.4, len: 26, w: 4, alpha: 0.8, box: [0, 480, 400, 260] });
      const flower = (x, y, s, c) => { P.stroke([x, y + 90 * s, x + 4, y + 40 * s, x, y], 5 * s, C.t('teal', -0.3)); P.shape([x + 2, y + 56 * s, x + 26 * s, y + 38 * s, x + 30 * s, y + 52 * s, x + 6, y + 66 * s], C.t('teal', -0.1), { ink: 2 }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; P.shape([x + Math.cos(a - 0.22) * 13 * s, y + S(a - 0.22) * 13 * s, x + Math.cos(a - 0.1) * 28 * s, y + S(a - 0.1) * 28 * s, x + Math.cos(a) * 33 * s, y + S(a) * 33 * s, x + Math.cos(a + 0.1) * 28 * s, y + S(a + 0.1) * 28 * s, x + Math.cos(a + 0.22) * 13 * s, y + S(a + 0.22) * 13 * s], c, { ink: 2 }); } P.oval(x, y, 14 * s, 14 * s, 'brown', { shade: 3 }); }; flower(48, 402, 1.25, 'gold'); flower(344, 380, 1.4, 'gold'); flower(300, 440, 0.8, 'red'); flower(94, 462, 0.75, 'red');
      P.light('0,120! 120,120! 420,640! 420,900! 100,900!', 0.15, C.t('gold', 0.8));
    },
    live(P, t, v, o) {
      const C = P.C, a = S(t * 1.2) * 0.05; nana(P, 176, 520, 1.12, { t, mood: 'smile', look: [3, 3], tilt: 0.08, armsFront: () => { P.limb([-74, 62, -94, 116, -58, 136], [44, 38, 30], 'teal', { shade: 7 }); P.limb([74, 56, 104, 54, 122, 16], [44, 38, 30], 'teal', { shade: 7 }); } });
      P.at(318, 560, 1, -0.42 + a, () => { P.limb('30,-26 62,-30 58,20 28,18', [7, 7], 'red', { ink: 2.6 }); P.shape('-26,-32! 32,-32! 36,30 -30,30', 'red', { shade: 7 }); P.limb('-26,14 -56,-8 -72,-30', [13, 9], 'red', { shade: 3 }); P.shape('-84,-28 -66,-44 -60,-32 -76,-18', 'red', { shade: 2 }); }); hand(P, 312, 522, 1.4, C.skinN, 'fist', 1);
      for (let i = 0; i < 9; i++) { const u = (t * 1.3 + rnd(i)) % 1; P.stroke([244 - u * 12 - rnd(i * 3) * 12, 566 + u * u * 74, 242 - u * 14 - rnd(i * 3) * 12, 578 + u * u * 74], 3.6, C.t('sage', 0.6)); }
      const bx = 90 + S(t * 0.9) * 60, by = 330 + S(t * 1.7) * 26, w = Math.abs(S(t * 11)); P.shape([bx, by, bx - 15 * w, by - 13, bx - 17 * w, by + 3, bx - 6 * w, by + 9], 'red', { ink: 2 }); P.shape([bx, by, bx + 15 * w, by - 13, bx + 17 * w, by + 3, bx + 6 * w, by + 9], 'red', { ink: 2 }); P.stroke([bx, by - 7, bx, by + 9], 3);
    },
    fg(P, o) { const C = P.C; P.dark('160,712 230,700 290,712 230,726', 0.3); P.shape('182,650! 262,650! 252,710 222,716 192,710', C.t('red', 0.12), { shade: 9 }); P.shape('176,636 268,636 266,656 178,656', C.t('red', 0.12), { shade: 4 }); P.oval(222, 640, 38, 7, C.t('brown', -0.3), { ink: 2.4 }); P.at(222, 616, 0.66, 0.06, () => phone(P, 0, 0, 1, { down: true })); P.shape('186,648 200,630 222,634 246,630 260,648', C.t('brown', -0.3), { ink: 0 }); P.shape('246,626 262,604 270,618 254,636', 'teal', { ink: 2.2 }); P.shape('196,630 178,612 176,626 188,638', 'teal', { ink: 2.2 });
      soup(P, 70, 726, 0.72, { t: 1, lid: 0.7, look: [2, 0] }); for (let i = 0; i < 26; i++) { const x = i * 17 - 8, y = 760 + rnd(i) * 40; P.shape([x - 7, y, x - 9, y - 26 - rnd(i * 2) * 14, x - 1, y - 8, x + 3, y - 38 - rnd(i * 3) * 14, x + 7, y - 7, x + 14, y - 24, x + 12, y], i % 3 ? C.t('teal', -0.15) : C.t('teal', 0.08), { ink: 1.8 }); } },
  },
};
