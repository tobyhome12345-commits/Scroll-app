// The last 47: what the driver sees.
import { lerp, rnd, seg, ease, out, clamp01, W, H } from '../ink.js';
import { shadow, hand } from '../cast.js';
import { rain, roofs, sign } from '../props.js';
import { hid, blip, faded } from '../odd.js';
const S = Math.sin;

function street(P, o) {
  const C = P.C, off = o.off; P.fill('night'); P.brush(null, C.t('navy', 0.12), { n: 20, a: -0.25, len: 220, w: 22, alpha: 0.5, seed: 3, box: [0, 0, 400, 330] });
  roofs(P, 330, { seed: 21, s: 1.25, color: C.t('navy', 0.06), win: 'gold', lit: off ? 0 : 0.3 }); roofs(P, 402, { seed: 12, s: 1.35, color: C.t('navy', -0.35), win: 'gold', lit: off ? 0 : 0.22 });
  P.flat('-10,470! 410,452! 410,900! -10,900!', C.t('navy', -0.5)); P.flat('-10,470! 410,452! 410,494! -10,520!', C.t('stone', -0.45)); P.stroke('-10,520 200,506 410,494', 3.4);
  // Shelter: glass box, strip light, bench, somebody else's advert
  if (!off) { P.light('92,222! 318,214! 392,520! 60,540!', 0.17, C.t('gold', 0.5)); }
  P.shape('96,246! 306,238! 308,470! 98,482!', off ? C.t('navy', -0.25) : C.t('sage', 0.12), { ink: 3.6 }); if (!off) { P.flat('100,250! 304,242! 304,300! 100,340!', 'white', 0.45); P.dark('98,440! 308,428! 308,470! 98,482!', 0.35); }
  P.stroke('170,244 171,478', 3, 'ink', { flat: true }); P.stroke('240,242 241,474', 3, 'ink', { flat: true });
  P.shape('248,262! 300,260! 301,404! 249,408!', off ? C.t('gold', -0.7) : 'gold', { ink: 3 }); P.at(275, 330, 0.62, 0, () => { P.shape('0,-44 34,-6! 15,-6! 15,32! -15,32! -15,-6! -34,-6!', off ? C.t('red', -0.7) : 'red', { ink: 4 }); if (!off) { P.dot(-7, 6, 3.4, 'ink'); P.dot(7, 6, 3.4, 'ink'); P.stroke('-8,16 0,21 8,16', 3.4); } }); P.letters('more.', 275, 384, 21, off ? C.t('cream', -0.7) : 'ink'); 
  P.shape('112,428! 232,422! 234,434! 112,441!', off ? C.t('brown', -0.6) : 'red', { shade: [0, 4], ink: 3 }); P.stroke('126,440 126,472', 4, 'ink', { flat: true }); P.stroke('220,434 221,468', 4, 'ink', { flat: true });
  P.shape('78,214! 326,204! 330,236! 74,248!', off ? 'ink' : C.t('teal', -0.2), { shade: [0, 8], ink: 4 }); if (!off) P.flat('100,240! 300,232! 300,240! 100,249!', C.t('gold', 0.7)); P.shape('92,246! 100,246! 100,520! 92,522!', C.t('ink', 0.12), { ink: 2 }); P.shape('306,238! 314,238! 314,506! 306,507!', C.t('ink', 0.12), { ink: 2 });
  P.stroke('350,506 350,250', 6, 'ink', { flat: true }); P.shape('330,214! 372,212! 373,258! 331,260!', off ? C.t('red', -0.7) : 'red', { shade: 5, ink: 3.6 }); P.letters(o.odd === 'sign' ? '74' : '47', 351, 250, 34, off ? C.t('cream', -0.6) : 'cream', { weight: 900 }); 
  // Wet road, reflections, our own headlights
  if (!off) { if (!o.fair) for (let i = 0; i < 9; i++) P.flat(`${100 + i * 23},${536 + rnd(i) * 26} ${114 + i * 23},${538 + rnd(i) * 26} ${112 + i * 23},${570 + rnd(i + 4) * 70} ${102 + i * 23},${566 + rnd(i + 4) * 70}`, i > 5 && i < 8 ? 'gold' : C.t('sage', 0.2), 0.34); P.flat('60,900! 130,600 210,572 300,590 420,900!', C.t('gold', 0.4), 0.2); }
  // The advert, upside down in the wet. (Unless.)
  if (o.fair && !off) { P.flat('100,534 168,530 241,529 240,566 236,604 168,609 102,606 98,570', C.t('sage', 0.05), 0.5); P.flat('250,534 299,531 301,566 296,604 252,606 247,570', 'gold', 0.62); P.at(275, 567, [0.56, o.odd === 'advert' ? 0.56 : -0.56], 0, () => P.flat('0,-44 34,-6! 15,-6! 15,32! -15,32! -15,-6! -34,-6!', 'red', 0.8)); }
  P.brush('-10,520! 410,496! 410,900! -10,900!', C.t('sage', -0.1), { n: 26, a: -0.03, len: 110, w: 3.4, alpha: 0.3, seed: 8, box: [0, 530, 400, 200] });
}
function dash(P, o = {}) {
  const C = P.C; // windscreen pillars, dashboard, wheel, and the driver's two hands
  P.shape('-20,-40! 30,-40! 12,300 2,640! -20,640!', 'ink', { ink: 0 }); P.shape('420,-40! 384,-40! 396,320 402,640! 420,640!', 'ink', { ink: 0 }); P.shape('-20,-60! 420,-60! 420,52 300,40 200,37 100,40 -20,52!', 'ink', { ink: 0 }); P.stroke('8,54 100,44 200,41 300,44 392,54', 2.2, C.t('navy', 0.2));
  P.shape('-20,640 90,618 200,612 310,618 420,640! 420,1000! -20,1000!', C.t('navy', -0.45), { ink: 4 }); P.stroke('0,646 100,626 200,620 300,626 400,646', 3, C.t('navy', 0.3));
}
function wheel(P, t, o = {}) {
  const C = P.C, a = S(t * 0.9) * 0.05; P.at(200, 830, 1, a, () => { P.limb('-150,40 -138,-70 -70,-140 0,-156 70,-140 138,-70 150,40', [21, 21, 21], 'ink', { ink: 3, line: C.t('navy', 0.35) }); P.stroke('-120,-70 -64,-122 0,-138', 2.4, C.t('navy', 0.3));
    if (o.hands !== false) for (const k of [-1, 1]) { P.limb([k * 190, 120, k * 168, 30, k * 122, -74], [74, 62, 44], 'navy', { shade: 9, cut: true, ink: 3.6, line: C.ink }); P.limb([k * 134, -58, k * 120, -80], [48, 46], C.t('gold', -0.1), { cut: 2, ink: 3 }); P.at(k * 108, -100, [k * 1.5, 1.5], -0.9, () => { P.shape('-10,-14 8,-17 17,-8 17,9 8,16 -11,13', C.skinM, { shade: 4, ink: 2.6 }); for (const y of [-8, 0, 8]) P.stroke([4, y - 1, 16, y], 1.8); }); } });
}
function passenger(P, t) { // the pigeon on the dashboard, nodding
  const C = P.C, n = S(t * 3.1) * 2.4; P.dark('296,640 340,632 372,640 340,648', 0.4); P.shape('300,640 294,612 306,594 330,592 352,606 372,628 350,640', C.t('stone', 0.1), { shade: 6 }); P.stroke('320,618 340,614 358,626', 2.4); P.shape([302, 600 + n, 296, 578 + n, 306, 562 + n, 322, 562 + n, 330, 576 + n, 328, 600], C.t('stone', -0.1), { shade: 5 }); P.shape([297, 574 + n, 284, 579 + n, 298, 584 + n], 'gold', { ink: 2.4 }); P.dot(309, 574 + n, 3.4, 'gold'); P.dot(309, 574 + n, 1.8, 'ink'); P.shape([300, 562 + n, 300, 550 + n, 324, 549 + n, 325, 562 + n], 'red', { ink: 2.6 }); P.stroke([294, 563 + n, 312, 565 + n, 332, 562 + n], 3.6);
}
const wiperAt = a => [200 + Math.cos(a) * 262, 640 + S(a) * 262 * 1.9];
function wiper(P, a) { const x = 196, y = 634, L = 560, X = x + Math.cos(a) * L * 0.42, Y = y + S(a) * L * 0.86; P.stroke([x, y, lerp(x, X, 0.55), lerp(y, Y, 0.55)], 8, 'ink', { flat: true }); P.stroke([lerp(x, X, 0.4), lerp(y, Y, 0.4), X, Y], 6, 'ink', { flat: true }); P.stroke([lerp(x, X, 0.42) - 5, lerp(y, Y, 0.42), X - 5, Y], 2, P.C.t('sage', -0.2), { flat: true }); }
// The area of glass a wiper has just passed over
const swept = (a0, a1) => { const p = [196, 640]; for (let i = 0; i <= 12; i++) { const a = lerp(a0, a1, i / 12); p.push(196 + Math.cos(a) * 620, 640 + S(a) * 900); } return p; };
const L = -2.75, R = -0.35;

