// The harbour, the lighthouse and the beach.
import { lerp, rnd, seg, ease, out, W, H, TAU, clamp01, poly } from '../ink.js';
import { pigeon, shadow, walker, hand, marguerite, soup, dez, nana, seagull } from '../cast.js';
import { cloud, roofs, rain, sign, phone, steam } from '../props.js';
import { hid, blip, faded, there } from '../odd.js';
import { shift } from '../paper.js';
import { held } from '../rips.js';
import { carved } from '../words2.js';
// A bare foot. left = big toe on the right.
function foot(P, x, y, s, a, left, o = {}) { const C = P.C, c = o.color || C.t('brown', 0.32), ln = o.line || C.t('brown', 0); P.at(x, y, [left ? s : -s, s], a, () => { P.g.save(); P.g.globalAlpha *= o.a === undefined ? 1 : o.a; P.shape('-8,4 -11,-8 -8,-21 1,-27 10,-19 10,-6 6,5', c, { ink: 2, line: ln }); P.shape('-6,11 6,11 7,21 0,26 -6,21', c, { ink: 2, line: ln }); for (const y of [-18, -11, -4]) P.stroke([-6, y, 6, y + 1], 1.8, ln); P.g.restore(); }); }
const S = Math.sin;

function sea(P, y0, y1, c, o = {}) { const C = P.C; P.flat(`-10,${y0}! 410,${y0 - 1}! 410,${y1}! -10,${y1}!`, c); P.brush(`-10,${y0}! 410,${y0}! 410,${y1}! -10,${y1}!`, o.light || C.t(c, 0.22), { n: 30, len: 70, w: 4, alpha: 0.6, seed: 5, box: [0, y0 + 4, 400, y1 - y0], bend: 3 }); }
function glints(P, t, y0, y1, x, w, c, n = 14) { for (let i = 0; i < n; i++) { const u = i / n, y = lerp(y0 + 4, y1, u * u), W2 = (6 + 30 * u) * (0.5 + 0.5 * S(t * 2 + i * 2.1)); P.stroke([x - W2 + S(i * 5) * w * u, y, x + W2 + S(i * 5) * w * u, y], 2 + 3 * u, c); } }
function boat(P, x, y, s, c, t = 0, name) { const C = P.C; P.at(x, y + S(t * 1.2 + x) * 2, s, S(t * 1.1 + x) * 0.03, () => { P.limb('0,-20 0,-110', [6, 4], 'brown', { ink: 2.4 }); P.shape('6,-108! 54,-34! 6,-30!', 'cream', { shade: 5 }); P.shape('-6,-94! -38,-36! -6,-32!', C.t('cream', -0.05), { shade: 4 }); P.shape('-64,-22! 66,-24! 48,8 -44,10', c, { shade: 7 }); P.stroke('-60,-12 58,-14', 3, 'cream', { flat: true }); if (name) P.letters(name, 0, 4, 12, 'cream', { neat: true }); }); }
function lighthouse(P, x, y, s, lit) { const C = P.C; P.at(x, y, s, 0, () => { P.shape('-30,0! -19,-150! 19,-150! 30,0!', 'cream', { shade: 9 }); for (const [a, b] of [[-10, -42], [-74, -106]]) { const w = q => 30 + q * 0.073; P.flat(poly(-w(a), a, w(a), a, w(b), b, -w(b), b), 'red'); P.flat(poly(w(a) - 12, a, w(a), a, w(b), b, w(b) - 9, b), C.t('red', -0.25)); } P.pen(P.line('-30,0! -19,-150! 19,-150! 30,0!', true), 3.4); P.shape('-26,-150! 26,-150! 26,-159! -26,-159!', 'ink', { ink: 1 }); P.shape('-14,-159! 14,-159! 14,-184! -14,-184!', lit ? C.t('gold', 0.4) : C.t('sage', 0.3), { ink: 2.6 }); P.shape('-20,-184! 0,-206! 20,-184!', 'red', { shade: 3 }); P.shape('-7,0! -7,-20 0,-25 7,-20 7,0!', 'navy', { ink: 2.2 }); P.oval(0, -58, 4.6, 5.4, 'navy', { ink: 2 }); }); }

// A gull. Has facts. Is standing on somebody's phone.
function gull(P, x, y, s, t) { const C = P.C; P.at(x, y, s, 0, () => {
    P.at(4, -3, 0.62, Math.PI / 2 - 0.02, () => { P.shape('-16,-52 -12,-60 12,-60 16,-52 16,52 12,60 -12,60 -16,52', 'ink', { ink: 3 }); }); P.stroke('-26,-9 34,-10', 2.4, C.t('gold', 0.3), { flat: true }); P.stroke('20,-14 26,-8 22,-5', 1.8, 'cream');
    }); seagull(P, x, y, s, t); }

