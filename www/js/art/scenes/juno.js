// Juno's kitchen. It is always ten past four.
import { lerp, rnd, seg, ease, out, clamp01, back, poly, mix, W, H, TAU } from '../ink.js';
import { juno, hand, shadow, soup, dez, pell, nana } from '../cast.js';
import { cloud, mug, gerald, clock, windowBox, rain, steam, roofs, sign, lamp, phone } from '../props.js';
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

const junoAt = (P, t, o, x = 198, y = 520) => { const C = P.C; juno(P, x, y, 1.34, { t, mood: o.mood || 'smile', tilt: 0.05, look: [1.4, 0.6], wrongSide: o.wrongSide, eyes: o.eyes, armsFront: br => {
  const X = 26, Y = 84 + br; P.limb([-66, 60, -78, 116, -10, 116 + br], [40, 38, 30], 'gold', { shade: 7, ink: 3.4 }); P.limb([68, 62, 88, 118, 44, 118 + br], [40, 38, 30], 'gold', { shade: 7, ink: 3.4 });
  mug(P, X, Y + 32, 1.12, { flip: o.wrongSide }); hand(P, X - 26, Y + 14, 0.1, C.skinJ, 'hold', 1.15); P.at(X + 27, Y + 16, [-1.15, 1.15], -0.1, () => hand(P, 0, 0, 0, C.skinJ, 'hold', 1)); } }); };
