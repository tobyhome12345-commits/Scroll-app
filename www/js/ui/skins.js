// Every button, label, icon and ink edge is drawn by the same brush as the
// posts, once, at start-up, and handed to the stylesheet as pictures.
import { Ink, poly, rnd, TAU } from '../art/ink.js';
import { hand } from '../art/cast.js';
import { lipArt } from './frame.js';
import { scraps } from './papers.js';
import { bits } from './bits.js';
import { tape } from '../art/paper.js';

const S = Math.sin;
export function sheet(w, h, k, fn) { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); fn(new Ink(g, 0), g); return c; }
const pic = (w, h, k, fn) => `url(${sheet(w, h, k, fn).toDataURL('image/png')})`;

// A wobbly paper box that stretches (used as a border-image: 24px corners).
const box = (fill, line = 'ink', shade = 5, ink = 4.2) => pic(96, 96, 3, P => { P.amp = 1.1; P.shape([[5, 6, true], [30, 4], [62, 5], [90, 4, true], [92, 34], [90, 64], [91, 90, true], [60, 92], [30, 90], [5, 91, true], [4, 60], [6, 30]], fill, { shade: [0, shade], ink, line }); });

// A button: the same box, cut from card so thick you can see its edge along the bottom.
const btn = (fill, core) => pic(96, 96, 3, P => { const C = P.C; P.amp = 1.1; const d = b => [[5, 5, true], [30, 3], [62, 4], [90, 3, true], [92, 34], [90, 60], [91, b, true], [60, b + 1.4], [30, b - 0.6], [5, b + 0.6, true], [4, 60], [6, 30]]; P.shape(d(91), core || C.t(C[fill] || fill, -0.36), { ink: 4.2 }); P.shape(d(80), fill, { ink: 3.2, lit: 3 }); });

// Cut out of folded card: one half catches the light, and you can see how thick it is.
export function drawHeart(P, full, line = 'ink') {
  const C = P.C, c = full ? 'red' : 'white', d = '0,34 -30,6 -34,-14 -20,-28 -4,-22 1,-12 8,-24 24,-28 35,-12 30,8'; P.at(0.6, 4.6, 1, 0, () => P.shape(d, C.t(c, full ? -0.42 : -0.3), { ink: 4.4, line })); P.shape(d, c, { ink: 4.2, line });
  P.clip(d, () => { P.flat('1,-40 60,-40 60,60 0,60', C.t(c, full ? -0.2 : -0.11)); P.flat('1,-14 -5,40 -14,40 -4,0', 'white', full ? 0.2 : 0.7); }); P.stroke('1,-11 -1,8 0,29', 2, C.t(c, -0.42), { flat: true }); P.stroke('-23,-13 -19,-18 -13,-19', 4, full ? 'pink' : C.t('white', 0), { flat: true }); P.pen(P.line(d.trim().split(/\s+/).map(q => q.split(',').map(Number)), true), 4.2, line);
}
// The same heart, off a rubber stamp: a bit patchy, a bit crooked.
function stampHeart(P) { const C = P.C, d = '0,34 -30,6 -34,-14 -20,-28 -4,-22 1,-12 8,-24 24,-28 35,-12 30,8', D = k => d.split(' ').map(q => { const [x, y] = q.split(',').map(Number); return [x * k, y * k]; }); P.at(3, 3, 1, 0, () => P.flat(D(1.04), C.t('teal', 0.1), 0.6)); P.flat(D(1.04), 'white'); P.flat(D(0.97), 'red'); P.clip(D(0.97), () => { for (let i = 0; i < 26; i++) P.dot(-36 + rnd(i) * 72, -30 + rnd(i * 2.3) * 64, 0.8 + rnd(i * 5) * 2, 'white'); }); P.pen(P.line(D(0.74), true), 3, 'white'); }