// The same gull, off duty. Head tucked in, one leg up.
function gullNap(P, x, y, s, t) {
  const C = P.C, b = S(t * 1.1) * 1.6; P.at(x, y, s, S(t * 0.5) * 0.02, () => {
    P.limb('4,-34 4,-3', [5.4, 5], 'gold', { ink: 2 }); P.shape('-7,1 4,-6 17,1 6,-1', 'gold', { ink: 2 });
    P.shape([-46, -46, -36, -78 - b, -8, -92 - b, 24, -90 - b, 46, -68, 40, -42, 8, -30, -24, -34], 'white', { shade: 9, dark: 0.3, ink: 3 }); P.shape('16,-66 14,-88 26,-102 44,-102 56,-88 54,-68 38,-58', 'white', { shade: 5, dark: 0.25, ink: 3 }); P.stroke('32,-84 39,-80 46,-84', 2.6);
    P.shape([-88, -36, -60, -60, -28, -80 - b, 10, -82 - b, 34, -70, 30, -50, -6, -40, -42, -36], C.t('stone', 0.42), { shade: 6, ink: 3 }); P.shape('-88,-36 -62,-52 -46,-46 -58,-36', 'ink', { ink: 2 }); P.stroke('-28,-56 -6,-52 12,-58', 1.8, C.t('stone', 0)); P.shape('26,-66 38,-70 42,-64 32,-58', 'gold', { ink: 2.2 });
  }); const u = (t * 0.28) % 1; P.letters('z', x + 46 + u * 20, y - 96 - u * 56, 20 + u * 16, 'cream', { alpha: S(u * Math.PI), edge: 5 });
}

// A phone lying in the sand, screen up. Deeper than it looks.
function sunk(P, x, y, s, t, on = 0) {
  const C = P.C; P.at(x, y, [s, s * 0.5], 0.04, () => { P.dark(poly(-62, -108, 84, -112, 90, 124, -56, 126), 0.3); P.shape('-72,-104 -60,-116 60,-116 72,-104 72,104 60,116 -60,116 -72,104', 'ink', { ink: 4 }); const d = poly(-60, -100, 60, -102, 61, 100, -61, 101); P.shape(d, C.t('gold', 0.3), { ink: 0 }); P.clip(d, () => { for (let i = 0; i < 4; i++) { const r = ((t * (0.3 + on * 0.5) + i / 4) % 1) * 96; P.pen(P.line([-r, 0, 0, -r, r, 0, 0, r], true), 6, C.t(i % 2 ? 'cream' : 'red', 0.2)); } }); });
}
const above = (P, y, fn) => P.clip(poly(-40, -60, 440, -60, 440, y, -40, y), fn);
// What happened on the beach. u: 0 nobody, 0.42 it won't let go of your hands, 0.5 it's halfway, 0.75 gone. The phone's still there.
function walked(P, t, v) {
  const C = P.C, u = v.u === undefined ? (t / 6) % 1 : v.u, n = 6, at = i => [206 + (i % 2 ? 24 : -22) * (1.15 - i * 0.075) - i * 2, 726 - i * 32], s = i => 1.15 - i * 0.075, walk = seg(u, 0.05, 0.4) * n, gone = seg(u, 0.84, 0.98), X = 196, Q = 478;
  for (let i = 0; i < n; i++) if (i < walk) { const [x, Y] = at(i); foot(P, x, Y, s(i), i % 2 ? 0.12 : -0.08, !(i % 2), { a: 1 - clamp01(gone * 3 - i * 0.1) }); }
  const grab = seg(u, 0.42, 0.475), drag = ease(seg(u, 0.56, 0.74)), z = lerp(1.1, 0.8, seg(u, 0.05, 0.42)), Y = lerp(745, Q + 12, ease(seg(u, 0.05, 0.42))) + drag * 230, drop = seg(u, 0.4, 0.44), shut = ease(seg(u, 0.76, 0.84)); if (drop > 0) sunk(P, X + shut * 6, lerp(Y - 190 * z, Q, drop * drop), lerp(0.3, 0.92, drop) * (1 - 0.62 * shut), t, grab * (1 - shut));
  const him = () => walker(P, X, Y - (u < 0.4 ? Math.abs(S(walk * Math.PI)) * 6 : 0), z, { t, step: u > 0.05 && u < 0.4 ? S(walk * Math.PI) : 0, up: grab * (0.94 + 0.06 * S(t * 9)), dark: seg(u, 0.44, 0.58), lean: S(walk * Math.PI) * 0.03 }); if (u > 0.05 && drag < 1) { drag > 0 ? above(P, Q + 8, him) : him(); }
  // Two big fluffy arms, out of the screen.
  if (grab > 0 && u < 0.78) { const arms = () => { for (const sd of [-1, 1]) { const g = ease(grab), hx = X + sd * lerp(46, 27, g), hy = lerp(Q + 40, Y - 172 * z, g); P.limb([X + sd * 40, Q + 26, X + sd * (92 - 20 * drag), Math.min(Q + 20, lerp(Q, hy + 34, g)), hx, hy], [36, 36, 32], C.t('gold', -0.06), { ink: 3.6, shade: 6 }); P.at(hx, hy, [sd, 1], 0, () => { P.oval(0, 0, 24, 21, C.t('gold', 0), { ink: 3.4, shade: 4 }); for (const j of [-1, 0, 1]) P.dot(-15, j * 10, 4.4, C.t('red', 0.25)); }); } }; above(P, Q + 16, arms); }
}

