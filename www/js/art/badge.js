// The app's icon, and the first thing you see when it opens. Both the same idea:
// somebody's ripped a hole in the paper, and somebody else is looking out of it.
// (Everything's in a 432 × 432 square. Used by tools/icon.mjs and ui/boot.js.)
import { rnd, lerp, clamp01, poly, TAU, Ink } from './ink.js';
import { shift, under, tape } from './paper.js';
const S = Math.sin, cos = Math.cos;

// A ragged hole. grow: 1 = as designed. Points go round clockwise from the right.
export const ragged = (x, y, rx, ry, n, sd, amp = 0.13) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = 1 + (rnd(sd + i * 3) - 0.5) * amp * 2 + (i % 2 ? amp * 0.55 : -amp * 0.55); return [x + cos(a) * rx * q, y + S(a) * ry * q, true]; });
// (No colour: just the torn edge, with nothing round it.)
// The paper it was torn out of: a sheet with the hole missing from it, a white torn edge, and a shadow falling inside.
export function sheet(P, hole, color, o = {}) {
  const g = P.g, cut = (d, dy, f, a = 1) => { g.save(); g.globalAlpha *= a; g.beginPath(); g.rect(-900, -1400, 2300, 3300); d.forEach(([x, y], i) => i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); g.closePath(); g.fillStyle = f; g.fill('evenodd'); g.restore(); }, c = hole.reduce((a, p) => [a[0] + p[0] / hole.length, a[1] + p[1] / hole.length], [0, 0]), out = (k, j = 0) => hole.map(([x, y], i) => { const dx = x - c[0], dy = y - c[1], l = Math.hypot(dx, dy), q = 1 + (k + j * rnd(i * 5 + 2)) / l; return [c[0] + dx * q, c[1] + dy * q, true]; });
  if (color) cut(hole, 13, '#17111c', 0.34); cut(hole, 0, '#fff8ea'); P.stroke([...hole.flatMap(p => p.slice(0, 2)), hole[0][0], hole[0][1]], o.ink || 5, 'ink'); if (!color) g.globalCompositeOperation = 'destination-out'; cut(out(o.rim || 7, (o.rim || 7) * 0.7), 0, P.C[color] || color || '#000'); g.globalCompositeOperation = 'source-over';
}
// Bits of the hole's edge, bent back towards you.
export const flaps = (P, hole, pick, l, col = 'cream') => { const c = hole.reduce((a, p) => [a[0] + p[0] / hole.length, a[1] + p[1] / hole.length], [0, 0]); for (const i of pick) { const a = hole[i % hole.length], b = hole[(i + 2) % hole.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = m[0] - c[0], dy = m[1] - c[1], q = Math.hypot(dx, dy) || 1, L = l * (0.75 + rnd(i * 7) * 0.6), d = [a, [m[0] + dx / q * L + dy / q * L * 0.2, m[1] + dy / q * L - dx / q * L * 0.2, true], b]; P.flat(shift(d, 5, 9), '#17111c', 0.3); P.shape(d, P.C.t(col, i % 3 ? 0.35 : 0.1), { ink: 4, shade: 4 }); } };

const ARROW = '172,300! 168,226! 132,228! 192,144! 252,222! 218,224! 222,298!', EDGE = '160,311! 156,239! 107,242! 191,123! 278,232! 230,236! 235,309!';
// The arrow: cut out of red card, a bit carelessly.
export function arrow(P, o = {}) { const C = P.C; if (o.lift !== 0) P.flat('166,322 116,254 200,140 288,240 246,250 250,316 210,326', '#17111c', 0.32); P.shape(EDGE, '#fff8ea', { ink: 4 }); P.shape(ARROW, 'red', { ink: 8, shade: 13, dark: 0.3 }); P.stroke('158,216 190,172', 7, C.t('red', 0.55)); }
const WHO = '150,330! 160,262 178,226 208,206 194,166 202,122 232,95 252,92 284,113 299,155 288,204 320,222 340,262 348,330!';
// Whoever's in there. duck: 0 up … 1 gone. look: where the eyes point.
export function who(P, color, o = {}) { const C = P.C, y = (o.duck || 0) * 230, [lx, ly] = o.look || [-3, 3], b = o.blink === undefined ? 1 : o.blink; P.at(0, y, 1, 0, () => { P.shape(WHO, color, { ink: 6, line: o.line, shade: 10, dark: 0.35 }); P.stroke('212,152 220,124 246,110 270,122 281,152', 5, C.t(color, 0.2)); P.stroke('232,214 234,240 230,264', 6, C.t(color, 0.32)); P.stroke('266,214 268,232 266,252', 6, C.t(color, 0.32)); for (const x of [230, 268]) P.dot(x + lx, 164 + ly, 11, 'cream', Math.max(1.4, 16 * b)); }); }
// Four fingers, over the edge.
export const fingers = (P, x, y, a, color, s = 1) => P.at(x, y, s, a, () => { for (let i = 0; i < 4; i++) { const w = [0, 3, 2, -3][i]; P.limb([-20 + i * 2, -30 + i * 20, 12 + w, -32 + i * 20], [18, 16], color, { ink: 4, shade: 3 }); } });

const SPOT = [250, 174, 78, 80];
// The front of the icon: a gold card with a hole in it, over a strip of red.
export function card(P) {
  const C = P.C, H = ragged(...SPOT, 20, 5); sheet(P, H, 'gold', { rim: 8, ink: 6 }); const g = P.g, [hx, hy] = SPOT; g.save(); g.beginPath(); g.rect(-900, -900, 2200, 2200); H.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](hx + (x - hx) * 1.2, hy + (y - hy) * 1.2)); g.closePath(); g.clip('evenodd'); P.brush(null, C.t('gold', 0.35), { n: 26, len: 200, w: 14, alpha: 0.4, seed: 5, box: [-20, 20, 480, 260], bend: 10 }); g.restore();
  flaps(P, H, [2, 11, 14, 17], 24); const top = [[-20, 312, true]]; for (let i = 0; i <= 18; i++) top.push([-20 + i * 26, 308 + (rnd(i + 3) - 0.5) * 14, true]); const base = [...top, [460, 470, true], [-20, 470, true]]; P.flat(shift(base, 0, -11), '#17111c', 0.26); P.shape(shift(base, 0, -5), '#fff8ea', { ink: 6 }); P.flat(shift(base, 0, 4), 'red'); P.brush(base, C.t('red', -0.2), { n: 14, len: 180, w: 10, alpha: 0.45, seed: 9, box: [0, 316, 420, 110], bend: 6 });
  fingers(P, 324, 196, 0.12, C.t('navy', -0.28), 0.8); P.at(142, 246, 0.74, -0.07, () => P.at(-192, -222, 1, 0, () => arrow(P)));
}
// What's behind it.
export function behind(P) { const C = P.C; P.fill(C.t('teal', -0.12)); P.brush(null, C.t('teal', 0.16), { n: 20, len: 160, w: 16, alpha: 0.4, seed: 3, box: [60, 40, 340, 260], bend: 14 }); P.at(256, 184, 0.86, 0, () => P.at(-248, -180, 1, 0, () => who(P, C.t('navy', -0.42)))); P.grain(); }