export function skins() {
  const R = document.documentElement.style, set = (n, v) => R.setProperty('--' + n, v), C = new Ink(document.createElement('canvas').getContext('2d')).C;
  set('box', box('cream')); set('box-red', box('red')); set('box-gold', box('gold')); set('box-teal', box('teal')); set('box-ink', box('ink', C.t('cream', -0.1), 0, 2.6)); set('box-dim', box(C.t('navy', -0.2), 'ink', 4)); set('box-stone', box(C.t('cream', -0.16)));
  // What each ending's words are written on. (border-images, 24px corners; the sides repeat.)
  const tile = fn => pic(96, 96, 3, P => { P.boil = 0; fn(P, P.C); }), rim = (n, f) => { const d = []; for (const [a, b] of [[0, 0], [1, 0], [2, 0], [3, 0]]) for (let i = 0; i < n; i++) { const u = 5 + i / n * 86, v = f(i, a, u); d.push(a === 0 ? [u, 5 + v, true] : a === 1 ? [91 - v, u, true] : a === 2 ? [96 - u, 91 - v, true] : [5 + v, 96 - u, true]); } return d; };
  set('cap-shadow', tile((P, C) => { P.shape(rim(12, i => (rnd(i % 6 + 2) - 0.5) * 5 + 1), 'white', { ink: 3 }); P.flat(rim(12, i => 4.5 + rnd(i % 6 + 9) * 3.4), '#1d1b2b'); }));
  set('cap-juno', tile((P, C) => { P.shape(poly(5, 5, 91, 5, 91, 91, 5, 91), 'white', { ink: 4, shade: [0, 5] }); }));
  set('cap-true', tile((P, C) => { const d = [], e = (x0, y0, x1, y1, nx, ny) => { for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 0.5) / 6; d.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, true], [x0 + (x1 - x0) * v + nx * 4, y0 + (y1 - y0) * v + ny * 4, false]); } }; e(5, 5, 91, 5, 0, 1); e(91, 5, 91, 91, -1, 0); e(91, 91, 5, 91, 0, -1); e(5, 91, 5, 5, 1, 0); P.shape(d, C.t('gold', 0.3), { ink: 3.4 }); }));
  set('cap-death', tile((P, C) => { const d = []; const e = (x0, y0, x1, y1, nx, ny) => { for (let i = 0; i < 4; i++) for (const [q, h] of [[0, 0], [0.25, 5], [0.5, 7], [0.75, 5]]) d.push([x0 + (x1 - x0) * (i + q) / 4 - nx * h, y0 + (y1 - y0) * (i + q) / 4 - ny * h]); }; e(12, 12, 84, 12, 0, 1); e(84, 12, 84, 84, -1, 0); e(84, 84, 12, 84, 0, -1); e(12, 84, 12, 12, 1, 0); P.shape(d, 'white', { ink: 3 }); for (let i = 0; i < 4; i++) for (const [x, y] of [[21 + i * 18, 12], [84, 21 + i * 18], [21 + i * 18, 84], [12, 21 + i * 18]]) P.dot(x, y, 2.2, C.t('teal', 0.1)); }));
  set('tape1', pic(70, 26, 3, P => { P.boil = 0; const d = []; for (let i = 0; i <= 5; i++) d.push([i % 2 ? 5 : 2, 3 + i * 4, true]); for (let i = 5; i >= 0; i--) d.push([i % 2 ? 65 : 68, 3 + i * 4, true]); P.g.globalAlpha = 0.86; P.flat(d, C.t('pink', 0.12)); P.g.globalAlpha = 0.5; P.flat(poly(6, 6, 64, 6, 64, 10, 6, 10), 'white', 0.5); }));
  // The back of the settings card: somebody's been doodling on it.
  set('back', pic(150, 130, 2, P => { const c = C.t('teal', 0.24); P.stroke([14, 24, 22, 14, 30, 26, 38, 14, 46, 24], 4, c, { flat: true }); P.stroke([92, 34, 92, 12, 106, 8, 106, 28], 4, c, { flat: true }); P.oval(87, 35, 5, 4, c, { ink: 0 }); P.oval(101, 30, 5, 4, c, { ink: 0 }); P.at(36, 80, 1, 0.2, () => { P.stroke([-14, 0, 14, 0], 4, c, { flat: true }); P.stroke([-8, -12, 8, 12], 4, c, { flat: true }); P.stroke([8, -12, -8, 12], 4, c, { flat: true }); }); P.oval(110, 92, 15, 14, 'teal', { ink: 4, line: c }); P.dot(105, 90, 2.4, c); P.dot(115, 90, 2.4, c); P.stroke([104, 97, 110, 101, 116, 97], 3, c, { flat: true }); }));
  set('btn-gold', btn('gold')); set('btn-red', btn('red')); set('btn-stone', btn(C.t('cream', -0.16))); set('btn-teal', btn('teal'));
  set('heart', pic(84, 84, 3, P => P.at(42, 41, 1, -0.05, () => drawHeart(P, false)))); set('heart-on', pic(84, 84, 3, P => P.at(42, 41, 1, -0.05, () => drawHeart(P, true))));
  set('stamp', pic(84, 84, 3, P => P.at(42, 42, 1, -0.1, () => stampHeart(P)))); scraps(set); bits(set);
  set('dots', pic(72, 50, 3, P => { const d = [[17, 13, true], [80, 11, true], [80, 37, true], [18, 36, true], [9, 30, true], [8, 19, true]]; P.flat(d.map(([x, y, c]) => [x + 1, y + 5, c]), '#17111c', 0.3); P.shape(d, 'gold', { ink: 3.4, shade: [0, 5] }); P.stroke([19, 17, 70, 15], 1.8, C.t('gold', 0.5), { flat: true }); for (const [x, y] of [[19, 25], [30, 24], [41, 25]]) { P.oval(x, y, 3.8, 4, 'ink', { ink: 0 }); P.stroke([x - 3, y + 4, x, y + 5, x + 3, y + 4], 1.4, C.t('gold', 0.6), { flat: true }); } }));
  // Somebody's cut-out hand, showing you which way.
  set('swipe', pic(76, 74, 3, P => P.at(39, 48, 1.2, -Math.PI / 2 - 0.12, () => { const cut = [[-29, -14], [-14, -17], [4, -20], [36, -11], [38, 4], [24, 9], [20, 21], [-16, 20], [-29, 15]]; P.shape(cut.map(([x, y]) => [x - 3.4, y + 1]), '#17111c', { ink: 0, alpha: 0.35 }); P.shape(cut, 'white', { ink: 2.2 }); P.shape('-26,-9 -15,-10 -14,11 -26,10', C.navy, { ink: 2.2 }); hand(P, 0, 0, 0, C.skinP, 'point', 1); })));
  // Two snaps to shuffle between, and two labels for when it's before and after.
  const snapshot = (sky, hill, n) => pic(56, 62, 3, P => { const d = [[4, 4, true], [51, 3, true], [52, 55, true], [4, 56, true]]; P.shape(d.map(([x, y, c]) => [x, y + 3.4, c]), C.t('white', -0.3), { ink: 3.4 }); P.shape(d, 'white', { ink: 3.2 }); const p = poly(9, 8, 47, 8, 47, 36, 9, 36); P.clip(p, () => { P.fill(sky); P.dot(n ? 17 : 38, n ? 17 : 16, 5, n ? 'cream' : 'gold'); P.flat([[4, 32], [18, 23], [30, 29], [44, 20], [56, 28], [56, 44, true], [4, 44, true]], hill); }); P.pen(P.line(p, true), 2.4); });
  set('snap1', snapshot(C.t('sage', 0.2), 'teal', 0)); set('snap2', snapshot(C.t('pink', 0.1), C.t('red', -0.1), 1));
  const flagged = (c, cut) => pic(92, 48, 3, P => { const d = cut ? [[4, 5, true], [87, 4, true], [77, 23, true], [88, 42, true], [4, 41, true]] : [[14, 4, true], [88, 5, true], [87, 41, true], [14, 42, true], [4, 23, true]]; P.shape(d.map(([x, y, k]) => [x, y + 3.6, k]), C.t(c, -0.42), { ink: 3.6 }); P.shape(d, c, { ink: 3.4, shade: [0, 4] }); P.stroke(cut ? [12, 9, 74, 8] : [20, 8, 80, 9], 2, C.t(c, 0.5), { flat: true }); });
  set('flag1', flagged('gold', true)); set('flag2', flagged('red', false));
  // Your own words come off a pad: holes down one side, ripped at the other.
  const RIP = Array.from({ length: 13 }, (_, i) => [90 + (rnd(i * 3 + 1) - 0.5) * 5, 5 + i * 6.9, true]), strip = [[7, 5, true], ...RIP, [7, 88, true]];
  set('slip', pic(96, 96, 3, P => { P.amp = 0.7; P.shape(strip.map(([x, y, k]) => [x, y + 3.6, k]), C.t('cream', -0.36), { ink: 3.6 }); P.shape(strip, 'cream', { ink: 3 }); for (let i = 0; i < 7; i++) P.stroke([12, 9 + i * 12.6, 12, 14 + i * 12.6], 1.8, C.t('cream', -0.34), { flat: true }); }));
  set('pad', pic(30, 34, 3, P => { P.flat(poly(5, -2, 25, -2, 25, 36, 5, 36), C.t('teal', -0.08)); P.flat(poly(20, -2, 25, -2, 25, 36, 20, 36), C.t('teal', -0.34)); P.stroke([[5, -4, true], [5, 38, true]], 3.4); P.stroke([[25, -4, true], [25, 38, true]], 3.4); P.oval(18, 17, 3.4, 3.6, 'ink', { ink: 0 }); P.stroke([[1, 14], [8, 9], [18, 16]], 6); P.stroke([[1, 14], [8, 9], [18, 16]], 2.8, C.t('stone', 0.5), { flat: true }); }));
  set('chain', pic(14, 26, 3, P => { P.oval(7, 6.5, 4.3, 7.4, null, { ink: 5.4 }); P.oval(7, 6.5, 4.3, 7.4, null, { ink: 2.6, line: 'gold' }); P.stroke([7, 12, 7, 22], 5.4); P.stroke([7, 12, 7, 22], 2.6, C.t('gold', -0.2), { flat: true }); }));
  // Strikes: paper counters, and the feed's scribble through them.
  const scrib = (P, r, w) => { P.stroke([-r, -r * 0.9, -r * 0.1, 0, r * 0.95, r], w, 'red', { flat: true }); P.stroke([r * 0.9, -r, 0, r * 0.1, -r * 0.9, r * 0.95], w, 'red', { flat: true }); };
  set('strike', pic(40, 40, 3, P => P.at(20, 20, 1, 0, () => { P.oval(0, 0, 13.5, 13.5, 'cream', { ink: 4, shade: 4 }); P.dot(0, 0, 4, 'red'); }))); set('strike-x', pic(40, 40, 3, P => P.at(20, 20, 1, 0, () => { P.oval(0, 0, 12.5, 12.5, C.t('navy', -0.3), { ink: 4 }); scrib(P, 9, 5); })));
  set('cross', pic(140, 140, 3, P => P.at(70, 70, 1, 0, () => { P.stroke('-38,-36 -4,0 38,40', 21, 'ink', { flat: true }); P.stroke('38,-38 2,2 -36,38', 21, 'ink', { flat: true }); P.stroke('-37,-35 -4,0 37,39', 12, 'red', { flat: true }); P.stroke('37,-37 2,2 -35,37', 12, 'red', { flat: true }); })));
  // The ring under your finger, and the one that asks for it.
  // (A loop of cord. It pulls tight round whatever you've got hold of.)
  const ring = (c, w) => pic(140, 140, 3, P => { const p = [], q = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU - 1.2, r = 55 + S(i * 1.15) * 1.6 + i * 0.12; p.push([70 + Math.cos(a) * r, 70 + S(a) * r]); q.push([p[i][0] + 2, p[i][1] + 4]); } const e = p[28], t = [[e[0] + 10, e[1] - 9], [e[0] + 6, e[1] - 16]]; P.stroke(q, w + 5, 'rgba(23,17,28,.3)', { flat: true }); for (const d of [[...p, ...t], [p[0], [p[0][0] - 9, p[0][1] - 4], [p[0][0] - 13, p[0][1] + 3]]]) { P.stroke(d, w + 6, 'ink', { flat: true }); P.stroke(d, w, c, { flat: true }); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU - 1.1, r = 56.5; P.at(70 + Math.cos(a) * r, 70 + S(a) * r, 1, a + 0.8, () => P.stroke([-w * 0.42, 0, w * 0.42, 0], 1.7, 'ink', { flat: true })); } P.dot(e[0] + 1, e[1] - 1, w * 0.62, 'ink'); P.dot(e[0] + 0.4, e[1] - 1.8, w * 0.36, c); });
  set('ring', ring('cream', 8)); set('ring-hot', ring('red', 9)); set('ring-in', pic(140, 140, 3, P => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, p = []; for (let j = 0; j < 4; j++) p.push([70 + Math.cos(a + j * 0.11) * 40, 70 + S(a + j * 0.11) * 40]); P.stroke(p, 7, 'ink', { flat: true }); P.stroke(p, 3.4, 'cream', { flat: true }); } }));
  const arrow = (c, a) => pic(64, 64, 3, P => P.at(32, 32, 1, a, () => P.shape(poly(0, 24, 22, 0, 9, 1, 9, -24, -9, -24, -9, 1, -22, 0), c, { ink: 4, shade: 3 }))); set('push', arrow('cream', 0)); set('sides', pic(110, 50, 3, P => { for (const s of [-1, 1]) P.at(55 + s * 26, 25, [s, 1], 0, () => P.shape(poly(24, 0, 2, -20, 3, -8, -16, -8, -16, 8, 3, 8, 2, 20), 'cream', { ink: 4, shade: 3 })); }));
  set('book', pic(76, 76, 3, P => P.at(38, 38, 1, -0.08, () => { P.shape(poly(-22, -27, 24, -28, 25, 27, -21, 28), 'red', { ink: 4.4, shade: 5 }); P.shape(poly(-12, -17, 17, -18, 17, -1, -12, 0), 'cream', { ink: 3 }); P.stroke('-6,-9 11,-10', 3); for (const y of [-19, -6, 7, 19]) P.stroke([-28, y, -17, y], 4.6, 'cream', { flat: true }); for (const y of [-19, -6, 7, 19]) P.stroke([-28, y + 3, -18, y + 3], 1.8); P.limb([4, 30, 22, 8], [7, 6], 'gold', { ink: 3 }); })));
  const lock = open => pic(44, 44, 3, P => P.at(22, 24, 1, 0, () => { P.pen(P.line(open ? [-8, -2, -8, -15, 2, -19, 9, -13] : [-8, -2, -8, -11, 0, -17, 8, -11, 8, -2]), 7, 'ink'); P.pen(P.line(open ? [-8, -2, -8, -15, 2, -19, 9, -13] : [-8, -2, -8, -11, 0, -17, 8, -11, 8, -2]), 3, 'cream'); P.shape(poly(-13, -4, 13, -5, 13, 15, -13, 15), open ? 'gold' : 'red', { ink: 3.6, shade: 3 }); P.dot(0, 5, 3, 'ink'); })); set('lock', lock(false)); set('lock-on', lock(true));
  set('finger', pic(130, 190, 3, P => { // a paper hand, swiping up
    P.shape('24,66 18,30 38,12 62,4 90,10 112,32 116,64 100,92 98,150 88,164 46,164 36,150 36,96', 'white', { ink: 3.4, shade: [3, 5] }); P.shape(poly(45, 98, 89, 98, 91, 154, 43, 154), 'red', { ink: 2.8, shade: 6 }); P.shape(poly(40, 90, 93, 89, 94, 106, 39, 107), 'gold', { ink: 2.8 }); P.at(66, 74, 1.5, -1.52, () => hand(P, 0, 0, 0, C.skinN, 'open', 1.25, { spread: 0.85 }));
    P.stroke('48,172 47,186', 4.6, 'cream'); P.stroke('67,174 67,190', 4.6, 'cream'); P.stroke('86,172 87,186', 4.6, 'cream'); }));
  // The dark behind everything, creeping in round the edges: two sheets of torn black paper.
  const gloom = (inx, iny, seed, face, rim, big) => pic(400, 888, 1, (P, g) => {
    const hole = (e, sd) => { const q = [], n = 150; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = S(a), p = 0.42, sg = v => v < 0 ? -1 : 1, w = (S(a * 5 + seed) * 0.5 + S(a * 9 + seed * 2.3) * 0.35) * big + (rnd(i * 1.3 + seed + sd) - 0.5) * 9 - (i % 11 === Math.floor(rnd(seed) * 9) ? big * 0.9 : 0); q.push([200 + sg(c) * Math.pow(Math.abs(c), p) * (200 - inx + w + e), 444 + sg(s) * Math.pow(Math.abs(s), p) * (444 - iny + w + e)]); } return q; };
    const sheet = (q, c, dy = 0) => { g.beginPath(); g.rect(-20, -20, 440, 928); q.forEach(([x, y], i) => i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); g.closePath(); g.fillStyle = c; g.fill('evenodd'); };
    for (const k of [16, 10, 5]) sheet(hole(-k, 0), 'rgba(23,17,28,.12)', 4); sheet(hole(0, 0), rim); sheet(hole(4.5, 40), face);
  });
  set('gloom-a', gloom(25, 38, 3, '#1c1620', '#6d6470', 13)); set('gloom-b', gloom(48, 66, 8, '#3a2f40', '#8b8089', 17));
  // The torn side of a post, for when one gets dragged out sideways.
  set('rag', pic(26, 888, 1.4, P => { const e = (x, am) => [[-6, -6, true], ...Array.from({ length: 74 }, (_, i) => [x + (rnd(i * 2.1 + 3) - 0.5) * am + S(i * 0.7) * 2.6, i * 12.2 - 2, true]), [-6, 896, true]]; P.flat(e(15, 11), '#17111c', 0.3); P.flat(e(12, 9), 'cream'); P.flat(e(7.5, 8), C.t('cream', -0.2)); P.flat(e(6, 8), 'ink'); }));
  // Behind the loading wheel: a waiting room nobody has ever left.
  set('load', pic(200, 444, 2.4, P => {
    P.g.scale(0.5, 0.5); P.fill(C.t('pink', 0.36)); for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) P.at(c * 78 + (r % 2) * 39 - 14, r * 66 + 20, 0.5, 0, () => P.shape(poly(0, -24, 24, 2, 10, 2, 10, 22, -10, 22, -10, 2, -24, 2), C.t('pink', 0.24), { ink: 0 }));
    P.light('200,40! 420,640! -20,640!', 0.3, 'white'); P.shape('-20,592! 420,586! 420,900! -20,900!', C.t('red', 0.12), { ink: 4.4 }); for (let i = -3; i < 9; i++) P.stroke([200 + (i - 2.5) * 44, 590, 200 + (i - 2.5) * 120, 890], 2.4, C.t('red', -0.2)); P.shape('-20,574! 420,568! 420,590! -20,596!', C.t('cream', -0.05), { ink: 3.6 }); P.dark('60,632 200,612 340,630 330,662 200,674 70,660', 0.22);
  }));
  for (const a of [1, 2, 3, 4]) set('lip' + a, pic(400, 44, 2, P => { P.at(0, 1, 1, 0, () => lipArt(P, 400, a)); }));
  // A corner that's started to curl up.
  for (const [n, z] of [['curl2', 20], ['curl3', 27], ['curl4', 33]]) set(n, pic(40, 40, 3, P => { P.boil = 0; P.flat(poly(40 - z * 1.12, 40, 40, 40 - z * 1.12, 40, 40), '#17111c', 0.3); const d = [[40 - z, 39, true], [40 - z * 0.92, 40 - z * 0.92 + 2, false], [40 - z * 0.72, 40 - z * 0.72, true], [40 - z * 0.92 + 2, 40 - z * 0.92, false], [39, 40 - z, true]]; P.shape(d, C.t('cream', -0.12), { ink: 2.4, shade: 2 }); }));
  set('paper', pic(200, 200, 1, P => { P.fill('cream'); P.brush(null, C.t('cream', -0.06), { n: 22, len: 80, w: 10, alpha: 0.6, seed: 3, box: [0, 0, 200, 200] }); }));
}

