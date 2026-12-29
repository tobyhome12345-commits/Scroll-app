// Inside the 47, late.
import { lerp, rnd, seg, ease, poly, W, H, TAU } from '../ink.js';
import { marguerite, soup, shadow, pigeon, hand, nana } from '../cast.js';
import { roofs, rain, sign, phone, mug, gerald, steam, clock } from '../props.js';
import { there, faded } from '../odd.js';
import { phoneBack } from './found.js';
const S = Math.sin;
function win(P, x, y, w, h, t, o = {}) { const C = P.C; P.shape(poly(x - 8, y - 8, x + w + 8, y - 8, x + w + 8, y + h + 8, x - 8, y + h + 8), 'ink', { ink: 2 }); P.shape(poly(x, y, x + w, y, x + w, y + h, x, y + h), 'night', { ink: 2 }); P.clip(poly(x, y, x + w, y, x + w, y + h, x, y + h), () => { for (let i = 0; i < 5; i++) { const q = ((t * 46 + i * 130) % 650) - 120, X = x + w - q * (w / 200); P.shape(poly(X, y + h, X, y + h * (0.3 + 0.4 * rnd(i)), X + 50, y + h * (0.3 + 0.4 * rnd(i)), X + 50, y + h), C.t('navy', -0.1), { ink: 1.8 }); P.flat(poly(X + 10, y + h * 0.72, X + 20, y + h * 0.72, X + 20, y + h * 0.84, X + 10, y + h * 0.84), 'gold'); } const L = x + w - ((t * 150) % 520 - 60) * (w / 200); P.flat([L - 10, y - 10, L + 10, y - 10, L - 6, y + h + 10, L - 34, y + h + 10], C.t('gold', 0.4), 0.55); rain(P, t, { n: 16, box: [x, y, w, h], len: 16, speed: 1.6, slant: 0.7, a: 0.6 }); }); P.light(poly(x + 6, y, x + w * 0.3, y, x + w * 0.1, y + h, x + 0, y + h), 0.1, 'white'); }
function saloon(P, o = {}) {
  const C = P.C; P.fill(C.t('teal', -0.15)); P.shape(poly(-10, 60, 410, 60, 410, 128, -10, 132), C.t('cream', -0.08), { ink: 3.4 }); for (let i = 0; i < 3; i++) P.shape(poly(20 + i * 134, 76, 116 + i * 134, 76, 114 + i * 134, 110, 22 + i * 134, 110), [C.t('red', 0), 'gold', C.t('sage', 0)][i], { ink: 2.6 }); P.letters('HOLD ON\nTIGHT', 68, 92, 15, 'cream', { neat: true, lead: 1 }); P.letters('DOZE & YOU\'LL\nMISS IT', 202, 92, 15, 'ink', { neat: true, lead: 1 }); P.letters('LOST A HOODIE?\nASK DRIVER', 336, 92, 13.5, 'ink', { neat: true, lead: 1 }); P.flat(poly(-10, 0, 410, 0, 410, 60, -10, 60), C.t('teal', -0.4)); for (const x of [92, 306]) P.flat(poly(x - 50, 22, x + 50, 22, x + 46, 42, x - 46, 42), C.t('gold', 0.65));
  P.flat(poly(-10, 392, 410, 388, 410, 640, -10, 644), C.t('teal', -0.3)); P.stroke('-10,392 200,390 410,388', 3.4); P.flat(poly(-10, 640, 410, 636, 410, 900, -10, 900), C.t('stone', -0.4)); P.brush(poly(-10, 640, 410, 636, 410, 900, -10, 900), C.t('stone', -0.2), { n: 14, len: 200, w: 4, alpha: 0.5, box: [0, 660, 400, 200] });
}
function seat(P, x, y, s, back = 200) { const C = P.C; P.at(x, y, s, 0, () => { P.shape([-62, 0, -66, -back + 20, -52, -back, 52, -back, 66, -back + 20, 62, 0], 'red', { shade: 9, ink: 4 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) P.at(-34 + c * 34, -back + 34 + r * 36, 1, 0, () => { P.stroke('-7,-6 7,6', 3, 'gold'); P.stroke('7,-6 -7,6', 3, C.t('red', -0.4)); }); P.shape([-46, -back + 4, -44, -back - 16, 44, -back - 16, 46, -back + 4], C.t('ink', 0.1), { ink: 3 }); }); }
function rail(P, t, up) { const C = P.C; P.limb('-10,176 410,170', [8, 8], 'gold', { ink: 2.6 }); for (const x of [44, 130, 268, 352]) { const a = S(t * 2.1 + x) * 0.16; P.at(x, 174, [1, x === up ? -1 : 1], a, () => { P.limb('0,0 0,46', [5, 5], C.t('ink', 0.2), { ink: 2 }); P.pen(P.line('-14,60 0,46 14,60 12,76 -12,76', true), 6, 'ink'); P.pen(P.line('-14,60 0,46 14,60 12,76 -12,76', true), 3, P.C.cream); }); } }

// The lost phone, on the desk, buzzing itself sideways.
function ringing(P, t) {
  const C = P.C, b = t % 1.8 < 0.7 ? S(t * 80) * 2.6 : 0, x = 200 + b + S(t * 0.4) * 4; P.at(x, 520, 1, 0.05, () => { phoneBack(P, 0, 0, 0.7, 1.44, { lemon: false, hush: 1 }); }); if (b) for (const s of [-1, 1]) for (const i of [0, 1, 2]) P.stroke([x + s * (124 + i * 15), 498 - i * 8, x + s * (132 + i * 17), 520, x + s * (124 + i * 15), 542 + i * 8], 5, 'gold', { flat: true });
  P.at(330, 548, 1, 0.06, () => { P.shape(poly(-48, -40, 46, -44, 50, 34, -46, 38), 'cream', { ink: 3, shade: 4 }); P.letters('FOUND ON\nTHE PIER', 0, -6, 23, 'red', { weight: 900 }); });
}

export default {
  // "forty minutes late. on purpose. listen to the rain."
  'night-bus': {
    bg(P, o) { saloon(P); },
    live(P, t, v, o) { const C = P.C, j = S(t * 7) * 0.8, hi = there(o, v); win(P, 26, 206, 350, 166, t); if (hi) faded(P, hi, () => shadow(P, 330, 634, 0.86, { t, wake: v.wake || 0, wave: v.reach || 0, solid: 0.5 + 0.4 * (v.wake || 0), color: C.t('navy', -0.5) })); rail(P, t, o.odd === 'strap' ? 268 : 0); marguerite(P, 200, 440 + j, 1.08, { t, mood: o.mood || 'dry', look: [S(t * 0.6) * 2, 0], armsFront: () => { P.limb([-92, 70, -104, 140, -52, 166], [52, 46, 36], 'navy', { shade: 9, dark: 0.45 }); P.limb([92, 70, 104, 140, 52, 166], [52, 46, 36], 'navy', { shade: 9, dark: 0.45 }); mug(P, 0, 176, 1.25, { color: 'gold', chip: false, mark: '47' }); hand(P, -34, 152, 0.1, C.skinM, 'hold', 1.2); P.at(34, 152, [-1.2, 1.2], -0.1, () => hand(P, 0, 0, 0, C.skinM, 'hold', 1)); } }); steam(P, 200, 578, t, { n: 2, h: 66, gap: 16, w: 6 }); },
    fg(P, o) { const C = P.C; P.shape(poly(22, 640, 380, 632, 386, 900, 16, 900), C.t('teal', -0.35), { shade: [0, 8], ink: 4 }); P.shape(poly(10, 628, 392, 620, 394, 644, 8, 652), 'gold', { shade: [0, 4], ink: 3.6 }); sign(P, 150, 660, 206, 34, 'PLEASE DO CHAT TO THE DRIVER', 17, { bg: 'cream', color: 'ink', tilt: -0.02 }); seat(P, 60, 940, 1.35, 150); seat(P, 334, 940, 1.35, 150); pigeon(P, 338, 624, 0.9, { still: true, hat: true }); },
  },
  // A very sad box of things nobody came back for.
  'bus-lost': {
    bg(P, o) { saloon(P); const C = P.C; P.dark('40,640 200,612 370,632 380,690 36,700', 0.35); },
    live(P, t, v, o) { const C = P.C; win(P, 26, 206, 350, 150, t); rail(P, t); if (o.phone) return ringing(P, t); P.at(118, 510, 1, -0.05, () => { P.shape('-60,90 -66,-6 -28,-50 26,-52 62,-4 58,90', 'navy', { shade: 9, dark: 0.45 }); P.shape('-36,-36 -38,-74 0,-94 36,-74 34,-36 0,-20', 'navy', { shade: 6, dark: 0.45 }); P.shape('-22,-40 -22,-68 0,-78 22,-68 22,-40 0,-32', C.t('navy', -0.6), { ink: 2 }); P.stroke('-10,-26 -12,14', 3, 'cream'); P.stroke('10,-26 14,44', 3, 'cream'); }); P.at(248, 548, 1, 0.12 + S(t * 1.7) * 0.02, () => { P.limb('0,60 0,-110', [6, 6], 'brown', { ink: 2.4 }); P.shape('-16,-104 -26,-10 0,14 26,-10 16,-104 0,-116', 'red', { shade: 6 }); P.pen(P.line('-6,-110 -6,-128 8,-132 14,-120', false), 6, 'ink'); }); P.at(190, 570, 0.86, -0.12, () => phoneDown(P)); gerald(P, 316, 604, 0.8, { t, droop: 0.4, pot: 'gold' }); },
    fg(P, o) { const C = P.C; P.shape(poly(34, 588, 372, 580, 356, 748, 50, 756), C.t('brown', 0.35), { shade: 12, ink: 4 }); P.shape(poly(34, 588, 372, 580, 380, 606, 26, 614), C.t('brown', 0.45), { shade: 4, ink: 3.4 }); P.letters('LOST & FOUND', 204, 662, 43, 'ink', { weight: 900 }); P.letters('(MOSTLY LOST)', 204, 694, 22, C.t('red', -0.1)); P.stroke('126,520 132,540', 2.4); if (o.phone) return; P.shape(poly(92, 540, 170, 534, 173, 580, 95, 586), 'cream', { ink: 3, shade: 3 }); P.letters(o.fair ? 'FOUND\nTUESDAY' : 'FOUND\nNEXT TUES', 133, 557, 17, 'red', { neat: true, tilt: -0.07, lead: 1.02 }); },
  },
  // Nobody's on it. Somebody pressed the bell.
  'bus-empty': {
    bg(P, o) { saloon(P); P.wash('navy', 0.25); },
    live(P, t, v, o) { const C = P.C, on = (t * 0.45) % 1 < 0.55; win(P, 26, 206, 350, 166, t); rail(P, t); P.shape(poly(128, 134, 272, 132, 272, 164, 128, 166), 'ink', { ink: 3 }); if (on) P.letters('STOPPING', 200, 159, 25, 'red', { neat: true }); else P.letters('STOPPING', 200, 159, 25, C.t('red', -0.75), { neat: true }); shadow(P, 288, 636, 0.62, { t, wake: 0.35 + 0.35 * S(t * 0.8), solid: 0.36, wave: 0 }); P.flat('40,900! 130,640 270,640 380,900!', C.t('gold', 0.4), 0.1 + 0.05 * S(t * 3)); },
    fg(P, o) { seat(P, 58, 860, 1.3, 210); seat(P, 214, 900, 1.3, 200); seat(P, 372, 860, 1.3, 210); const C = P.C; P.limb('142,900 142,120', [10, 10], 'gold', { ink: 3 }); P.shape(poly(128, 470, 156, 470, 156, 512, 128, 512), 'red', { shade: 4 }); P.letters('STOP', 142, 497, 14, 'cream', { neat: true }); },
  },
};
function phoneDown(P) { P.shape('-24,-46 -18,-52 18,-52 24,-46 24,46 18,52 -18,52 -24,46', 'ink', { ink: 2.6 }); P.dot(-13, -40, 4, P.C.t('ink', 0.35)); P.stroke('-16,-10 -2,2 -10,14 6,26', 1.8, P.C.t('ink', 0.5)); }