const star = P => { const d = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, r = i % 2 ? 8.5 : 23; d.push([Math.cos(a) * r, S(a) * r, false]); } P.shape(d, 'red', { ink: 3, shade: 4 }); for (let i = 0; i < 5; i++) for (const r of [5, 11, 16]) P.dot(Math.cos(i * 1.257 - 1.57) * r, S(i * 1.257 - 1.57) * r, 1.6, 'cream'); };
const shell = (P, c) => { P.shape('-20,8 -22,-6 -12,-19 0,-23 12,-19 22,-6 20,8 7,13! 5,20! -5,20! -7,13!', c, { ink: 3, shade: 4 }); for (const x of [-12, -4, 4, 12]) P.stroke([x * 0.35, 13, x, -15 + Math.abs(x) * 0.5], 2, P.C.t(c, -0.28), { flat: true }); };
const crab = (P, t) => { const C = P.C, w = P.still ? 0 : S(t * 3) * 0.16, sd = P.still ? 0 : Math.round(S(t * 0.8) * 3) * 2; P.at(sd, 0, 1, 0, () => { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) P.stroke([s * 13, 3 + i * 2, s * (24 + i), 2 + i * 6, s * (26 + i * 2), 9 + i * 6], 3.4, 'ink'); P.at(s * 17, -5, 1, s * (0.2 + w), () => { P.stroke([0, 0, s * 8, -11], 5, 'ink'); P.shape([s * 4, -12, s * 2, -24, s * 9, -29, s * 9, -20, s * 17, -25, s * 17, -14, s * 10, -9], 'red', { ink: 2.6 }); }); P.stroke([s * 5, -9, s * 6, -17], 2.6); P.dot(s * 6, -19, 4.6, 'ink'); P.dot(s * 6, -19, 3.2, 'cream'); P.dot(s * 6 - 1, -18, 1.6, 'ink'); } P.shape('-20,2 -14,-10 0,-13 14,-10 20,2 11,11 -11,11', 'red', { ink: 3, shade: 4 }); P.stroke([-5, 3, 0, 5, 5, 3], 2); }); };