// A flat cut-out Juno on a stick. The feed has a drawer full of them.
const CUTS = {};
export function cutout(P, x, y, s, o = {}) {
  const who = o.who || 'juno', key = who + (o.mood || ''); let c = CUTS[key];
  if (!c || c.wrong !== P.wrong) {
    const mk = fn => { const q = document.createElement('canvas'); q.width = 520; q.height = 720; fn(q.getContext('2d')); return q; }, tint = (src, col) => mk(g => { g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 520, 720); });
    const art = mk(g => { const I = P.sub(g); g.setTransform(2, 0, 0, 2, 260, 340); (who === 'dez' ? dez : who === 'nana' ? nana : juno)(I, 0, 0, 1, { t: 0.4, eyes: 1, mood: o.mood || (who === 'dez' ? 'grin' : 'smile') }); }), fat = mk(g => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; g.drawImage(art, Math.cos(a) * 13, S(a) * 13); } }), rim = tint(fat, P.C.white);
    const front = mk(g => { g.drawImage(rim, 0, 0); g.drawImage(art, 0, 0); }), back = mk(g => { const card = P.C.t('gold', -0.05); g.drawImage(tint(fat, mix(P.C.brown, P.C.gold, 0.55)), 0, 0); g.globalCompositeOperation = 'source-atop'; const I = P.sub(g); g.setTransform(2, 0, 0, 2, 260, 340); for (let k = -160; k < 190; k += 8) I.stroke([-130, k, 0, k + 1, 130, k], 1.5, P.C.t('brown', 0.12), { flat: true }); g.setTransform(1, 0, 0, 1, 0, 0); });
    c = CUTS[key] = { front, back, edge: tint(fat, P.C.ink), wrong: P.wrong };
  }
  const w = o.turn === undefined ? 1 : o.turn, g = P.g; P.at(x, y, [s, s], o.a || 0, () => { if (o.stick !== false) P.limb([0, 150, 0, 330], [11, 11], P.C.t('gold', 0.3), { ink: 3 }); g.save(); g.scale(Math.max(0.03, Math.abs(w)) * (w < 0 ? -1 : 1), 1); g.drawImage(c.edge, -127, -166, 260, 360); g.drawImage(w < 0 ? c.back : c.front, -130, -170, 260, 360);
    if (w < 0) { const f = P.flip; P.flip = -(f || 1); P.shape(poly(-9, 60, 9, 60, 26, 210, 6, 210), P.C.t('brown', 0.2), { ink: 3 }); P.shape(poly(-34, 48, 34, 46, 34, 64, -34, 66), P.C.t('sage', 0.5), { ink: 2 }); const T = (o.back || 'JUNO').split('\n'), y0 = o.backY === undefined ? -60 : o.backY, bw = Math.max(...T.map(l => l.length)) * 13 + 22; P.shape(poly(-bw / 2, y0 - 26, bw / 2, y0 - 28, bw / 2, y0 + T.length * 27 - 14, -bw / 2, y0 + T.length * 27 - 12), 'cream', { ink: 2.6 }); P.letters(T.join('\n'), 0, y0, 26, 'red', { lead: 1.04 }); P.flip = f; } g.restore(); });
}
const warm = (P, ...who) => who.forEach(w => cutout(P, 900, 0, 1, { who: w, stick: false })); // get these ready early
function counter(P, y = 668) { const C = P.C; P.shape(`-14,${y}! 414,${y + 8}! 414,${y + 44}! -14,${y + 36}!`, 'cream', { shade: [0, 10], ink: 4 }); P.shape(`-14,${y + 34}! 414,${y + 42}! 414,1000! -14,1000!`, C.t('red', -0.06), { ink: 4 }); P.flat(`-14,${y + 36}! 414,${y + 44}! 414,${y + 62}! -14,${y + 54}!`, 'ink', 0.3); }
export default {
  'juno-kitchen': {
    bg(P, o) {
      kitchen(P, o); const C = P.C; if (o.weather !== 'rain') { P.light('136,130! 330,130! 214,640! -60,640!', 0.24, C.t('gold', 0.8)); P.dark('338,130! 410,130! 410,640! 226,640!', 0.13); } else { P.wash('navy', 0.16); }
    },
    live(P, t, v, o) {
      const C = P.C; if (o.weather === 'rain') P.clip('126,124! 336,124! 336,334! 126,334!', () => rain(P, t, { n: 36, box: [110, 120, 240, 220], len: 22, speed: 1.6, a: 0.75 }));
      junoAt(P, t, o);
      steam(P, 233, 578, t, { n: 2, h: 70, w: 5.5, gap: 18, a: 0.9 });
    },
    fg(P, o) {
      const C = P.C; P.shape('-14,668! 414,676! 414,712! -14,704!', 'cream', { shade: [0, 10], ink: 4 }); P.shape('-14,702! 414,710! 414,1000! -14,1000!', C.t('red', -0.06), { ink: 4 }); P.flat('-14,704! 414,712! 414,730! -14,722!', 'ink', 0.3); P.shape('40,760! 180,762! 180,1000! 40,1000!', C.t('red', 0.1), { ink: 2.6 }); P.shape('220,764! 370,766! 370,1000! 220,1000!', C.t('red', 0.1), { ink: 2.6 });
      // Biscuits, crumbs, a spoon
      P.dark('250,694 330,684 396,692 384,704 280,706', 0.3); P.shape('244,680 262,694 320,700 376,695 392,682 318,676', 'teal', { shade: 4, ink: 3.4 }); for (const [x, y, a] of [[286, 676, 0.1], [322, 672, -0.2], [354, 677, 0.2], [308, 660, 0.05], [338, 659, -0.1]]) P.at(x, y, 1, a, () => { P.oval(0, 0, 20, 11, C.t('gold', -0.14), { shade: 3 }); P.dot(-7, -2, 2.2, C.t('brown', -0.4)); P.dot(3, 1, 2.2, C.t('brown', -0.4)); P.dot(9, -3, 2, C.t('brown', -0.4)); });
      P.limb('40,692 80,688 104,690', [4, 4, 6], C.t('sage', 0.2), { ink: 2 }); P.oval(114, 690, 12, 6, C.t('sage', 0.2), { ink: 2.2, shade: 2 }); for (const [x, y] of [[214, 692], [226, 697], [204, 699]]) P.dot(x, y, 2, C.t('gold', -0.3));
    },
  },

  // The same post again. Same mug, same steam, same four-ten. Then the walls fall down.
  'juno-kitchen-2': {
    bg(P, o) { kitchen(P, o); P.light('136,130! 330,130! 214,640! -60,640!', 0.2, P.C.t('gold', 0.8)); },
    live(P, t, v, o) { const wk = v.wake || 0; P.clip('126,124! 336,124! 336,334! 126,334!', () => rain(P, t, { n: 26, box: [110, 120, 240, 220], len: 20, speed: 1.6, a: 0.8 })); junoAt(P, wk > 0.75 ? 0.4 : t, { wrongSide: true, eyes: wk > 0.75 ? 1 : undefined }); steam(P, 233, 578, t, { n: 2, h: 70, w: 5.5, gap: 18, a: 0.9 }); },
    fg(P, o) { const C = P.C; counter(P); P.shape('244,680 262,694 320,700 376,695 392,682 318,676', 'teal', { shade: 4, ink: 3.4 }); for (const [x, y] of [[214, 692], [226, 697], [286, 690], [330, 692], [350, 688]]) P.dot(x, y, 2, C.t('gold', -0.3)); },
    under(P, o) { warm(P, 'juno'); stageSet(P); },
    reveal(P, t, k, v, o, St) {
      const C = P.C, g = P.g, sh = v.calm ? 0 : (1 - seg(k, 0, 0.12)) * S(t * 50) * 3; if (k < 0.14) { P.at(sh, 0, 1, 0, () => { St.pic(P, 'bg'); junoAt(P, 0.4, { wrongSide: true, eyes: 1 }); St.pic(P, 'fg'); }); return; }
      St.pic(P, 'under'); const f = seg(k, 0.16, 0.52), a = f * f; // the painted wall tips over backwards
      if (f > 0) P.at(200, 470, [1, 1], 0, () => { P.letters('JUNO, KITCHEN, HAPPY', 0, -236, 33, 'cream', { write: seg(k, 0.5, 0.72) }); P.letters('(USE AGAIN)', 0, -190, 33, 'red', { write: seg(k, 0.74, 0.86) }); });
      if (f < 1) { const n = 110, c = St.bg, F = St.f, y0 = -F.dy / F.k, h = 480 - y0; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, pr = u => { const z = (1 - u) * S(a * 1.55), y = (1 - u) * Math.cos(a * 1.55), q = 1 / (1 + z * 1.3); return [480 - y * h * q, q]; }, [ya, qa] = pr(u0), [yb] = pr(u1); if (yb - ya > 0.05) { const w = 400 * qa; g.drawImage(c, 0, u0 * h * F.k, c.width, h * F.k / n + 1, 200 - w / 2, ya, w, yb - ya + 0.8); } } P.flat(poly(-10, 480, 410, 480, 410, 500, -10, 500), 'ink', 0.3 * (1 - f)); }
      const d = seg(k, 0.5, 0.62), w = Math.max(0, S(d * Math.PI)); if (w > 0) for (const q of [-1, 1]) for (let i = 0; i < 4; i++) P.oval(200 + q * (90 + i * 44 + d * 60), 492 - i * 5 - d * 18, 26 * w, 13 * w, C.t('stone', 0.5), { ink: 2.2, alpha: 0.8 * w });
      cutout(P, 198, 520, 1.34, { a: S(t * 2.2) * 0.03 * seg(k, 0.5, 0.7), turn: lerp(1, 1, k) }); St.pic(P, 'fg');
    },
  },
  // Gerald, close up. He has opinions about 4:10 too.
  gerald: {
    bg(P, o) { const C = P.C; P.fill(C.t('sage', 0.4)); P.oval(120, 210, 44, 44, 'gold', { ink: 0 }); cloud(P, 292, 200, 1.2); roofs(P, 470, { seed: 3, s: 1.4, color: 'pink', win: 'gold', lit: 0 }); roofs(P, 560, { seed: 7, s: 1.5, color: 'red', win: 'gold', lit: 0.08 }); for (const x of [200]) P.shape(poly(x - 9, -20, x + 9, -20, x + 9, 620, x - 9, 620), 'cream', { shade: 4 }); P.shape(poly(-20, 322, 420, 318, 420, 338, -20, 342), 'cream', { shade: 4 }); P.shape(poly(-20, 614, 420, 608, 420, 700, -20, 708), 'cream', { shade: [0, 14], ink: 4 }); P.flat(poly(-20, 706, 420, 698, 420, 900, -20, 900), C.t('teal', 0.38)); for (let i = 0; i < 9; i++) P.flat(poly(i * 48 - 8, 704, i * 48 + 6, 704, i * 48 + 6, 900, i * 48 - 8, 900), C.t('teal', 0.18), 0.5); P.dark('130,650 220,636 330,650 340,672 150,676', 0.35); },
    live(P, t, v, o) { gerald(P, 206, 662, 3.1, { t, droop: 0.12 + 0.1 * S(t * 0.7) }); const u = (t * 0.13) % 1; P.at(lerp(330, 356, S(u * 7)), 560 - u * 380, 1, S(t * 3) * 0.3, () => { P.shape('0,0 -12,-9 -14,3 -4,7', 'red', { ink: 2 }); P.shape('0,0 12,-9 14,3 4,7', 'red', { ink: 2 }); }); },
    fg(P, o) { const C = P.C; sign(P, 84, 596, 108, 62, o.label || 'GERALD\nDO NOT MOVE', 18, { bg: 'gold', color: 'ink', tilt: -0.03 }); mug(P, 340, 668, 1.3, {}); if (o.dust !== false) for (let i = 0; i < 26; i++) P.dot(20 + rnd(i) * 370, 690 - rnd(i * 2) * 14, 1.3, C.t('stone', 0.1));  },
  },
  // Pancakes! Count the fingers, though.
  'juno-pancakes': {
    bg(P, o) { kitchen(P, { weather: 'fine' }); P.light('136,130! 330,130! 214,640! -60,640!', 0.22, P.C.t('gold', 0.8)); },
    live(P, t, v, o) {
      const C = P.C, wk = v.wake || 0, wave = S(t * (5 - 4.6 * wk)) * 0.2; pancakes(P, t); juno(P, 176, 520, 1.3, { t, mood: 'grin', tilt: -0.05, look: [1, 0], armsFront: br => { P.limb([-66, 60, -96, 40, -106, -14], [40, 36, 30], 'gold', { shade: 7, ink: 3.4 }); hand(P, -108, -30, -1.65 + wave, C.skinJ, 'open', 1.5, { extra: true }); P.limb([68, 62, 96, 110, 74, 134], [40, 38, 30], 'gold', { shade: 7, ink: 3.4 }); } });
    },
    fg(P, o) { counter(P); P.shape('196,684 214,700 280,706 346,700 366,686 280,678', 'white', { shade: 4, ink: 3.4 }); const C = P.C; for (let i = 0; i < 6; i++) P.shape([224 + i % 2 * 5, 690 - i * 11, 230 + i % 2 * 5, 680 - i * 11, 282, 677 - i * 11, 334 - i % 2 * 5, 680 - i * 11, 340 - i % 2 * 5, 690 - i * 11, 282, 696 - i * 11], C.t('gold', -0.12), { shade: 3, ink: 2.8 }); P.shape('252,622 270,616 296,616 314,623 306,640 312,662 300,660 294,642 276,640 270,654 260,650 262,636', C.t('brown', -0.1), { ink: 2.4 }); P.shape('272,616 276,604 294,604 298,616 285,620', 'cream', { ink: 2.4 }); mug(P, 66, 690, 1.05, {}); },
    // One Juno unfolds into a whole paper chain of them.
    reveal(P, t, k, v, o, St) {
      const C = P.C, dim = seg(k, 0, 0.2); St.pic(P, 'bg'); P.wash('navy', 0.34 * dim); P.wash('ink', 0.5 * seg(k, 0.66, 0.78)); P.g.save(); P.g.globalAlpha *= dim; P.shape('-20,640! 420,632! 420,900! -20,900!', C.t('brown', -0.25), { ink: 3.6 }); for (const y of [690, 760]) P.stroke([-10, y, 410, y - 5], 2.6); P.light('200,-60! 470,900! -70,900!', 0.16, C.t('gold', 0.6)); P.g.restore();
      const BODY = '-52,112 -36,24 -80,12 -82,-12! -28,-14 0,-20 28,-14 82,-12! 80,12 36,24 52,112 0,120', HEAD = '-54,-26! -48,-66 -34,-98 0,-110 34,-98 48,-66 54,-26! 20,-22 -20,-22';
      const doll = (x, y, s, f, i) => P.at(x, y, [s * f, s], 0, () => {
        const c = i % 2 ? C.t('gold', -0.12) : 'gold', white = { ink: 15, line: 'white' }; for (const d of [-1, 1]) P.limb([d * 20, 100, d * 21, 146], [20, 20], 'white', white); P.shape(BODY, 'white', white); P.shape(HEAD, 'white', white);
        for (const d of [-1, 1]) { P.limb([d * 20, 104, d * 21, 136], [17, 16], 'navy', { ink: 2.4 }); P.shape([d * 10, 148, d * 9, 132, d * 32, 132, d * 38, 142, d * 36, 149], 'red', { ink: 2.6, shade: 3 }); }
        for (const d of [-1, 1]) P.oval(d * 84, 0, 9, 10, C.skinJ, { ink: 2.4 }); P.shape(BODY, c, { shade: 7, ink: 3.2 }); P.stroke('0,2 1,116', 2.6); for (const y of [36, 66, 94]) P.limb([-10, y, 11, y - 1], [6, 6], 'brown', { ink: 1.8 }); P.shape(HEAD, 'ink', { ink: 0 }); P.shape('-36,2 -40,-20 0,-8 40,-20 36,2 0,14', C.t('gold', -0.24), { shade: 3, ink: 2.8 }); P.limb('0,-30 0,-8', [20, 24], C.t('brown', -0.12), { ink: 2 }); P.shape('-35,-40 -36,-74 0,-80 36,-74 35,-40 20,-20 0,-13 -20,-20', C.skinJ, { ink: 2.2 }); P.shape('-40,-58 -40,-88 0,-104 40,-88 40,-58 36,-67 12,-70 -12,-69 -36,-66', 'ink', { ink: 0 }); P.stroke('-20,-88 -4,-95 14,-93', 3, C.t('ink', 0.4));
        P.oval(-11, -52, 4, 5.4, 'ink', { ink: 0 }); P.oval(12, -52, 4, 5.4, 'ink', { ink: 0 }); P.stroke('-10,-36 1,-30 13,-37', 2.8); for (const q of [-20, -16, 19]) P.dot(q, -42 + (q % 3), 1.5, 'red'); P.shape('16,-48 27,-45 25,-38 14,-41', C.t('pink', 0.45), { ink: 1.6 });
        P.dark(i % 2 ? poly(-84, -14, 0, -20, 0, 120, -52, 116) : poly(0, -20, 84, -14, 52, 116, 0, 120), 0.13);
      });
      const rows = [[330, 0.8, 0.16], [500, 1.0, 0.3], [690, 1.25, 0.44]]; for (const [y, s, at] of rows) { const u = seg(k, at, at + 0.34), w = 152 * s; for (let i = 3; i >= 0; i--) for (const d of i ? [-1, 1] : [1]) { const f = out(seg(u, i * 0.2, i * 0.2 + 0.4)); if (f > 0.02 && u > 0) doll(200 + d * i * w - (i ? d * w * (1 - f) / 2 : 0), y + (i % 2 ? 4 : 0) + S(t * 1.6 + i + y) * 2, s, i ? Math.max(0.04, f) : 1, i); } }
      if (k < 0.2) { P.g.save(); P.g.globalAlpha *= 1 - seg(k, 0.1, 0.2); cutout(P, 176, 520, 1.3, { stick: false }); P.g.restore(); }
      const w = seg(k, 0.76, 0.96); if (w > 0) { P.letters('IT ONLY REMEMBERS\nHOW TO COPY', 200, 142, 47, 'cream', { write: w, edge: 7 }); }
    },
  },
  // Watch the mirror, not the girl.
  'juno-mirror': {
    bg(P, o) { bedroom(P); warm(P, 'juno'); },
    live(P, t, v, o) { const wk = v.wake || 0; P.clip(GLASS, () => { mirrorRoom(P); juno(P, 268, 446, 0.94, { t: t - 0.35 - wk * 1.1, mood: wk > 0.6 ? 'sad' : 'smile', look: wk > 0.4 ? [0, 0] : [-1, 0], wrongSide: true, noPlaster: wk > 0.8 }); P.light('190,130! 240,130! 200,480! 160,480!', 0.12, 'white'); }); const br = S(t * 1.6) * 0.09; juno(P, 118, 566, 1.12, { t, mood: 'smile', look: [2, -1], tilt: 0.05, armsFront: () => { P.limb([68, 62, 104, 34, 84, -38], [40, 36, 30], 'gold', { shade: 7, ink: 3.4 }); hand(P, 76, -58, -2.2 + br, P.C.skinJ, 'hold', 1.15); P.at(62, -78, 1, -0.5 + br, () => { P.limb('-34,0 10,0', [16, 9], 'red', { ink: 2.6, shade: 3 }); for (let i = 0; i < 5; i++) P.stroke([-36 + i * 7, 8, -36 + i * 7, 17], 2.2); }); } }); },
    fg(P, o) { dresser(P); },
    reveal(P, t, k, v, o, St) {
      const C = P.C, go = seg(k, 0.06, 0.36), turn = seg(k, 0.44, 0.62); St.pic(P, 'bg');
      P.clip(GLASS, () => { mirrorRoom(P, seg(k, 0.1, 0.3)); const x = lerp(268, 420, ease(go)), hop = Math.abs(S(go * Math.PI * 4)) * 9; if (go < 1) juno(P, x, 446 - hop, 0.94 * (1 - go * 0.12), { t, mood: go > 0 ? 'smile' : 'sad', wrongSide: true, look: [go > 0 ? 2 : 0, 0] }); if (go > 0.9) { const w = seg(k, 0.6, 0.86); P.letters('SHE LEFT.\nIT KEPT\nPOSTING.', 268, 224, 40, 'cream', { write: w, lead: 1.06 }); } P.light('190,130! 240,130! 200,480! 160,480!', 0.12, 'white'); });
      cutout(P, 118, 566, 1.12, { turn: turn <= 0 ? 1 : Math.cos(ease(turn) * Math.PI), a: S(t * 2) * 0.02 * turn, back: 'JUNO #412\n"WAVING"' }); St.pic(P, 'fg');
    },
  },
  // Clue: the strip of four photos. Four days, one face.
  'juno-booth': {
    bg(P, o) { const C = P.C; P.fill('red'); for (let i = 0; i < 12; i++) P.stroke([i * 38 - 6, -20, i * 38 + 6, 220, i * 38 - 4, 450, i * 38 + 5, 900], 7, i % 2 ? C.t('red', -0.24) : C.t('red', 0.18), { flat: true }); P.flat(poly(-10, 640, 410, 632, 410, 900, -10, 900), C.t('stone', -0.2)); for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) if ((r + c) % 2) P.flat(poly(c * 66 - 14, 640 + r * 62, c * 66 + 52, 640 + r * 62, c * 66 + 52, 702 + r * 62, c * 66 - 14, 702 + r * 62), 'cream', 0.8); P.stroke('-10,640 200,636 410,632', 4); sign(P, 200, 124, 260, 54, 'PHOTOS! 4 FOR 1', 34, { bg: 'gold', color: 'ink' }); P.dark('130,226 320,218 326,700 140,706', 0.35); },
    live(P, t, v, o) { const C = P.C; P.at(200, 420, 1, S(t * 0.8) * 0.015, () => { P.shape(poly(-86, -206, 86, -210, 90, 262, -84, 266), 'white', { shade: 7, ink: 4 }); const bgc = ['gold', C.t('teal', 0.2), C.t('pink', 0.1), C.t('sage', 0.1)], days = ['MON', 'TUE', 'WED', 'THU']; for (let i = 0; i < 4; i++) { const y = -194 + i * 112, d = poly(-70, y, 70, y - 2, 71, y + 92, -69, y + 94); P.shape(d, bgc[i], { ink: 3 }); P.clip(d, () => juno(P, -2, y + 88, 0.56, { t: 0.4, eyes: 1, mood: 'grin', tilt: 0.06, look: [1, 0] })); P.letters(days[i], 54, y + 88, 15, 'ink', { neat: true }); } }); const f = (t * 0.5) % 1; if (f < 0.09) { P.g.save(); P.g.globalAlpha *= 0.16; P.fill('white'); P.g.restore(); } },
    fg(P, o) { const C = P.C; soup(P, 330, 740, 0.74, { t: 1, look: [-2, -3], lid: 0.2 }); P.at(66, 700, 1, 0.05, () => { P.oval(0, 0, 34, 12, C.t('ink', 0.2), { ink: 3 }); P.limb('0,6 0,70', [12, 12], C.t('ink', 0.3), { ink: 3 }); }); },
  },
  // Happy birthday (again). The guests are very well behaved.
  'juno-birthday': {
    bg(P, o) { const C = P.C; P.fill(C.t('gold', 0.35)); for (let i = 0; i < 9; i++) P.flat(poly(i * 48 - 8, 0, i * 48 + 10, 0, i * 48 + 10, 480, i * 48 - 8, 480), C.t('gold', 0.55)); P.stroke('-10,130 100,176 200,186 300,176 410,130', 2.6); for (let i = 0; i < 9; i++) { const x = 8 + i * 48, y = 138 + S((x / 400) * Math.PI) * 46; P.shape(poly(x - 16, y, x + 16, y + 1, x, y + 36), ['red', 'teal', 'cream', 'pink'][i % 4], { ink: 2.8, shade: 3 }); } clock(P, 334, 262, 30); P.flat(poly(-10, 476, 410, 470, 410, 900, -10, 900), 'wood'); P.shape(poly(-10, 468, 410, 462, 410, 480, -10, 486), 'cream', { ink: 3 }); warm(P, 'juno', 'dez', 'nana'); },
    live(P, t, v, o) { const C = P.C, wk = v.wake || 0; for (const [x, y, w, c] of [[52, 300, 0, 'red'], [360, 352, 1, 'teal']]) { const bx = x + S(t * 0.8 + w) * 7, by = y + S(t * 1.1 + w) * 6; P.stroke([bx, by + 34, bx + 4, by + 90, x + (w ? -20 : 20), 520], 1.8); P.oval(bx, by, 27, 33, c, { shade: 6, lit: 4 }); } guest(P, 'dez', 82, t); guest(P, 'nana', 322, t); juno(P, 200, 528, 1.18, { t, mood: 'grin', tilt: 0.03, look: [0, 2], eyes: wk > 0.7 ? 1 : undefined }); P.at(200, 398, 1, 0.1, () => { P.shape(poly(-27, 2, 0, -74, 28, 2), 'red', { shade: 6 }); P.oval(0, -76, 8, 8, 'gold', { ink: 2.4 }); }); },
    fg(P, o) { const C = P.C; P.shape(poly(-14, 662, 414, 656, 414, 900, -14, 900), 'cream', { shade: [0, 8], ink: 4 }); for (let i = 0; i < 9; i++) P.shape([i * 52 - 14, 684, i * 52 + 12, 716, i * 52 + 38, 684], 'red', { ink: 2.6 }); P.flat(poly(-14, 656, 414, 650, 414, 688, -14, 692), 'cream'); P.stroke('-14,662 200,658 414,656', 3.6); cake(P, 200, 672, 1); },
    reveal(P, t, k, v, o, St) {
      const C = P.C; St.pic(P, 'bg'); const blow = seg(k, 0.02, 0.14), pull = seg(k, 0.2, 0.44), all = ['dez', 'nana']; P.wash('ink', 0.62 * ease(seg(k, 0.1, 0.3))); P.light('110,-20! 290,-20! 400,700! 0,700!', 0.22 * seg(k, 0.12, 0.2), C.t('gold', 0.6));
      guest(P, 'dez', 82, 0, ease(seg(k, 0.24, 0.4))); guest(P, 'nana', 322, 0, ease(seg(k, 0.32, 0.48))); cutout(P, 200, 528, 1.18, { turn: Math.cos(ease(seg(k, 0.44, 0.62)) * Math.PI), back: 'JUNO #413\n"PARTY"' }); St.pic(P, 'fg');
      if (blow > 0) for (let i = 0; i < 3; i++) steam(P, 170 + i * 30, 556, t + i, { n: 1, h: 60, w: 7, color: C.t('stone', 0.5), a: 0.7 }); const w = seg(k, 0.66, 0.94); P.letters('SAME CANDLES.\nEVERY WEEK.', 200, 186, 50, 'cream', { write: w, edge: 7 });
    },
  },
  // The wall behind her has been the same wall for three years.
  // The wrong picture. A drawer full of Junos, filed by mood.
  'juno-drawer': {
    bg(P, o) {
      const C = P.C; warm(P, 'juno'); P.fill(C.t('teal', -0.42)); P.brush(null, C.t('teal', -0.52), { n: 30, len: 180, w: 10, alpha: 0.6, seed: 3, box: [0, 0, 400, 420] }); P.light('200,30! 470,470! -70,470!', 0.13, C.t('gold', 0.5));
      P.shape(poly(-10, 236, 410, 230, 410, 250, -10, 256), 'wood', { shade: [0, 6], ink: 3.6 }); P.dark(poly(-10, 256, 410, 250, 410, 268, -10, 274), 0.35);
      [[52, 'SUN', 'gold'], [128, 'RAIN', 'teal'], [300, 'STEAM', 'cream']].forEach(([x, n, c], i) => { P.shape([x - 28, 236, x - 30, 170, x - 22, 160, x + 22, 160, x + 30, 170, x + 28, 236], C.t('sage', 0.45), { shade: 5 }); P.shape([x - 25, 233, x - 26, 196, x, 190, x + 26, 196, x + 25, 233], c, { ink: 0 }); P.shape(poly(x - 24, 150, x + 24, 150, x + 24, 164, x - 24, 164), 'red', { shade: 3, ink: 3 }); sign(P, x, 212, 48, 24, n, 17, { bg: 'cream', color: 'ink', tilt: (i - 1) * 0.04 }); });
      for (const x of [198, 224, 250, 356, 380]) P.shape([x - 10, 236, x - 11, 176 + (x % 7) * 3, x + 9, 174 + (x % 7) * 3, x + 10, 236], ['pink', 'red', 'gold', 'navy', 'cream'][x % 5], { shade: 4, ink: 3 }); clock(P, 268, 96, 24, {}); clock(P, 330, 116, 30, {}); clock(P, 380, 74, 22, {}); for (const x of [52, 146]) P.stroke([x, 252, x, 274], 2.4); sign(P, 100, 272, 146, 36, 'JUNO  1-412', 25, { bg: 'cream', color: 'red', tilt: 0.012 });
      P.shape(poly(10, 330, 390, 326, 410, 700, -10, 704), C.t('brown', -0.5), { ink: 4 });
    },
    live(P, t, v, o) {
      const C = P.C, rows = [['SINGING', 'WAVING', 396, 0.62, 62], ['BIRTHDAY', 'SO COSY', 476, 0.74, 24], ['HAPPY', 'HAPPIER', 566, 0.88, 0]], u = S(t * 0.8) * 0.5 + 0.5; P.light('200,60! 420,520! -20,520!', 0.05 + 0.03 * S(t * 9) * S(t * 1.3), C.t('gold', 0.5));
      rows.forEach(([a, b, y, s, pad], r) => {
        const xs = r === 0 ? [84, 160, 236, 312] : r === 1 ? [74, 198, 322] : [104, 292]; xs.forEach((x, i) => { const mine = r === 1 && i === 1, up = mine ? -46 * u : 0; P.clip(poly(-40, -100, 440, -100, 440, y + 62, -40, y + 62), () => cutout(P, x + (mine ? 4 : 0), y + 18 + up, s, { stick: false, a: S(t * 1.1 + x) * 0.012 + (i % 2 ? 0.03 : -0.03) })); if (mine) { P.limb([420, y - 190 + up, 350, y - 156 + up, x + 58, y - 78 + up], [70, 56, 46], C.t('gold', -0.05), { shade: 8, ink: 4 }); for (const b of [-16, 2, 20]) P.limb([x + 62, y - 78 + b + up, x + 34, y - 80 + b * 1.1 + up], [20, 16], C.t('gold', -0.05), { shade: 3, ink: 3.2 }); } });
        const w = 190 - pad * 0.3, y1 = y + 58; P.shape(poly(200 - w, y1, 200 + w, y1 - 3, 200 + w + 6, y1 + 84, 200 - w - 6, y1 + 86), C.t('cream', -0.05 - 0.05 * (2 - r)), { shade: [0, 5], ink: 3.6 }); [[a, -0.48], [b, 0.48]].forEach(([n, k]) => { const X = 200 + k * w; P.shape(poly(X - 54, y1 + 2, X - 48, y1 - 24, X + 48, y1 - 25, X + 54, y1 + 1), C.t('cream', -0.05 - 0.05 * (2 - r)), { ink: 3.2 }); P.letters(n, X, y1 - 3, 20, 'ink'); });
      });
    },
    fg(P, o) { const C = P.C; P.shape(poly(-14, 676, 414, 670, 424, 920, -24, 920), 'wood', { shade: [8, 10], ink: 4.6 }); P.brush(poly(-14, 676, 414, 670, 424, 920, -24, 920), C.t('wood', -0.16), { n: 20, len: 150, w: 4, alpha: 0.5, seed: 12, box: [0, 680, 400, 220] }); P.shape(poly(-20, 662, 420, 656, 420, 684, -20, 690), C.t('wood', 0.16), { shade: [0, 5], ink: 4 }); },
  },
  'photo-wall': {
    bg(P, o) { const C = P.C; P.fill(C.t('teal', -0.2)); P.brush(null, C.t('teal', -0.05), { n: 18, a: 1.2, len: 200, w: 26, alpha: 0.4, seed: 5, box: [0, 0, 400, 700] }); for (const [y, s] of [[150, 1], [318, 2], [486, 3]]) { P.stroke([-10, y - 14, 120, y + 2 * s, 280, y - s * 3, 410, y - 12], 2.4, C.t('cream', -0.3)); } P.flat(poly(-10, 640, 410, 632, 410, 900, -10, 900), C.t('brown', -0.1)); },
    live(P, t, v, o) { for (let i = 0; i < 9; i++) polaroid(P, i, t, 0, v.wake || 0); },
    fg(P, o) { const C = P.C; P.shape('-20,690 60,660 200,652 340,662 420,694 420,900! -20,900!', 'gold', { shade: [0, 12], ink: 4 }); P.shape('30,668 60,632 130,628 168,654 160,690 60,696', C.t('pink', 0.3), { shade: 8 }); P.at(286, 664, 1, -0.24, () => { P.shape(poly(-34, -14, 34, -16, 35, 22, -33, 24), 'ink', { ink: 3 }); P.oval(0, 3, 14, 14, C.t('sage', 0.1), { ink: 3 }); P.oval(0, 3, 6, 6, 'ink', { ink: 0 }); P.shape(poly(12, -24, 28, -24, 28, -15, 12, -15), 'red', { ink: 2.4 }); }); },
    reveal(P, t, k, v, o, St) { const C = P.C; St.pic(P, 'bg'); for (let i = 0; i < 9; i++) { const j = P.flip < 0 ? i - (i % 3) * 2 + 2 : i, at = 0.06 + j * 0.082 + (j > 2 ? 0.03 : 0) + (j > 5 ? 0.05 : 0); polaroid(P, i, t, seg(k, at, at + 0.12), 1); } St.pic(P, 'fg'); },
  },
  // The last thing the real Juno ever posted. The feed has been covering it up.
  'last-real': {
    bg(P, o) { kitchen(P, { weather: 'fine', droop: 0 }); const C = P.C; P.light('136,130! 330,130! 214,640! -60,640!', 0.26, C.t('gold', 0.8)); P.dark('150,190 260,180 268,660 146,660', 0.0); },
    live(P, t, v, o) { const C = P.C, wk = v.wake || 0; junoAt(P, t, { mood: 'grin' }); P.at(200, 300, 1, 0, () => {}); for (let i = 0; i < STICK.length; i++) sticker(P, i, t, 0, wk); },
    fg(P, o) { counter(P); const C = P.C; P.shape('244,680 262,694 320,700 376,695 392,682 318,676', 'teal', { shade: 4, ink: 3.4 }); },
    under(P, o) { realPost(P); },
    reveal(P, t, k, v, o, St) {
      const C = P.C; if (k < 0.62) { St.pic(P, 'bg'); junoAt(P, t, { mood: 'grin' }); } const open = seg(k, 0.36, 0.62); if (k < 0.36) { St.pic(P, 'fg'); } else { const g = P.g, y = lerp(-20, 900, ease(open)); P.clip([-20, -60, 420, -60, 420, y, 330, y + 14, 240, y - 10, 150, y + 12, 60, y - 8, -20, y + 6], () => St.pic(P, 'under')); if (open < 1) { P.clip([-20, y, 60, y - 8, 150, y + 12, 240, y - 10, 330, y + 14, 420, y, 420, 960, -20, 960], () => { St.pic(P, 'bg'); junoAt(P, t, { mood: 'grin' }); St.pic(P, 'fg'); }); P.shape([-20, y, 60, y - 8, 150, y + 12, 240, y - 10, 330, y + 14, 420, y, 420, y + 40, 330, y + 62, 200, y + 44, 80, y + 60, -20, y + 38], 'white', { shade: [0, 9], ink: 3.4 }); } }
      for (let i = 0; i < STICK.length; i++) { const f = seg(k, 0.02 + i * 0.055, 0.2 + i * 0.055); if (f < 1) sticker(P, i, t, f, 1); }
      const L = ['putting this down now.', 'it begs for ten seconds.', 'then it stops.', 'see you outside x']; L.forEach((l, i) => P.text(l, 40, 482 + i * 34, 23, 'ink', { align: 'left', write: seg(k, 0.62 + i * 0.09, 0.7 + i * 0.09), weight: 700 }));
    },
  },
  // Sunshine everywhere, except in the puddle.
  'juno-pier': {
    bg(P, o) { pier(P, false); },
    live(P, t, v, o) { const C = P.C, wk = v.wake || 0; pierJuno(P, t, 'smile', wk > 0.7 ? 1 : undefined); puddle(P, t, wk); },
    fg(P, o) {},
    under(P, o) { pier(P, true); },
    // The whole picture turns over, and the puddle was the true one.
    reveal(P, t, k, v, o, St) {
      const C = P.C, g = P.g, a = ease(seg(k, 0.06, 0.52)) * Math.PI, c = Math.cos(a), up = c > 0; P.fill('ink'); g.save(); g.translate(200, 444); g.rotate(S(a) * 0.12); g.scale(1 - S(a) * 0.18, Math.max(0.01, Math.abs(c))); g.translate(-200, -444); if (up) { St.pic(P, 'bg'); pierJuno(P, t, 'smile', 1); puddle(P, t, 1); } else { St.pic(P, 'under'); rain(P, t, { n: 100, len: 36, speed: 1.8, a: 0.6 }); shadow(P, 292, 560, 0.62, { t, wake: 1, wave: seg(k, 0.56, 0.66), solid: 0.95, multiply: false, color: '#14131f' }); for (const [x, y] of [[120, 640], [330, 690], [210, 720]]) { const q = (t + x) % 1; P.pen(P.line([x - 24 * q, y, x, y - 8 * q, x + 24 * q, y, x, y + 8 * q], true), 2, C.t('sage', 0.3)); } } g.restore();
      P.letters('THE SUN', 140, 172, 60, 'cream', { write: seg(k, 0.6, 0.7), edge: 7 }); P.letters('IS PAINTED ON', 200, 262, 50, 'cream', { write: seg(k, 0.7, 0.84), edge: 7 }); P.letters('SHE HASN\'T BEEN HERE', 200, 640, 34, 'gold', { write: seg(k, 0.86, 1), edge: 5 });
    },
  },
};
const GLASS = '186,140 220,112 268,104 316,112 352,140 358,300 352,470 268,484 184,470 178,300';
function pancakes(P, t) { const u = (t * 0.55) % 1, y = 600 - S(u * Math.PI) * 300; P.at(338, y, 1, u * 9, () => { P.shape([-28, 0, -20, -8, 0, -10, 20, -8, 28, 0, 18, 8, -18, 8], P.C.t('gold', -0.1), { shade: 4 }); }); }
function guest(P, who, x, t, turn = 0) { cutout(P, x, 540, who === 'dez' ? 0.94 : 0.9, { who, turn: Math.cos(turn * Math.PI), a: S(t * 1.3 + x) * 0.012, back: who === 'dez' ? 'FRIEND\n(TALL)' : 'FRIEND\n(OLD)' }); }
function cake(P, x, y, s) { const C = P.C; P.at(x, y, s, 0, () => { P.oval(0, 6, 92, 14, 'teal', { ink: 3, shade: 3 }); P.shape(poly(-70, -58, 70, -58, 70, 2, -70, 2), 'pink', { shade: 9, ink: 3.8 }); P.shape('-72,-58 0,-66 72,-58 72,-36 58,-26 44,-38 28,-24 10,-38 -10,-22 -28,-38 -46,-26 -60,-40 -72,-34', 'white', { ink: 3, shade: 3 }); P.letters('15', 0, -2, 38, C.t('red', -0.2)); for (const k of [-30, 0, 30]) { P.limb([k, -62, k, -92], [7, 7], k ? 'gold' : 'red', { ink: 2.2 }); P.shape([k, -96, k - 6, -104, k, -118, k + 6, -104], 'gold', { ink: 2 }); } }); }
function stageSet(P) { // what's behind the kitchen: a warehouse full of kitchens
  const C = P.C; P.fill('ink'); P.light('130,-20! 270,-20! 460,560! -60,560!', 0.13, C.t('gold', 0.4)); for (let i = 0; i < 5; i++) P.stroke([i * 100 - 20, -20, i * 100 + 30, 120], 5, C.t('navy', 0.12), { flat: true }); P.stroke('-10,116 200,120 410,116', 6, C.t('navy', 0.16), { flat: true }); for (const x of [70, 200, 330]) P.at(x, 118, 1, 0, () => { P.shape(poly(-16, 0, 16, 0, 22, 26, -22, 26), C.t('navy', 0.2), { ink: 2 }); P.flat('-20,26 20,26 0,34', C.t('gold', 0.6)); });
  for (const [x, y, s, a] of [[42, 430, 0.42, -0.05], [360, 436, 0.42, 0.06], [104, 440, 0.32, 0.03], [306, 440, 0.32, -0.04]]) P.at(x, y, s, a, () => { P.shape(poly(-100, -230, 100, -230, 100, 60, -100, 60), C.t('teal', -0.35), { ink: 5 }); P.shape(poly(-40, -190, 60, -190, 60, -70, -40, -70), C.t('sage', -0.4), { ink: 5 }); P.oval(-70, -150, 18, 18, C.t('red', -0.4), { ink: 4 }); });
  P.flat(poly(-10, 478, 410, 474, 410, 900, -10, 900), C.t('brown', -0.45)); for (let i = 0; i < 7; i++) P.stroke([-10, 500 + i * 30, 410, 497 + i * 30], 1.8, C.t('brown', -0.65), { flat: true }); P.flat('40,700 90,560 200,520 320,560 370,700', C.t('gold', 0.3), 0.18);
}
function bedroom(P) { const C = P.C; P.fill(C.t('gold', 0.22)); for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) if ((r + c) % 2) P.dot(c * 50, r * 44 + 10, 5, C.t('red', 0.4)); P.flat(poly(-10, 560, 410, 556, 410, 900, -10, 900), C.t('teal', 0.2)); P.dark('192,150 366,140 372,500 196,506', 0.25); P.shape('172,130 214,96 268,88 322,96 366,130 374,300 366,484 268,500 170,484 162,300', C.t('gold', -0.12), { shade: 8, ink: 4 }); P.shape(GLASS, C.t('teal', 0.4), { ink: 3 }); for (const [x, y, a] of [[60, 160, -0.08], [92, 252, 0.07]]) P.at(x, y, 1, a, () => { P.shape(poly(-34, -40, 34, -40, 34, 40, -34, 40), 'cream', { ink: 3, shade: 4 }); P.shape(poly(-27, -33, 27, -33, 27, 18, -27, 18), y > 200 ? 'teal' : 'red', { ink: 2 }); P.oval(0, -4, 11, 13, 'gold', { ink: 2 }); P.shape(poly(-9, -47, 9, -45, 8, -35, -10, -37), C.t('sage', 0.2), { ink: 1.4 }); }); }
function mirrorRoom(P, empty = 0) { const C = P.C; P.flat(poly(150, 80, 400, 80, 400, 520, 150, 520), C.t('gold', 0.42)); P.shape(poly(204, 190, 254, 188, 256, 480, 204, 482), C.t('brown', 0.1), { ink: 2.6 }); P.dot(246, 340, 4, 'gold'); P.flat(poly(150, 452, 400, 446, 400, 520, 150, 520), C.t('teal', 0.35)); P.shape(poly(306, 150, 352, 148, 352, 210, 306, 212), C.t('sage', 0.4), { ink: 2.4 }); if (empty > 0) { P.g.save(); P.g.globalAlpha *= empty * 0.72; P.flat(poly(150, 80, 400, 80, 400, 520, 150, 520), 'navy'); P.g.restore(); } }
function dresser(P) { const C = P.C; P.shape(poly(-14, 676, 414, 668, 414, 704, -14, 712), 'wood', { shade: [0, 9], ink: 4 }); P.shape(poly(-14, 710, 414, 702, 414, 1000, -14, 1000), 'brown', { ink: 4 }); P.shape(poly(210, 724, 396, 720, 396, 820, 210, 824), C.t('brown', 0.12), { ink: 2.8 }); P.oval(303, 770, 9, 7, 'gold', { ink: 2.4 }); for (const [x, c, h] of [[236, 'teal', 46], [266, 'red', 34], [292, 'cream', 56]]) { P.shape([x - 12, 684, x - 13, 684 - h * 0.7, x - 5, 684 - h, x + 5, 684 - h, x + 13, 684 - h * 0.7, x + 12, 684], c, { shade: 4 }); P.shape(poly(x - 6, 684 - h, x + 6, 684 - h, x + 6, 674 - h, x - 6, 674 - h), 'ink', { ink: 0 }); } mug(P, 350, 686, 1, {}); }
// Nine photos. Front: Juno and somebody. Back: the date.
function polaroid(P, i, t, f, wk) {
  const C = P.C, x = 76 + (i % 3) * 124 + (rnd(i) - 0.5) * 12, y = 216 + Math.floor(i / 3) * 154 + (rnd(i + 5) - 0.5) * 10, a = (rnd(i + 9) - 0.5) * 0.2 + S(t * 1.1 + i) * 0.03, w = Math.cos(f * Math.PI), bg = ['gold', 'red', C.t('sage', 0.1), 'pink', C.t('teal', 0.2), 'gold', C.t('sage', 0.1), 'pink', 'red'][i];
  P.at(x, y - 60, [Math.max(0.03, Math.abs(w)), 1], a, () => { P.dark('-42,8! 54,4! 58,124! -40,128!', 0.3); P.shape(poly(-50, 0, 50, -1, 51, 118, -49, 120), 'white', { ink: 3.4, shade: 4 }); P.shape(poly(-7, -9, 8, -9, 7, 12, -6, 12), C.t('red', 0.1), { ink: 2 }); if (w < 0) { const j = P.flip < 0 ? i - (i % 3) * 2 + 2 : i, W1 = ['SHE', 'STOPPED', 'POSTING', 'THREE', 'YEARS', 'AGO', 'AND', 'NOBODY', 'ASKED'][j], z = Math.min(44, 182 / W1.length); P.letters(W1, 0, 58 + z * 0.36, z, j > 2 && j < 6 ? 'red' : 'ink'); P.letters(['8 JUN', '8 JUN', '9 JUN', '8 JUN', '9 JUN', '8 JUN', '7 JUN', '9 JUN', '8 JUN'][i], 0, 108, 15, C.t('brown', 0.35)); return; } const d = poly(-41, 12, 41, 11, 41, 88, -41, 89); P.shape(d, bg, { ink: 2.6 }); P.clip(d, () => { if (i === 4) juno(P, 0, 92, 0.56, { t: 0.4, eyes: 1, mood: 'grin' }); else if (i % 3 === 0) { juno(P, -16, 96, 0.44, { t: 0.4, eyes: 1, mood: 'smile' }); dez(P, 26, 100, 0.36, { t: 0.4, eyes: 1 }); } else if (i % 3 === 1) { juno(P, 16, 96, 0.44, { t: 0.4, eyes: 1, mood: 'grin' }); soup(P, -20, 100, 0.34, { t: 0.4, eyes: 1 }); } else { juno(P, -14, 98, 0.44, { t: 0.4, eyes: 1, mood: 'smile' }); nana(P, 24, 100, 0.36, { t: 0.4, eyes: 1 }); } }); P.letters(['pals', 'us!', 'bo & me', 'fixed it', 'me', 'soup!!', 'again', 'cat day', 'hee'][i], 0, 110, 18, 'ink'); });
}