// The feed's logo, or whatever it feels like saying instead.
// (wear 0..4: by the end it's hanging off, and somebody's had a go at it with tape.)
const LOGO = [null, null, { 2: [0, 3, 0.1] }, { 1: [0, 3, -0.12], 2: [0, 5, 0.2], 4: [3, 3, 0] }, { 0: [-7, 0, -0.1], 1: [-3, 3, 0.12], 2: [4, 8, 0.36], 3: [7, -1, -0.12], 4: [10, 5, 0] }];
export function logo(canvas, word, hot, wear = 0) { const k = 3, w = 170, h = 50; if (canvas.width !== w * k) { canvas.width = w * k; canvas.height = h * k; } const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(k, 0, 0, k, 0, 0); const P = new Ink(g, 0), M = word === 'more.' && LOGO[wear], z = word.length > 9 ? 27 : 34, o = { edge: 6, weight: 900 }; if (!M) { P.letters(word, 85, 36, z, hot ? 'gold' : 'cream', o); return; }
  g.font = `900 ${z}px "Londrina Solid"`; let x = 85 - g.measureText(word).width / 2; [...word].forEach((c, i) => { const w = g.measureText(c).width, [dx, dy, a] = M[i] || [0, 0, 0]; P.at(x + w / 2 + dx, 24 + dy, 1, a, () => P.letters(c, 0, 12, z, hot ? 'gold' : 'cream', o)); x += w; });
  if (wear > 3) { tape(P, 88, 11, 26, -0.35, { h: 8, color: 'pink' }); tape(P, 118, 9, 20, 0.3, { h: 7 }); } else if (wear > 2) tape(P, 88, 11, 22, -0.3, { h: 7 });
}