export default {
  'bus-stop': {
    bg(P, o) { street(P, o); },
    live(P, t, v, o) {
      const C = P.C, wk = v.wake || 0, see = hid(o, wk), dark = C.t('navy', -0.5); if (o.shadow !== false && !v.gone && see > 0) P.clip('98,246! 306,238! 420,470! 420,620! 40,620! 60,480!', () => { shadow(P, 206, 512, 0.62, { t, wake: Math.max(0, wk * 1.2 - 0.3), wave: v.reach || 0, solid: (0.5 + 0.38 * wk) * see, color: dark }); });
      if (o.odd === 'puddle') { shadow(P, 172, 528, 0.46, { t, solid: 0.5, stretch: -0.42, still: true, color: C.t('navy', -0.4), multiply: false }); for (let i = 0; i < 4; i++) P.stroke([112 + i * 9 + S(t * 1.1 + i) * 5, 542 + i * 15, 168 + S(t + i) * 4, 540 + i * 15, 226 - i * 6 + S(t * 0.9 + i * 2) * 5, 543 + i * 15], 2.4, C.t('sage', -0.12), { alpha: 0.42 }); }   // standing there. in the water only
      if (o.odd === 'breath') { const b = 0.5 + 0.5 * S(t * 1.25); P.g.save(); P.g.globalAlpha *= 0.3 + 0.35 * b; P.oval(134, 378, 24 + 4 * b, 20 + 3 * b, C.t('sage', 0.62), { ink: 0 }); P.g.restore(); P.letters('hi', 134, 387, 26, C.t('teal', 0.12), { alpha: 0.45 + 0.4 * b }); }
      const lap = (t * 1.7) % (Math.PI * 2); if (o.odd === 'wiper' && lap > 1.45 && lap < 2.6) P.clip('100,250! 247,244! 249,470! 100,480!', () => shadow(P, 250, 500, 0.53, { t, solid: 0.72, still: true, color: dark, multiply: false }));   // behind the advert
      const sp = 1 - 0.75 * wk; const up = o.odd === 'uprain'; P.clip(up ? '-10,40! 410,40! 410,640! -10,640! -10,470! 100,470! 170,470! 170,252! 100,252! 100,470! -10,470!' : '-10,40! 410,40! 410,640! -10,640!', () => rain(P, t, { n: 46, box: [0, 30, 400, 610], len: 30, speed: 1.5 * sp + 0.05, a: 0.5 })); if (up) P.clip('100,252! 170,250! 170,470! 100,474!', () => { const u = blip(t, 5.2, 2.2, 0.3) > 0; rain(P, u ? 900 - t : t, { n: 15, box: [96, 240, 70, 240], len: 26, speed: 1.5, a: 0.72, w: 2.2, slant: u ? -0.1 : 0.18, color: C.t('navy', 0.1) }); });
      const a = lerp(L, R, 0.5 - 0.5 * Math.cos(t * 1.7 * sp)); wiper(P, a);
    },
    fg(P, o) { dash(P); wheel(P, 0); P.at(o.fair ? 34 : 0, 0, 1, 0, () => passenger(P, 0)); },
    // Every pass of the wiper wipes away a bit more of what the feed painted.
    under(P, o) { street(P, Object.assign({}, o, { off: true })); P.light('-40,900! 60,560 200,512 340,560 440,900!', 0.2, P.C.t('gold', 0.3)); },
    reveal(P, t, k, v, o, S_) {
      const C = P.C, g = P.g, a1 = seg(k, 0.02, 0.24), a2 = seg(k, 0.3, 0.5), a3 = seg(k, 0.56, 0.76); let A = L;
      if (k < 0.24) A = lerp(L, R, ease(a1)); else if (k < 0.3) A = R; else if (k < 0.5) A = lerp(R, L, ease(a2)); else if (k < 0.56) A = L; else if (k < 0.76) A = lerp(L, R, ease(a3)); else A = R;
      const near = [[206, 512, 0.62], [204, 640, 1.18], [122, 712, 1.1]], who = i => { const [x, y, s] = near[i]; shadow(P, x, y, s, { t: t, wake: 1, solid: 0.97, multiply: false, wave: i === 2 ? 1 : 0, color: '#16141f' }); if (i === 2) smiley(P, seg(k, 0.62, 0.8), t); };
      const still = i => { S_.pic(P, 'under'); if (i > 0) P.wash('ink', 0.1 * i); who(i); rainStill(P, i); };
      S_.pic(P, 'bg'); shadow(P, 206, 512, 0.62, { t, wake: 1, solid: 0.8, color: C.t('navy', -0.5) }); rainStill(P, 0);
      if (k > 0.02) { a1 < 1 ? P.clip(swept(L, A), () => still(0)) : still(0); } if (k > 0.3) { a2 < 1 ? P.clip(swept(A, R), () => still(1)) : still(1); } if (k > 0.56) { a3 < 1 ? P.clip(swept(L, A), () => still(2)) : still(2); }
      if (k > 0.76) { const w = seg(k, 0.78, 0.96); P.flat('14,110 200,96 386,110 396,330 372,356 200,318 30,356 4,300', C.t('sage', 0.3), 0.16 * w); P.letters(v.word || 'FOLLOW\nME', 200, 178, 96, 'cream', { by: 'shadow', write: w, edge: 14, weight: 900, lead: 0.86 }); }
      if (k < 0.8) wiper(P, A); S_.pic(P, 'fg');
    },
  },
};
// It breathes on the glass, and draws on it with one finger. (See? Not scary.)
function smiley(P, k, t) {
  const C = P.C, w = C.t('cream', 0.1), q = (a, b) => clamp01((k - a) / (b - a)); if (k <= 0) return; P.g.save(); P.g.globalAlpha *= Math.min(1, k * 5); P.light('206,380 232,316 300,296 368,320 388,390 376,520 330,566 262,560 214,500', 0.34, C.t('sage', 0.5)); P.g.restore();
  const arc = (x, y, r, a, b, u, n = 18) => { const p = []; for (let i = 0; i <= n * u; i++) { const z = lerp(a, b, i / n); p.push(x + Math.cos(z) * r, y + S(z) * r * 1.04); } if (p.length > 3) { P.stroke(p, 15, C.t('navy', -0.35), { flat: true }); P.stroke(p, 9, w, { flat: true }); } };
  const x = 298, y = 392; arc(x, y, 58, -1.6, 4.78, q(0, 0.4)); if (k > 0.42) for (const d of [-20, 20]) { P.dot(x + d, y - 14, 8.4, C.t('navy', -0.35)); P.dot(x + d, y - 14, 5.6, w); } arc(x, y - 2, 32, 0.35, 2.8, q(0.5, 0.7), 10);
  const h = q(0.72, 0.9), j = S(t * 5) * 4; if (h > 0) for (const [W, c] of [[15, C.t('navy', -0.35)], [9, w]]) { P.stroke([250 + j, 512, lerp(250, 296, h) + j, 508, lerp(250, 346, h) + j, 512], W, c, { flat: true }); if (h === 1) P.stroke([326 + j, 490, true, 350 + j, 512, true, 328 + j, 536, true].reduce((r, v, i, l) => (i % 3 === 0 && r.push([l[i], l[i + 1], true]), r), []), W, c, { flat: true }); }
}
function rainStill(P, i) { rain(P, 0.37 + i * 0.1, { n: i > 1 ? 26 : 46, box: i > 1 ? [0, 300, 400, 340] : [0, 30, 400, 610], len: 7, w: 3, slant: 0.02, a: 0.5 }); }