// The opening picture, in the middle of a dark sheet. k: 0 as it is … 1 ripped wide open.
// far: how big the hole has to get.
const HOLE = ragged(216, 212, 116, 114, 26, 8);
export function opening(P, k, o = {}) {
  const C = P.C, NIGHT = '#22384f', duck = clamp01(k * 4 - 0.2), e = clamp01((k - 0.22) / 0.78), far = lerp(1, o.far || 9, e * e), fall = clamp01((k - 0.16) * 3.4), H = HOLE.map(([x, y, c], i) => { const q = far * (1 + (e > 0 ? (rnd(i + Math.round(k * 24) * 7) - 0.5) * 0.16 : 0)); return [216 + (x - 216) * q, 212 + (y - 212) * q, c]; });
  P.g.save(); P.g.beginPath(); H.forEach(([x, y], i) => i ? P.g.lineTo(x, y) : P.g.moveTo(x, y)); P.g.closePath(); P.g.clip();
  // the bright sheet behind drops away, and whoever it was goes with it
  if (fall < 1) P.at(216, 216 + fall * fall * 420, 1, fall * 0.4, () => P.at(-216, -216, 1, 0, () => { P.flat(poly(20, 20, 412, 20, 412, 412, 20, 412), 'gold'); P.brush(null, C.t('gold', 0.35), { n: 22, len: 160, w: 13, alpha: 0.5, seed: 5, box: [90, 90, 250, 250], bend: 8 }); })); if (duck < 1) P.at(-26, 26, 1, 0, () => who(P, C.t('navy', -0.35), { duck, blink: o.blink, look: k > 0 ? [0, -8] : [-3, 3] }));
  P.g.restore(); sheet(P, H, o.clear ? null : NIGHT, { rim: 5 + e * 9, ink: 5 }); flaps(P, H, [2, 6, 11, 14, 17, 20, 23], 24 + e * 60, 'navy'); if (duck < 0.5) fingers(P, 322, 236, 0.16, C.t('navy', -0.3), 0.94);
  if (k < 0.62) { const u = clamp01(k * 1.7 - 0.05); P.at(148 - u * 60, 256 + u * u * 520, 0.86, -u * 1.7, () => P.at(-192, -222, 1, 0, () => arrow(P, { lift: 0 }))); }
}
// For themed icons: one colour, so it's just holes.
export function plain(P) { const g = P.g, H = ragged(...SPOT, 20, 5), W = '#ffffff', path = (d, close) => { g.beginPath(); d.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); }; path(H, 1); g.fillStyle = W; g.fill(); g.globalCompositeOperation = 'destination-out'; for (const x of [238, 271]) P.dot(x, 173, 10, W, 14.5); const A = [[172, 300], [168, 226], [132, 228], [192, 144], [252, 222], [218, 224], [222, 298]].map(([x, y]) => [142 + (x - 192) * 0.8, 240 + (y - 222) * 0.8]); path(A, 1); g.lineWidth = 24; g.lineJoin = 'round'; g.stroke(); g.globalCompositeOperation = 'source-over'; path(A, 1); g.fillStyle = W; g.fill(); }