// The front page (the feed's cover) tearing as you hold on. k = 0..1.
const TEARS = [[0, 210, 0.25], [400, 330, 2.95], [400, 640, 3.6], [0, 560, -0.35], [150, -10, 1.35], [268, 900, -1.75], [0, 372, 0.1], [400, 170, 2.6], [90, 900, -1.2]];
export function tears(P, k) {
  TEARS.forEach(([x, y, a], i) => {
    const g = Math.min(1, Math.max(0, k * 1.5 - i * 0.075)); if (g <= 0) return; const n = 9, len = (120 + rnd(i) * 70) * g, L = [], R = []; let X = x - Math.cos(a) * 12, Y = y - S(a) * 12;
    for (let j = 0; j <= n; j++) { const u = j / n, w = (1 - u) * (5 + 9 * g) + 0.5, b = a + (rnd(i * 31 + j) - 0.5) * 1.7; L.push([X - S(a) * w, Y + Math.cos(a) * w, true]); R.push([X + S(a) * w * 0.8, Y - Math.cos(a) * w * 0.8, true]); X += Math.cos(b) * len / n; Y += S(b) * len / n; }
    const d = [...L, ...R.reverse()]; P.shape(d, 'ink', { ink: 7, line: 'white' }); P.flat(d, 'ink'); P.pen(P.line(d, true), 1.6);
  });
}