// Stickers slapped all over the real post. All a bit too cheerful.
const STICK = [['HAPPY!', 96, 566, 0.1, 'red', 122, 50], ['DAY 412', 316, 176, 0.09, 'teal', 120, 46], ['SO COSY', 312, 590, -0.1, 'red', 124, 48], ['STAY :)', 84, 270, -0.13, 'teal', 112, 48], ['NEW!', 326, 448, 0.14, 'red', 92, 48]];
function sticker(P, i, t, f, wk) { const [s, x, y, a, c, w, h] = STICK[i], C = P.C, fl = wk > 0.3 ? S(t * 9 + i * 2) * 0.03 * wk : 0; P.at(x + f * f * (i % 2 ? 90 : -70), y + f * f * 620 - S(f * Math.PI) * 50, 1, a + f * (i % 2 ? 2.4 : -2) + fl, () => { P.dark(poly(-w / 2 + 4, -h / 2 + 6, w / 2 + 5, -h / 2 + 6, w / 2 + 5, h / 2 + 6, -w / 2 + 4, h / 2 + 6), 0.25); const lift = 8 + wk * 9 + f * 20; P.shape([[-w / 2, -h / 2, true], [w / 2, -h / 2, true], [w / 2, h / 2 - lift, true], [w / 2 - lift, h / 2, true], [-w / 2, h / 2, true]], c, { ink: 3.2, shade: 3 }); P.shape(poly(w / 2, h / 2 - lift, w / 2 - lift, h / 2, w / 2 - lift - 1, h / 2 - lift - 1), 'white', { ink: 2.4 }); P.letters(s, -3, 10, 29, 'cream'); }); }
function realPost(P) { // a plain, slightly wonky photo of an ordinary morning, and a note
  const C = P.C; P.fill(C.t('sage', 0.42)); P.brush(null, C.t('gold', 0.6), { n: 14, len: 220, w: 26, alpha: 0.4, seed: 3, a: -0.2, box: [0, 0, 400, 420] }); P.shape(poly(-20, 120, 420, 104, 420, 424, -20, 440), C.t('gold', 0.5), { ink: 3.4 }); P.oval(300, 190, 40, 40, 'gold', { ink: 0 }); P.flat(poly(-20, 330, 420, 318, 420, 424, -20, 440), C.t('teal', 0.35)); P.stroke('-20,330 200,324 420,318', 3); lighthouse2(P, 338, 330, 0.62); 
  // Her hand setting the phone on the sill, door open, coat already on.
  P.shape(poly(-20, 60, 66, 60, 70, 440, -20, 446), 'red', { shade: 9, ink: 4 }); P.oval(52, 262, 7, 7, 'gold', { ink: 2.6 }); P.shape(poly(-20, 418, 420, 402, 420, 440, -20, 456), 'cream', { shade: [0, 8], ink: 3.8 }); gerald(P, 104, 424, 0.92, {}); mug(P, 372, 412, 1.02, {}); P.limb('430,250 330,296 250,372', [70, 56, 44], 'gold', { shade: 10, ink: 3.8, cut: true }); P.at(222, 398, 1, 0.08, () => { P.shape(poly(-62, -14, 34, -18, 38, 0, -58, 4), 'ink', { ink: 2.6 }); P.flat(poly(-56, -12, 28, -15, 29, -11, -55, -8), C.t('navy', 0.3)); }); hand(P, 244, 380, 2.7, C.skinJ, 'open', 1.35, { spread: 0.7 });
  P.shape(poly(18, 448, 384, 438, 388, 618, 14, 628), 'white', { shade: 6, ink: 3.6 }); for (let i = 0; i < 4; i++) P.stroke([34, 492 + i * 34, 200, 490 + i * 34, 372, 487 + i * 34], 1.5, C.t('teal', 0.4), { flat: true }); P.flat(poly(-20, 640, 420, 632, 420, 900, -20, 900), C.t('teal', 0.15)); }
