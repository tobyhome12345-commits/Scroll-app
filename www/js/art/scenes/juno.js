// Juno's kitchen. It is always ten past four.
import { lerp, rnd, seg, ease, W, H } from '../ink.js';
import { juno, hand, shadow } from '../cast.js';
import { cloud, mug, gerald, clock, windowBox, rain, steam, roofs, sign } from '../props.js';
const S = Math.sin;

function kitchen(P, o) {
  const C = P.C, fine = o.weather !== 'rain'; P.fill(C.t('teal', 0.38)); P.brush(null, C.t('teal', 0.52), { n: 18, a: 1.2, len: 200, w: 26, alpha: 0.35, seed: 5, box: [0, 0, 400, 460] });
  for (let i = 0; i < 9; i++) P.flat(`${i * 48 - 8},0! ${i * 48 + 6},0! ${i * 48 + 6},470! ${i * 48 - 8},470!`, C.t('teal', 0.18), 0.5);
  // Outside
  windowBox(P, 124, 122, 214, 214, { h: 1, v: 1, up: 30, frame: 'cream' }, () => {
    P.flat('100,100! 360,100! 360,360! 100,360!', fine ? C.t('sage', 0.45) : C.t('navy', 0.38)); if (fine) { P.oval(292, 168, 27, 27, 'gold', { ink: 0 }); cloud(P, 178, 186, 0.72); } else { P.shape('110,170 150,146 190,160 230,140 290,158 352,146 360,120 110,110', C.t('navy', 0.2), { ink: 2.4 }); }
    roofs(P, 330, { seed: 3, s: 0.8, x0: 104, x1: 360, color: fine ? 'pink' : C.t('navy', 0.15), win: 'gold', lit: fine ? 0 : 0.5 }); roofs(P, 366, { seed: 7, s: 0.8, x0: 104, x1: 360, color: fine ? 'red' : 'navy', win: 'gold', lit: fine ? 0.1 : 0.4 });
  });
  clock(P, 66, 158, 35); gerald(P, 300, 344, 0.86, { droop: o.droop });
  // Hooks and mugs under a shelf
  P.dark('6,262! 96,262! 96,284! 12,286!', 0.22); P.shape('-6,246! 98,244! 98,257! -6,260!', 'wood', { shade: [0, 5] }); for (const [x, c] of [[22, 'gold'], [66, 'cream']]) { P.stroke([x, 258, x + 4, 268, x, 274], 2.4); P.at(x, 312, 0.72, 0.1, () => mug(P, 0, 0, 1, { color: c, chip: false })); }
  P.shape('12,246! 14,206! 40,206! 42,246!', C.t('red', 0.3), { shade: 5 }); P.letters('TEA', 27, 234, 15, 'cream'); P.shape('50,246! 50,216! 74,214! 76,246!', 'cream', { shade: 5 }); P.letters('NOT\nTEA', 63, 229, 11, 'ink');
  // Tiles, counter at the back
  P.flat('-10,420! 410,416! 410,900! -10,900!', C.t('cream', -0.03)); for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { if (rnd(r * 13 + c * 3.1) > 0.8) P.flat(`${c * 46 - 6},${422 + r * 40}! ${c * 46 + 38},${422 + r * 40}! ${c * 46 + 38},${460 + r * 40}! ${c * 46 - 6},${460 + r * 40}!`, C.t('red', 0.3), 0.8); } for (let r = 0; r < 6; r++) P.stroke([-10, 420 + r * 40, 410, 418 + r * 40], 1.6, C.t('brown', 0.4), { flat: true }); for (let c = 0; c < 10; c++) P.stroke([c * 46 - 7, 420, c * 46 - 7, 700], 1.6, C.t('brown', 0.4), { flat: true });
  P.shape('-10,404! 410,400! 410,418! -10,422!', 'wood', { shade: [0, 6], ink: 3.4 });
}
export default {
  'juno-kitchen': {
    bg(P, o) {
      kitchen(P, o); const C = P.C; if (o.weather !== 'rain') { P.light('136,130! 330,130! 214,640! -60,640!', 0.24, C.t('gold', 0.8)); P.dark('338,130! 410,130! 410,640! 226,640!', 0.13); } else { P.wash('navy', 0.16); }
    },
    live(P, t, v, o) {
      const C = P.C; if (o.weather === 'rain') P.clip('126,124! 336,124! 336,334! 126,334!', () => rain(P, t, { n: 36, box: [110, 120, 240, 220], len: 22, speed: 1.6, a: 0.75 }));
      const side = o.mirror ? 1 : -1;
      juno(P, 198, 520, 1.34, { t, mood: o.mood || 'smile', tilt: 0.05, look: [1.4, 0.6], wrongSide: o.wrongSide, armsFront: br => {
        const X = 26, Y = 84 + br; P.limb([-66, 60, -78, 116, -6 - 4, 116 + br], [40, 38, 30], 'gold', { shade: 7, ink: 3.4 }); P.limb([68, 62, 88, 118, 44, 118 + br], [40, 38, 30], 'gold', { shade: 7, ink: 3.4 });
        mug(P, X, Y + 32, 1.12, { flip: o.wrongSide }); hand(P, X - 26, Y + 14, 0.1, C.skinJ, 'hold', 1.15); P.at(X + 27, Y + 16, [-1.15, 1.15], -0.1, () => hand(P, 0, 0, 0, C.skinJ, 'hold', 1));
      } });
      steam(P, 233, 578, t, { n: 2, h: 70, w: 5.5, gap: 18, a: 0.9 });
    },
    fg(P, o) {
      const C = P.C; P.shape('-14,668! 414,676! 414,712! -14,704!', 'cream', { shade: [0, 10], ink: 4 }); P.shape('-14,702! 414,710! 414,1000! -14,1000!', C.t('red', -0.06), { ink: 4 }); P.flat('-14,704! 414,712! 414,730! -14,722!', 'ink', 0.3); P.shape('40,760! 180,762! 180,1000! 40,1000!', C.t('red', 0.1), { ink: 2.6 }); P.shape('220,764! 370,766! 370,1000! 220,1000!', C.t('red', 0.1), { ink: 2.6 });
      // Biscuits, crumbs, a spoon
      P.dark('250,694 330,684 396,692 384,704 280,706', 0.3); P.shape('244,680 262,694 320,700 376,695 392,682 318,676', 'teal', { shade: 4, ink: 3.4 }); for (const [x, y, a] of [[286, 676, 0.1], [322, 672, -0.2], [354, 677, 0.2], [308, 660, 0.05], [338, 659, -0.1]]) P.at(x, y, 1, a, () => { P.oval(0, 0, 20, 11, C.t('gold', -0.14), { shade: 3 }); P.dot(-7, -2, 2.2, C.t('brown', -0.4)); P.dot(3, 1, 2.2, C.t('brown', -0.4)); P.dot(9, -3, 2, C.t('brown', -0.4)); });
      P.limb('40,692 80,688 104,690', [4, 4, 6], C.t('sage', 0.2), { ink: 2 }); P.oval(114, 690, 12, 6, C.t('sage', 0.2), { ink: 2.2, shade: 2 }); for (const [x, y] of [[214, 692], [226, 697], [204, 699]]) P.dot(x, y, 2, C.t('gold', -0.3));
    },
  },
};