export default {
  'harbour-dusk': {
    bg(P, o) {
      const C = P.C, day = o.time === 'day', sky = day ? C.t('sage', 0.4) : C.t('pink', 0.12); P.fill(sky); if (!day) { P.flat('-10,-60! 410,-60! 410,170 300,190 180,160 80,186 -10,170', C.t('red', 0.28)); P.flat('-10,-60! 410,-60! 410,90 280,112 150,84 -10,110', C.t('brown', 0.18)); P.flat('-10,280 120,262 260,276 410,262 410,420! -10,420!', C.t('gold', 0.42)); } P.brush(null, C.t(day ? 'cream' : 'gold', 0.3), { n: 18, len: 230, w: 13, alpha: 0.45, seed: 11, box: [0, 80, 400, 270], bend: 12 });
      if (!day) { P.oval(140, 384, 56, 56, C.t('gold', 0.2), { ink: 0 }); } else { if (o.odd !== 'sun') P.oval(300, 170, 34, 34, 'gold', { ink: 0 }); cloud(P, 110, 178, 1); cloud(P, 218, 256, 0.6); }
      sea(P, 392, 900, day ? C.t('teal', 0.14) : C.t('teal', -0.25), { light: day ? C.t('sage', 0.4) : C.t('red', 0.2) }); P.flat('252,398 300,372 410,360 410,410! 250,404!', day ? C.t('teal', -0.35) : 'navy'); lighthouse(P, 330, 372, 0.92, !day); if (day && o.odd === 'sun') P.oval(312, 226, 34, 34, 'gold', { ink: 0 }); roofs(P, 392, { seed: 5, s: 0.5, x0: -20, x1: 82, color: day ? 'red' : C.t('navy', 0.08), win: 'gold', lit: day ? 0 : 0.6 });
    },
    live(P, t, v, o) {
      const C = P.C, day = o.time === 'day'; if (!day) { P.g.save(); P.g.globalAlpha *= 0.22 + 0.1 * S(t * 0.9); P.flat(`326,205! 326,214! -40,${250 + S(t * 0.7) * 50}! -40,${150 + S(t * 0.7) * 50}!`, C.t('gold', 0.6)); P.g.restore(); } glints(P, t, 396, 600, day ? 300 : 140, 60, C.t('gold', day ? 0.7 : 0.35)); boat(P, 236, 468, 0.62, 'teal', t); boat(P, 94, 540, 1, 'red', t + 1, 'SOUP II');
      for (let i = 0; i < 3; i++) { const x = (t * 11 + i * 130) % 480 - 40, y = 190 + i * 34 + S(t + i) * 8, w = S(t * 5 + i * 2) * 8; P.stroke([x - 17, y - w, x - 6, y - 5, x, y, x + 6, y - 5, x + 17, y - w], 3); }
      const hi = there(o, v); if (hi) faded(P, hi, () => shadow(P, 292, 690, 0.8, { t, wake: v.wake || 0, wave: v.reach || 0, solid: 0.4 + 0.42 * (v.wake || 0), stretch: 0.98 }));
    },
    fg(P, o) {
      const C = P.C; for (const x of [30, 200, 366]) P.shape(`${x - 13},900! ${x - 11},616 ${x + 12},616 ${x + 14},900!`, 'brown', { shade: 6, ink: 3.6 }); P.shape('-10,644! 410,636! 410,690! -10,698!', 'wood', { shade: [0, 8], ink: 4 }); for (let i = 1; i < 9; i++) P.stroke([i * 46, 640, i * 46 - 3, 694], 2); P.shape('-10,694! 410,686! 410,712! -10,720!', C.t('brown', -0.25), { ink: 3.4 }); P.flat('-10,718! 410,710! 410,900! -10,900!', 'navy', 0.5); for (let i = 0; i < 9; i++) P.stroke([20 + rnd(i) * 320, 736 + i * 17, 60 + rnd(i) * 320 + rnd(i * 3) * 40, 735 + i * 17], 3, C.t('teal', o.time === 'day' ? 0.12 : -0.05), { flat: true });
      P.at(312, 640, 1, 0, () => { P.shape('-26,-4 -32,-22 -18,-32 18,-32 32,-22 26,-4', 'navy', { shade: 4, dark: 0.45 }); P.shape('-27,-2 -27,-11 0,-15 27,-11 27,-2 0,-6', 'gold', { ink: 2.2 }); P.shape('-34,2 -24,-5 0,-8 24,-5 6,4', 'ink', { ink: 2 }); P.oval(0, -23, 4.6, 4.2, 'red', { ink: 1.8 }); }); if (!o.who || o.odd) { pigeon(P, 78, 642, 0.86, { still: true, hat: true, flip: true }); P.at(140, 640, 1, 0, () => { P.shape('-20,0! -24,-26! 24,-28! 20,0!', 'cream', { shade: 4 }); P.letters('CHIPS', 0, -8, 13, 'red'); for (const k of [-13, -4, 5, 13]) P.limb([k, -26, k + 2, -40], [6, 6], 'gold', { ink: 2 }); }); }
    },
  },
  // The last ever gull fact.
  'gull-goodbye': {
    bg(P, o) { const C = P.C; P.fill(C.t('gold', 0.55)); P.flat('-10,-60! 410,-60! 410,150 300,176 150,146 -10,180', C.t('pink', 0.1)); P.brush(null, C.t('cream', 0), { n: 16, len: 230, w: 13, alpha: 0.5, seed: 21, box: [0, 80, 400, 250], bend: 12 }); P.oval(86, 330, 46, 46, C.t('gold', 0.05), { ink: 0 }); sea(P, 392, 900, C.t('teal', 0.05), { light: C.t('gold', 0.5) }); P.flat('252,398 300,372 410,360 410,410! 250,404!', C.t('teal', -0.35)); lighthouse(P, 344, 372, 0.92, false); roofs(P, 392, { seed: 5, s: 0.42, x0: -20, x1: 70, color: 'pink', win: 'cream', lit: 0.4 }); },
    live(P, t, v, o) {
      const C = P.C; glints(P, t, 396, 640, 90, 60, C.t('gold', 0.6)); boat(P, 316, 476, 0.72, 'gold', t);
      for (let i = 0; i < 4; i++) { const u = (t * 0.06 + i * 0.27) % 1, x = lerp(60 + i * 20, 430, u), y = 300 - u * 190 + S(t * 1.3 + i * 2) * 8, z = lerp(1.05, 0.4, u), f = S(t * 7 + i * 2) * 15; P.at(x, y, z, -0.15, () => { P.shape([-2, -4, -16, -20 - f, -40, -24 - f * 1.5, -14, 2], C.t('stone', 0.45), { ink: 2.8 }); P.shape('-20,4 -4,-7 18,-7 28,0 12,8 -8,9', 'white', { ink: 2.8, shade: 3 }); P.shape([2, -3, 2, -22 - f, -14, -34 - f * 1.5, 14, -2], C.t('stone', 0.3), { ink: 2.8 }); P.flat('28,-3 39,1 28,4', 'gold'); }); }
      gull(P, 168, 640, 1.62, t);
    },
    fg(P, o) {
      const C = P.C; for (const x of [40, 356]) P.shape(poly(x - 15, 900, x - 13, 600, x + 14, 598, x + 16, 900), 'brown', { shade: 6, ink: 3.6 }); P.shape(poly(-10, 640, 410, 632, 410, 694, -10, 702), 'wood', { shade: [0, 8], ink: 4 }); for (let i = 1; i < 9; i++) P.stroke([i * 46, 638, i * 46 - 3, 698], 2); P.flat(poly(-10, 702, 410, 694, 410, 900, -10, 900), 'navy', 0.55);
      P.at(322, 634, 1.2, 0.04, () => { P.shape('-20,0! -24,-26! 24,-28! 20,0!', 'cream', { shade: 4 }); P.letters('CHIPS', 0, -8, 13, 'red'); P.limb('12,-26 15,-36', [6, 6], 'gold', { ink: 2 }); });
    },
  },
  lighthouse: {
    bg(P, o) { const C = P.C; P.fill('night'); P.brush(null, C.t('navy', 0.16), { n: 22, len: 240, w: 26, alpha: 0.5, seed: 6, a: -0.1, box: [0, 0, 400, 420] }); for (let i = 0; i < 34; i++) P.dot(rnd(i) * 400, 40 + rnd(i * 3) * 330, 0.9 + rnd(i * 5) * 1.3, 'cream'); P.oval(74, 168, 26, 26, 'cream', { ink: 0 }); P.oval(86, 160, 24, 24, 'night', { ink: 0 }); sea(P, 430, 900, C.t('teal', -0.55), { light: C.t('teal', -0.2) }); P.shape('120,470 150,430 196,408 262,404 318,424 372,470 380,506 110,510', 'ink', { ink: 3, line: C.t('navy', 0.25) }); P.brush('130,466 160,432 200,412 262,408 316,428 366,470', C.t('navy', 0.25), { n: 14, len: 40, w: 4, a: -0.5, alpha: 0.7, box: [130, 410, 230, 80] }); lighthouse(P, 242, 420, 1.36, true); P.shape('278,430! 278,398! 298,380! 320,398! 320,432!', 'red', { shade: 5 }); P.flat('290,410! 302,410! 302,424! 290,424!', 'gold'); },
    live(P, t, v, o) { const C = P.C, a = t * 0.8, k = Math.cos(a), sx = S(a); P.g.save(); P.g.globalAlpha *= 0.34 * (0.35 + 0.65 * Math.abs(sx)); P.flat([242, 180, 242 + sx * 420, 168 - 46 * Math.abs(sx) - 14, 242 + sx * 420, 208 + 46 * Math.abs(sx)], C.t('gold', 0.6)); P.g.restore(); if (k > 0) { P.g.save(); P.g.globalAlpha *= k * 0.6; P.dot(242, 187, 20 + 26 * k, C.t('gold', 0.6)); P.g.restore(); } P.dot(242, 187, 7, 'white'); const wave = (y, c, sp, h) => { const p = [-20, 900]; for (let x = -20; x <= 430; x += 25) p.push(x, y + S(x * 0.03 + t * sp) * h + S(x * 0.07 - t) * h * 0.4); p.push(430, 900); P.shape(p, c, { ink: 2.8, line: C.t('sage', -0.2) }); }; wave(526, C.t('teal', -0.5), 0.9, 8); boat(P, 92, 560, 0.7, 'gold', t); wave(572, C.t('teal', -0.6), 1.2, 11); wave(640, C.t('navy', -0.45), 1.5, 14); if (o.odd !== 'perch') { P.limb('322,800 320,672', [38, 34], C.t('brown', -0.3), { ink: 3.6, shade: 6 }); P.oval(320, 666, 21, 8, C.t('brown', -0.05), { ink: 3 }); for (const y of [708, 718]) P.stroke([302, y - 3, 321, y + 2, 342, y - 3], 5, C.t('gold', -0.2), { flat: true }); } gullNap(P, 320, 664, 0.86, t); const hi = there(o, v); if (hi) faded(P, hi, () => shadow(P, 130, 720, 0.8, { t, wake: v.wake || 0, wave: v.reach || 0, solid: 0.6 + 0.35 * (v.wake || 0), color: C.t('navy', -0.6) })); },
    fg(P, o) { const C = P.C; P.shape('-20,760 60,716 120,740 190,716 260,744 340,712 420,742 420,900! -20,900!', 'ink', { ink: 3, line: C.t('navy', 0.25) }); P.brush('-20,760 60,716 120,740 190,716 260,744 340,712 420,742 420,900! -20,900!', C.t('navy', 0.18), { n: 24, len: 50, w: 4, a: -0.4, alpha: 0.7, box: [0, 730, 400, 90] }); },
  },
  // Follow the footprints. They stop. Then the tide comes in and writes.
  'beach-prints': {
    bg(P, o) {
      const C = P.C; P.fill(C.t('sage', 0.5)); P.brush(null, C.t('cream', 0.2), { n: 16, len: 220, w: 22, alpha: 0.6, seed: 9, box: [0, 60, 400, 180] }); cloud(P, 290, 168, 1.1); cloud(P, 112, 210, 0.7); sea(P, 250, 380, C.t('teal', 0.05)); lighthouse(P, 58, 256, 0.6, false); P.flat('10,258 58,246 120,258', C.t('teal', -0.35)); P.flat('-10,350! 410,350! 410,900! -10,900!', C.t('gold', 0.42)); P.brush('-10,360! 410,360! 410,900! -10,900!', C.t('gold', 0.18), { n: 40, len: 120, w: 5, alpha: 0.5, box: [0, 390, 400, 440], bend: 10 }); for (let i = 0; i < 40; i++) P.dot(rnd(i) * 400, 420 + rnd(i * 2) * 330, 1.4, C.t('brown', 0.3));
      P.shape('276,500! 268,470! 288,480! 296,452! 310,478! 328,462! 326,500!', C.t('gold', 0.2), { shade: 6 }); P.limb('298,454 298,430', [3, 3], 'brown', { ink: 1.8 }); if (o.odd === 'flag') P.shape('297,430! 278,436! 297,443!', 'red', { ink: 2 }); else P.shape('299,430! 318,436! 299,443!', 'red', { ink: 2 }); if (o.fair) { P.stroke([58, 132, 58, 108], 2.4, 'brown'); P.shape('59,109! 80,114! 59,121!', 'red', { ink: 2 }); if (o.odd === 'castle') shadow(P, 296, 500, 0.255, { still: true, solid: 0.42, lean: 2.45, color: C.t('brown', -0.2) }); else P.flat('276,500 326,498 360,520 384,528 366,536 330,530', C.t('brown', -0.35), 0.36); }
      if (o.loop) return; if (o.fair) { for (let i = 0; i < 8; i++) { const s = 1.12 - i * 0.075, left = i % 2 === 0; foot(P, 200 + (left ? -20 : 20) * s - i * 3, 700 - i * 38, s, left ? -0.1 : 0.1, o.odd === 'left' || left); } return; }
      for (let i = 0; i < 7; i++) { const y = 706 - i * 39, s = 1.15 - i * 0.09, x = 206 + (i % 2 ? 24 : -22) * s - i * 4; P.at(x, y, s, i % 2 ? 0.12 : -0.08, () => { P.shape('-9,20 -12,2 -9,-16 0,-20 9,-15 10,2 7,20 0,25', C.t('brown', 0.32), { ink: 2.2, line: C.t('brown', 0) }); }); }
    },
    live(P, t, v, o) {
      const C = P.C, wk = v.wake || 0, y = 392 + S(t * 0.8) * 14 + wk * 40, p = [-20, 330]; for (let x = -20; x <= 430; x += 25) p.push(x, y + S(x * 0.035 + t * 0.7) * 9); p.push(430, 330); P.shape(p, C.t('teal', 0.12), { ink: 0 }); const e = []; for (let x = -20; x <= 430; x += 25) e.push(x, y + S(x * 0.035 + t * 0.7) * 9); P.limb(e, [9, 13, 9, 12], 'white', { ink: 2.2 }); glints(P, t, 262, y - 10, 210, 200, C.t('cream', 0.2), 9); if (o.loop) return walked(P, t, v); const see = hid(o, wk);
      if (o.odd === 'onwater') for (let i = 0; i < 3; i++) foot(P, 178 + (i % 2 ? 22 : 0) - i * 4, 366 - i * 27, 0.6 - i * 0.07, 0, !(i % 2), { color: C.t('teal', -0.2), line: C.t('teal', -0.42) });
      if (o.odd === 'newprint') { const u = (t * 0.2 + 0.1) % 1, a = u < 0.5 ? Math.min(1, u * 9) : Math.max(0, 1 - (u - 0.5) * 6); if (a) { foot(P, 96, 500, 0.8, -0.35, true, { a }); foot(P, 104, 462, 0.74, -0.35, false, { a: u > 0.12 ? a : 0 }); } }
      if (o.odd === 'gull') { const a = t * 0.75, X = 104 + Math.cos(a) * 30, Y = 506 + S(a) * 18, f = 4 * S(t * 4); P.at(X, Y, 1.3, 0.25 + S(a) * 0.3, () => P.flat([[-38, 5 + f, true], [-20, -9, false], [-4, -2, false], [0, -12, false], [4, -2, false], [20, -9, false], [38, 5 + f, true], [18, 1, false], [5, 7, false], [6, 18, true], [-6, 18, true], [-5, 7, false], [-18, 1, false]], C.t('brown', -0.45), 0.5)); }
      if (o.shadow !== false && see > 0) shadow(P, 184, 472, 0.7, { t, wake: 0, solid: (0.2 + 0.45 * wk) * see, flip: false, lean: 0.02, wave: v.reach || 0 });
      const c = 60 + S(t * 0.6) * 16; P.at(c, 606, 0.8, 0, () => { for (const k of [-1, 1]) { P.stroke([k * 14, 2, k * 30, -4 + S(t * 9 + k) * 4, k * 34, 8], 3); P.stroke([k * 14, 6, k * 28, 8, k * 30, 16], 3); P.limb([k * 14, -6, k * 30, -20, k * 26, -32 + S(t * 3) * 3], [6, 9], 'red', { ink: 2.2 }); } P.shape('-22,0 -16,-14 16,-14 22,0 12,12 -12,12', 'red', { shade: 4 }); P.dot(-6, -18, 3, 'ink'); P.dot(6, -18, 3, 'ink'); });
    },
    fg(P, o) { const C = P.C; P.shape('306,900! 296,790 320,744 372,732 420,744 420,900!', C.t('stone', 0.05), { shade: 12, ink: 4 }); P.shape('-20,900! -20,800 30,784 74,806 90,900!', C.t('stone', -0.1), { shade: 10, ink: 4 }); P.shape('318,752 330,738 344,750 338,760 324,760', 'gold', { ink: 2.2 }); },
    // The wave slides all the way up, and drags back, and there are words.
    reveal(P, t, k, v, o, St) {
      // The sea is three strips of card, sliding. Every time they pull back, there are more words.
      const C = P.C, q = held(P, k, 3, 12); St.pic(P, 'bg'); const lines = (v.word || 'FIRST YOUR\nHANDS.\nTHEN YOU.').split('\n').map((s, i) => [s, 566 + i * 54]), n = lines.length; const tide = (i, k) => { const a = seg(k, i * 0.3, i * 0.3 + 0.14), b = seg(k, i * 0.3 + 0.16, i * 0.3 + 0.3); return lerp(lerp(396, 588 + i * 56, ease(a)), 398, ease(b)); }, sea = k => k >= 0.9 ? 398 + (P.still ? 0 : S(t) * 6) : k <= 0 ? 396 : tide(Math.min(n - 1, Math.floor(k / 0.3)), k);
      const wet = Math.max(...[0, 1, 2].filter(j => k >= j * 0.3).map(j => lerp(396, 580 + j * 56, ease(seg(k, j * 0.3, j * 0.3 + 0.14)))));
      P.clip([-10, 380, 410, 380, 410, wet, 300, wet + 8, 200, wet - 5, 100, wet + 7, -10, wet], () => { P.flat('-10,380! 410,380! 410,900! -10,900!', C.t('gold', 0.18)); P.brush('-10,380! 410,380! 410,900! -10,900!', C.t('gold', 0.02), { n: 26, len: 130, w: 4, alpha: 0.5, box: [0, 400, 400, 350] }); });
      // cut out of the sand, not written on it
      lines.forEach(([s, ly], j) => { const b = seg(k, j * 0.3 + 0.15, j * 0.3 + 0.27); if (b > 0) P.clip([-10, lerp(ly + 10, ly - 80, b), 410, lerp(ly + 10, ly - 80, b), 410, ly + 20, -10, ly + 20], () => { carved(P, s, 200, ly, 55, { deep: C.t('brown', -0.5), floor: C.t('brown', -0.16), rim: C.t('gold', 0.52) }); }); });
      // (the sea always leaves you something)
      const left = (at, x, y, s, a, fn) => { if (k >= at) P.at(x, y, s, a, () => { P.oval(2, 5, 20, 13, C.t('gold', -0.2), { ink: 0, alpha: 0.6 }); fn(); }); }; left(0.16, 44, 552, 0.9, -0.3, () => star(P)); left(0.46, 356, 596, 0.95, 0.3, () => shell(P, 'pink')); left(0.46, 34, 628, 0.62, 0.7, () => shell(P, 'cream')); if ((P.low || H) > 800) left(0.76, 58, 698, 0.95, 0, () => crab(P, t));
      sunk(P, 196, 446, 0.92, t, 1);
      const strip = (Y, col, ph, foam, a) => { const N = 9, w = 440 / N, ox = -20 + S(ph + t * 0.6) * (P.still ? 0 : 7), d = [[-40, 300, true]], f = []; for (let i = 0; i <= N; i++) { const x = ox + i * w, up = Y - 9 + S(i * 1.7 + ph) * 6; d.push([x - w * 0.5, Y + 9 + S(i * 1.7 + ph) * 6, false], [x, up, true]); f.push(x - w * 0.5, Y + 7 + S(i * 1.7 + ph) * 6, x, up - 3); } d.push([440, 300, true]); P.flat(shift(d, 0, 13), '#17111c', 0.2); P.shape(d, col, { ink: 3 }); if (foam) { const W2 = []; for (let i = 0; i <= N; i++) { const x = ox + i * w, up = Y - 9 + S(i * 1.7 + ph) * 6; W2.push([x - w * 0.5, Y + 8 + S(i * 1.7 + ph) * 6, false], [x, up - 1, true]); } for (let i = N; i >= 0; i--) { const x = ox + i * w; W2.push([x, Y - 25 + S(i * 1.7 + ph) * 6, false], [x - w * 0.5, Y - 9 + S(i * 1.7 + ph) * 6, false]); } P.shape(W2, 'white', { ink: 2.6 }); } };
      const y0 = sea(q), y1 = Math.max(396, sea(Math.max(0, q - 0.02)) - 44), y2 = Math.max(394, sea(Math.max(0, q - 0.04)) - 96); strip(y0, C.t('teal', 0.24), 0, 1); if (y0 > 410) { strip(Math.min(y0 - 16, y1), C.t('teal', 0.08), 2, 0); strip(Math.min(y0 - 34, y2), C.t('teal', -0.12), 4, 1); }
      { const Y = lerp(464, 554, ease(seg(q, 0, 0.8))), z = 0.84, G = C.t('gold', -0.06); above(P, 454, () => { walker(P, 196, Y, z, { t, up: 1, dark: ease(seg(k, 0.02, 0.6)) }); for (const sd of [-1, 1]) { const hx = 196 + sd * 30, hy = Y - 172 * z; P.limb([196 + sd * 44, 472, 196 + sd * 82, Math.min(444, hy + 46), hx, hy], [36, 36, 32], G, { ink: 3.6, shade: 6 }); P.at(hx, hy, [sd, 1], 0, () => { P.oval(0, 0, 23, 20, C.t('gold', 0), { ink: 3.4, shade: 4 }); for (const q of [-1, 0, 1]) P.dot(-14, q * 9, 4.2, C.t('red', 0.25)); }); } }); }
      St.pic(P, 'fg');
    },
  },
};