function lighthouse2(P, x, y, s) { const C = P.C; P.at(x, y, s, 0, () => { P.shape(poly(-28, 0, -18, -150, 18, -150, 28, 0), 'cream', { shade: 8 }); P.flat(poly(-25, -42, 25, -42, 22, -76, -22, -76), 'red'); P.shape(poly(-14, -150, 14, -150, 14, -176, -14, -176), C.t('sage', 0.3), { ink: 2.6 }); P.shape(poly(-20, -176, 0, -198, 20, -176), 'red', {}); }); }
function pier(P, wet) { const C = P.C, k = (n, a) => wet ? C.t(n, Math.max(-0.9, a - 0.5)) : C.t(n, a); P.fill(wet ? C.t('navy', 0.1) : C.t('sage', 0.4)); if (!wet) { P.oval(310, 176, 44, 44, 'gold', { ink: 0 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P.stroke([310 + Math.cos(a) * 54, 176 + S(a) * 54, 310 + Math.cos(a) * 72, 176 + S(a) * 72], 5, 'gold'); } cloud(P, 92, 176, 1); } else { P.brush(null, C.t('navy', -0.25), { n: 26, len: 240, w: 40, alpha: 0.6, seed: 6, box: [0, 60, 400, 260] }); P.pen(P.line('302,176 310,168 318,176 310,184', true), 2, 'ink'); P.oval(310, 176, 44, 44, C.t('gold', 0.2), { ink: 3 }); for (const [x, y] of [[276, 146], [344, 206]]) P.shape(poly(x - 14, y - 7, x + 14, y - 7, x + 14, y + 7, x - 14, y + 7), C.t('sage', 0.4), { ink: 2 }); }
  P.flat(poly(-10, 400, 410, 398, 410, 900, -10, 900), k('teal', 0.05)); P.brush(poly(-10, 400, 410, 398, 410, 900, -10, 900), k('teal', 0.35), { n: 26, len: 80, w: 4, alpha: 0.6, box: [0, 404, 400, 240] }); P.shape(poly(118, 402, 282, 400, 470, 900, -70, 900), k('brown', 0.3), { ink: 4 }); for (let i = 0; i < 11; i++) { const u = i / 11, q = u * u, y = 404 + q * 496, w = 82 + q * 200; P.stroke([200 - w, y, 200 + w, y], 1.6 + u * 2, 'ink', { flat: true }); } for (const sd of [-1, 1]) { for (let i = 0; i < 4; i++) { const u = (i + 0.4) / 3.6, q = u * u, x = 200 + sd * (84 + q * 190), y = 404 + q * 420, h = 50 + q * 160; P.limb([x, y, x, y - h], [8 + q * 14, 8 + q * 14], k('brown', 0.05), { ink: 3 }); } P.stroke([200 + sd * 84, 356, 200 + sd * 150, 400, 200 + sd * 300, 520], 6, k('brown', 0.05), {}); } lighthouse2(P, 52, 402, 0.7); }
function pierJuno(P, t, mood, eyes) { const C = P.C; for (const k of [-1, 1]) { P.limb([206 + k * 28, 640, 206 + k * 30, 690], [32, 26], 'navy', { ink: 3 }); P.shape([206 + k * 30 - 22, 712, 206 + k * 30 - 20, 684, 206 + k * 30 + 14, 682, 206 + k * 30 + 26, 704, 206 + k * 30 + 24, 714], 'red', { shade: 4 }); } juno(P, 206, 470, 0.96, { t, mood, eyes, look: [1, 0], tilt: 0.04, body: '-84,190 -78,110 -66,52 -46,24 -16,12 0,26 18,12 48,24 66,54 78,112 84,190', armsFront: br => { P.limb([62, 62, 100, 40, 98, -16], [40, 36, 30], 'gold', { shade: 7, ink: 3.4 }); hand(P, 98, -34, -1.5 + S(t * 5) * 0.2, C.skinJ, 'open', 1.35); P.limb([-64, 62, -84, 118, -74, 160], [40, 36, 30], 'gold', { shade: 7, ink: 3.4 }); } }); P.limb('130,642 204,652 284,642', [16, 18, 16], C.t('gold', -0.1), { ink: 3 }); }
function puddle(P, t, wk) { const C = P.C, d = '66,700 110,684 176,686 196,704 172,724 96,728 60,716'; P.shape(d, C.t('navy', 0.08), { ink: 3 }); P.clip(d, () => { P.flat(poly(40, 680, 210, 680, 210, 694, 40, 700), C.t('navy', -0.3)); P.at(142, 744, [0.3, -0.3], 0, () => { P.shape('-60,150 -66,50 -30,10 30,10 66,50 60,150', C.t('gold', -0.3), { ink: 0 }); P.shape('-50,-10 -54,-90 0,-130 54,-90 50,-10', 'ink', { ink: 0 }); }); rain(P, t, { n: 16, box: [60, 670, 150, 60], len: 12, speed: 2.4, a: 0.9, w: 2 }); for (let i = 0; i < 3; i++) { const q = (t * 1.2 + i * 0.33) % 1; P.g.save(); P.g.globalAlpha *= 1 - q; P.pen(P.line([90 + i * 32 - 14 * q, 706, 90 + i * 32, 706 - 5 * q, 90 + i * 32 + 14 * q, 706, 90 + i * 32, 706 + 5 * q], true), 1.6, 'cream'); P.g.restore(); } }); }
