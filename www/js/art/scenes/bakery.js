// Pell's bakery: window on the left, shelves on the right, him in the middle.
import { lerp, rnd, seg, ease, W, H, TAU } from '../ink.js';
import { pell, hand, soup, shadow } from '../cast.js';
import { loaf, steam, lamp, windowBox, roofs, sign } from '../props.js';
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
  const shelf = y => { P.dark(`214,${y + 12}! 410,${y + 10}! 410,${y + 34}! 226,${y + 36}!`, 0.24); P.shape(`212,${y}! 412,${y - 2}! 412,${y + 11}! 212,${y + 13}!`, 'wood', { shade: [0, 5], ink: 3.4 }); P.shape(`236,${y + 13}! 246,${y + 13}! 244,${y + 28}!`, 'wood', { ink: 2.6 }); P.shape(`370,${y + 12}! 380,${y + 12}! 378,${y + 27}!`, 'wood', { ink: 2.6 }); };
  shelf(206); shelf(292); shelf(378); loaf(P, 256, 205, 0.94); loaf(P, 326, 204, 0.86, 'tin'); loaf(P, 386, 203, 0.94); loaf(P, 300, 290, 1, 'long'); loaf(P, 392, 290, 0.9, 'tin'); for (const k of [238, 278, 318, 258, 298]) loaf(P, k, k === 258 || k === 298 ? 358 : 377, 0.92, 'bun'); loaf(P, 372, 377, 0.95);
  sign(P, 308, 94, 164, 62, o.sign || 'TODAY: BREAD\nTOMORROW: BREAD', 23, { bg: C.t('teal', -0.55), tilt: -0.01 }); P.stroke('240,94 262,76 308,66 350,76 376,94', 2);
}
export default {
  bakery: {
    bg(P, o) {
      room(P, o); const C = P.C;
      if (o.time !== 'night') { P.light('40,128! 170,128! 420,560! 420,760! 200,760!', 0.3, C.t('gold', 0.75)); P.dark('-10,436! 30,436! 150,760! -10,760!', 0.2); } else P.wash('navy', 0.55);
      P.flat('60,700 100,560 200,520 300,560 350,700', 'navy', 0.2, 'multiply');
    },
    live(P, t, v, o) {
      const C = P.C, y = 520; const sad = o.mood === 'sad';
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
};
