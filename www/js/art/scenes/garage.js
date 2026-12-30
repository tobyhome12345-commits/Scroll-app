// Dez's garage. Nothing leaves here fixed.
import { lerp, rnd, seg, ease, out, W, H, TAU, poly } from '../ink.js';
import { dez, soup, hand, shadow, pigeon } from '../cast.js';
import { steam, lamp, windowBox, roofs, sign, cloud } from '../props.js';
import { there, blip, faded } from '../odd.js';
const S = Math.sin;

function room(P, o) {
  const C = P.C, night = o.time === 'night'; P.fill(C.t('sage', 0.12)); P.brush(null, C.t('sage', 0.35), { n: 16, a: 0.05, len: 190, w: 28, alpha: 0.4, seed: 9, box: [0, 0, 400, 460] });
  for (let i = 1; i < 6; i++) P.stroke([-10, i * 78, 200, i * 78 + 2, 410, i * 78], 1.6, C.t('sage', -0.25), { flat: true });
  // Pegboard with tools, and outlines for the tools he's lost
  P.dark('26,128! 230,124! 236,330! 32,334!', 0.24); P.shape('18,118! 224,114! 226,318! 20,322!', C.t('gold', 0.25), { shade: 6, ink: 3.6 }); for (let a = 0; a < 9; a++) for (let b = 0; b < 8; b++) P.dot(34 + a * 22, 134 + b * 23, 1.6, C.t('brown', 0.1));
  const ghost = (d) => { P.g.save(); P.g.globalAlpha *= 0.5; P.pen(P.line(d, true), 1.8, C.brown); P.g.restore(); };
  P.at(56, 146, 1, 0, () => { P.limb('0,0 0,70', [8, 9], 'red', { ink: 2.6 }); P.shape('-20,-6 -14,-14 18,-14 22,-4 16,2 -16,4', C.t('stone', 0.1), { shade: 4 }); }); P.at(100, 140, 1, 0, () => { P.limb('0,22 0,74', [9, 10], 'teal', { ink: 2.6 }); P.limb('0,-8 0,22', [4, 5], C.t('stone', 0.2), { ink: 2.4 }); }); ghost('132,140 150,140 150,176 144,220 138,220 132,176'); ghost('168,146 204,146 204,160 168,160');
  P.at(186, 196, 1, 0, () => { P.shape('-20,-20 0,-26 20,-20 26,0 20,20 0,26 -20,20 -26,0', C.t('stone', 0.15), { shade: 5 }); P.oval(0, 0, 9, 9, C.t('gold', 0.25), { ink: 2.6 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P.stroke([Math.cos(a) * 24, S(a) * 24, Math.cos(a) * 31, S(a) * 31], 4); } }); P.letters('LOST', 141, 242, 14, C.t('brown', 0), { neat: true }); P.letters('ALSO LOST', 187, 142, 13, C.t('brown', 0), { neat: true }); P.letters('SPARE BITS', 62, 306, 15, 'brown', { neat: true }); P.shape('38,256! 90,254! 88,290! 42,292!', 'red', { shade: 5 }); for (const [x, y] of [[50, 252], [64, 246], [78, 251]]) P.oval(x, y, 7, 6, C.t('stone', 0.2), { ink: 2 });
  // Open door to the lane
  P.shape('262,92! 424,88! 424,520! 262,524!', night ? 'night' : C.t('sage', 0.5), { ink: 4 }); P.clip('262,92! 424,88! 424,520! 262,524!', () => { if (!night) { P.oval(372, 178, 24, 24, 'gold', { ink: 0 }); cloud(P, 316, 200, 0.62); } roofs(P, 398, { seed: 31, s: 0.9, x0: 250, color: night ? C.t('navy', -0.2) : C.t('pink', -0.02), win: 'gold', lit: night ? 0.4 : 0 }); P.flat('250,416! 430,404! 430,540! 250,540!', night ? C.t('navy', -0.4) : C.t('gold', 0.45)); P.shape('300,470 304,402 330,396 372,398 380,470', 'teal', { shade: 6 }); P.stroke('338,398 340,470', 2); });
  P.shape('252,60! 424,54! 424,96! 252,100!', 'red', { shade: [0, 9], ink: 4 }); for (const y of [70, 82]) P.stroke([254, y, 420, y - 4], 2, C.t('red', -0.35), { flat: true }); P.shape('252,60! 264,60! 264,530! 252,532!', 'brown', { shade: 4 });
  // Floor
  P.flat('-10,520! 410,508! 410,900! -10,900!', C.t('stone', 0.35)); P.stroke('-10,521 200,515 410,508', 3); P.flat('70,596 130,584 176,598 120,612', 'navy', 0.35); if (!night) P.light('262,522! 424,512! 300,760! 60,760!', 0.4, C.t('gold', 0.75));
}
const bulb = (P, t, o) => { const a = S(t * 1.3) * 0.12, x = 150 + S(a) * 90; P.stroke([150, -20, x, 74], 2.6); P.at(x, 74, 1, -a, () => { P.shape('-6,-2 6,-2 7,8 -7,8', 'ink', { ink: 1.5 }); P.oval(0, 20, 13, 14, C0(P, 0.5), { ink: 2.8 }); P.stroke('-4,22 0,14 4,22', 1.8, 'red'); }); };
const C0 = (P, k) => P.C.t('gold', k);
function bench(P, y = 648) { const C = P.C; P.shape(`-14,${y}! 414,${y - 6}! 414,${y + 30}! -14,${y + 36}!`, 'wood', { shade: [0, 9], ink: 4 }); P.shape(`-14,${y + 34}! 414,${y + 28}! 414,1000! -14,1000!`, C.t('brown', -0.2), { ink: 4 }); P.brush(`-14,${y + 34}! 414,${y + 28}! 414,1000! -14,1000!`, C.t('brown', 0.15), { n: 18, a: 0.02, len: 210, w: 5, alpha: 0.35, box: [0, y + 40, 400, 230] }); }

export default {
  // Hint one: he pulls, the cat pulls. Then the cat lets go.
  'garage-tug': {
    bg(P, o) { room(P, o); P.dark('60,640 150,616 250,626 330,648 250,668 110,668', 0.25); },
    live(P, t, v, o) {
      const C = P.C, u = (t * 0.17) % 1, slack = u > 0.62 && u < 0.86, k = slack ? out(seg(u, 0.62, 0.7)) * (1 - ease(seg(u, 0.78, 0.86))) : 0, tug = slack ? 0 : S(t * 9) * 3;
      const dx = 122 + tug - k * 16, lean = -0.2 - k * 0.3;
      P.at(dx, 560 + k * 34, 1, lean, () => dez(P, 0, 0, 0.96, { t, legs: 'sit', mood: k > 0.4 ? 'o' : 'grin', look: [2, 1], arms: () => {}, armsFront: () => { P.limb([-46, 48, -20, 100, 52, 76], [34, 28, 22], C.skinD, { shade: 5, cut: false }); P.limb([-52, 34, -48, 66], [40, 38], 'cream', { shade: 5, cut: true }); P.limb([50, 50, 66, 96, 74, 70], [34, 26, 22], C.skinD, { shade: 5 }); P.limb([54, 34, 60, 66], [40, 36], 'cream', { shade: 5, cut: true }); } }));
      soup(P, 306, 662, 0.86, { t, look: [-3, 1], lid: k > 0.2 ? 0.6 : 0.25, tilt: slack ? 0.06 : -0.1 });
      const hx = dx + 78 + k * -14, hy = 614 + k * 2; if (!slack) { P.limb([hx - 40, hy + 18, hx, hy, 236, 602 + S(t * 14) * 2, 294, 580], [15, 13, 12, 15], 'red', { shade: 3 }); for (const f of [0.3, 0.5, 0.7]) P.stroke([lerp(hx, 294, f) - 3, lerp(hy, 580, f) - 6, lerp(hx, 294, f) + 3, lerp(hy, 580, f) + 7], 3.4, 'cream'); } else { P.limb([hx - 40, hy + 18, hx, hy, hx + 26, hy + 26 - k * 40, hx + 44, hy + 40 - k * 70], [15, 13, 12, 18], 'red', { shade: 3 }); }
      hand(P, hx - 36, hy + 16, 0.2, C.skinD, 'hold', 1.1); hand(P, hx - 4, hy + 2, 0.1, C.skinD, 'hold', 1.1); bulb(P, t, o);
    },
    fg(P, o) { const C = P.C; P.shape('-14,712 60,700 160,706 150,1000! -14,1000!', C.t('ink', 0.1), { ink: 4 }); P.shape('-20,700 6,676 58,672 92,690 96,712 40,722 -14,720', C.t('ink', 0.16), { ink: 4 }); P.oval(38, 696, 26, 10, C.t('ink', -0.2), { ink: 2 }); P.shape('296,720! 420,712! 420,1000! 300,1000!', 'red', { shade: 10, ink: 4 }); P.limb('316,720 330,694 388,692 402,714', [9, 9, 9], C.t('ink', 0.12), { ink: 3 }); P.letters('TOOLS\n(HAUNTED)', 351, 740, 20, 'cream', { tilt: -0.02, lead: 0.95 }); },
  },
  'garage-toaster': {
    bg(P, o) { room(P, o); },
    live(P, t, v, o) {
      const C = P.C, u = (t * 0.42) % 1, pop = u < 0.12 ? 1 : 0; dez(P, 214, 520, 1.16, { t, mood: u < 0.6 ? 'grin' : 'worry', look: [-2, u < 0.55 ? -4 : 1], tilt: -0.05, armsFront: () => { P.limb([62, 56, 96, 110, 60, 138], [36, 30, 24], C.skinD, { shade: 5 }); P.limb([58, 36, 74, 70], [42, 40], 'cream', { shade: 5, cut: true }); P.limb([-58, 52, -100, 96, -84, 124], [36, 30, 24], C.skinD, { shade: 5 }); P.limb([-54, 36, -74, 66], [42, 40], 'cream', { shade: 5, cut: true }); } });
      P.at(104, 668, 1.15, 0, () => { const j = pop * 5; P.dark('-70,2 0,-8 74,2 0,12', 0.3); P.at(0, -j, 1, pop * 0.04, () => { P.shape('-58,-4 -64,-56 -44,-78 44,-78 64,-56 58,-4', C.t('stone', 0.35), { shade: 10, lit: 6, ink: 3.8 }); P.shape('-36,-77 36,-77 32,-69 -32,-69', 'ink', { ink: 0 }); P.oval(-30, -38, 9, 9, 'red', { ink: 2.6 }); P.oval(0, -38, 9, 9, 'gold', { ink: 2.6 }); P.shape('22,-48! 46,-48! 46,-28! 22,-28!', 'ink', { ink: 2 }); P.letters('MAX+', 34, -33, 11, 'gold', { neat: true }); P.limb('62,-40 78,-52 72,-70', [5, 5], 'brown', { ink: 2 }); }); });
      for (const [i, x] of [[0, 84], [1, 124]]) { const k = (u + i * 0.07) % 1, y = 590 - S(Math.min(1, k * 1.25) * Math.PI) * (330 + i * 70); if (k < 0.8) P.at(x + (i ? 1 : -1) * k * 26, y, 1.25, k * (i ? 7 : -6), () => { P.shape('-20,20! -20,-8 -26,-20 -10,-28 10,-28 26,-20 20,-8 20,20!', C.t('brown', 0.1), { shade: 4 }); P.shape('-14,14! -14,-8 -17,-17 -7,-21 7,-21 17,-17 14,-8 14,14!', C.t('gold', 0.05), { ink: 0 }); }); }
      hand(P, 306, 676, -2.6, C.skinD, 'point', 1.1); steam(P, 104, 574, t, { n: 3, h: 80, gap: 26, w: 11, color: C.t('stone', 0.5), a: 0.5 }); bulb(P, t, o);
    },
    fg(P, o) { const C = P.C; bench(P); P.at(352, 652, 1, -0.2, () => { P.limb('-30,0 26,0', [8, 7], 'gold', { ink: 2.6 }); P.limb('26,0 52,0', [5, 3], C.t('stone', 0.3), { ink: 2.2 }); }); for (const [x, y] of [[214, 656], [232, 662], [196, 664], [260, 657]]) P.shape([x - 5, y - 4, x + 4, y - 5, x + 6, y + 2, x - 4, y + 4], C.t('stone', 0.25), { ink: 1.8 }); P.shape('20,640 34,630 44,642 34,650', 'brown', { ink: 2 }); },
  },
  // Hint three
  'garage-trap': {
    bg(P, o) { room(P, o); },
    live(P, t, v, o) {
      const C = P.C, k = Math.pow(Math.max(0, S(t * 2.6)), 2), d = 72 + k * 14; dez(P, 200, 444, 1.24, { t, mood: 'worry', look: [0, 5], tilt: S(t * 2.6) * 0.03, armsFront: () => { for (const sd of [-1, 1]) { P.limb([sd * 60, 54, sd * (104 + k * 8), 110, sd * (d - 4), 122], [38, 32, 24], C.skinD, { shade: 5 }); P.limb([sd * 56, 36, sd * 76, 74], [44, 42], 'cream', { shade: 5, cut: true }); P.at(sd * (d - 6), 122, [-sd * 1.25, 1.25], 0, () => { hand(P, 0, 0, 0, C.skinD, 'point', 1); P.shape('-2,-6! 9,-7! 9,5! -2,6!', C.t('pink', 0.4), { ink: 1.8 }); }); }
        const w = d - 26, th = 15 - k * 4; P.shape([-w, 122 - th, 0, 122 - th * 0.72, w, 122 - th, w, 122 + th, 0, 122 + th * 0.72, -w, 122 + th], 'red', { shade: 4, ink: 3.4 }); for (let i = -5; i <= 5; i++) { P.stroke([i * w / 5.6 - 6, 122 - th + 2, i * w / 5.6 + 6, 122 + th - 2], 3.4, i % 2 ? 'gold' : 'cream'); P.stroke([i * w / 5.6 + 6, 122 - th + 2, i * w / 5.6 - 6, 122 + th - 2], 1.8, 'ink'); } } });
      if (k > 0.5) for (const [x, y, a] of [[92, 534, -2.6], [314, 534, -0.5], [84, 584, 3], [322, 584, 0.1]]) P.stroke([x, y, x + Math.cos(a) * 16, y + S(a) * 16], 3); bulb(P, t, o);
    },
    fg(P, o) { const C = P.C; bench(P, 612); P.g.save(); P.g.translate(0, -56); P.dark('214,684 300,676 372,682 300,694', 0.3); P.shape(poly(222, 692, 380, 680, 386, 732, 228, 744), 'cream', { shade: 3, ink: 3 }); P.letters('FINGER TRAP. TO\nGET OUT: STOP PULLING', 304, 706, 16, 'red', { neat: true, tilt: -0.07 }); P.shape('28,676 26,642 74,640 74,674', 'gold', { shade: 6 }); P.letters('BOX\nOF BOX', 50, 656, 15, 'ink'); P.g.restore(); },
  },
  // Tutorial: a very large fan
  'garage-fan': {
    bg(P, o) { room(P, o); if (o.who && !o.odd) P.dark('0,0! 260,0! 250,520! 0,520!', 0.12); },
    live(P, t, v, o) {
      const C = P.C, hi = there(o, v); if (o.odd === 'peep') { const b = blip(t, 4.4, 1.1); if (b) P.clip('268,104! 424,98! 424,506! 268,512!', () => { shadow(P, 428 - b * 42, 560, 0.86, { t, still: true, solid: 0.94, multiply: false, color: C.t('navy', -0.45) }); }); } if (hi) faded(P, hi, () => shadow(P, 206, 522, 0.86, { t, wake: v.wake || 0, wave: v.reach || 0, solid: 0.4 + 0.4 * (v.wake || 0), stretch: 1.05 }));
      const f = t * 13; P.dark('220,668 310,650 380,668 300,682', 0.3); P.limb('300,664 300,560', [20, 14], C.t('stone', 0.1), { shade: 4 }); P.shape('250,668 264,650 336,650 352,668', C.t('stone', 0.1), { shade: 5 }); P.oval(300, 520, 72, 74, C.t('sage', 0.2), { ink: 4 }); for (let i = 0; i < 4; i++) { const a = f + i * TAU / 4; P.shape([300, 520, 300 + Math.cos(a - 0.35) * 40, 520 + S(a - 0.35) * 40, 300 + Math.cos(a) * 63, 520 + S(a) * 64, 300 + Math.cos(a + 0.4) * 46, 520 + S(a + 0.4) * 46], 'red', { ink: 2.4, shade: 3 }); } P.oval(300, 520, 11, 11, 'gold', { ink: 3 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; P.stroke([300 - Math.cos(a) * 70, 520 - S(a) * 72, 300 + Math.cos(a) * 70, 520 + S(a) * 72], 1.7, 'ink', { flat: true }); }
      const w = S(t * 21) * 2; dez(P, 118 + w * 0.4, 556, 1.08, { t, mood: 'o', eyes: 0.1, tilt: -0.24, armsFront: () => { P.limb([-54, 60, -86, 110, -70, 150], [36, 30, 24], C.skinD, { shade: 5 }); P.limb([-52, 36, -70, 72], [42, 40], 'cream', { shade: 5, cut: true }); } }); for (let i = 0; i < 6; i++) { const u = (t * 1.9 + rnd(i)) % 1, x = 230 - u * 250, y = 380 + i * 36; P.g.save(); P.g.globalAlpha *= S(u * Math.PI) * 0.9; P.stroke([x, y, x - 26, y + S(i) * 4, x - 58, y - 2], 3, 'white'); P.g.restore(); } bulb(P, t, o);
    },
    fg(P, o) { bench(P, 662); },
  },
};
