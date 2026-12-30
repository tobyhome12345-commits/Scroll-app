// Things that turn up again and again. Origin is usually bottom middle.
import { jelly } from './prod.js';
import { lerp, rnd, TAU, clamp01 } from './ink.js';
const S = Math.sin;

export function loaf(P, x, y, s = 1, kind = 'round', a = 0) {
  const C = P.C; P.at(x, y, s, a, () => {
    if (kind === 'round') { P.shape('-34,0 -40,-16 -26,-34 0,-39 28,-34 41,-15 34,0', C.t('gold', -0.24), { shade: 7, lit: 4 }); P.stroke('-18,-30 -8,-20 -12,-8', 3, C.t('cream', 0)); P.stroke('0,-35 8,-22 4,-8', 3, 'cream'); P.stroke('18,-31 25,-19 21,-8', 3, 'cream'); }
    else if (kind === 'long') { P.shape('-66,-2 -72,-12 -56,-22 0,-27 56,-21 72,-10 64,0 0,3', C.t('gold', -0.16), { shade: 5, lit: 3 }); for (const k of [-42, -18, 6, 30]) P.stroke([k, -20, k + 10, -12, k + 14, -4], 3, 'cream'); }
    else if (kind === 'bun') { P.shape('-20,0 -23,-10 -12,-21 2,-23 16,-20 23,-9 19,0', C.t('gold', -0.05), { shade: 4, lit: 3 }); P.stroke('-8,-15 0,-18 8,-15', 1.8); }
    else if (kind === 'tin') { P.shape('-34,0 -34,-20 -40,-32 -20,-46 0,-42 22,-47 40,-33 34,-20 34,0', C.t('gold', -0.2), { shade: 7, lit: 4 }); P.stroke('-34,-20 0,-24 34,-20', 2); }
  });
}
// Rising steam: soft curling ribbons, never repeating too neatly.
export function steam(P, x, y, t, o = {}) {
  const n = o.n || 3, h = o.h || 90, sp = o.gap || 20, w = o.w || 9; for (let i = 0; i < n; i++) { const u = (t * 0.2 + i * 0.37) % 1, X = x + (i - (n - 1) / 2) * sp, y0 = y - u * h * 0.55, L = h * (0.55 + 0.35 * rnd(i + 2)), d = []; for (let j = 0; j <= 6; j++) d.push(X + S(j * 1.15 + t * 1.6 + i * 2.2) * (2 + j * 2.6), y0 - (j / 6) * L); P.limb(d, [w * 0.35, w, w * 1.15, w * 0.7, 1], o.color || 'white', { ink: 0, alpha: S(u * Math.PI) * (o.a || 0.62) }); }
}
export function cloud(P, x, y, s = 1, o = {}) { P.at(x, y, s, 0, () => P.shape('-52,10 -58,-2 -46,-12 -34,-11 -28,-26 -8,-31 8,-20 22,-27 38,-18 40,-7 54,-6 58,6 48,12 0,13', o.color || 'white', { shade: o.shade === undefined ? 6 : o.shade, dark: 0.16, ink: o.ink === undefined ? 2.4 : o.ink })); }
export function mug(P, x, y, s = 1, o = {}) {
  const C = P.C; P.at(x, y, [o.flip ? -s : s, s], o.a || 0, () => { P.limb('17,-32 32,-34 33,-14 16,-11', [6, 7, 6], o.color || 'red', { ink: 2.6, cut: true }); P.shape('-20,-44! 20,-44! 17,-3 0,1 -17,-3', o.color || 'red', { shade: 6, lit: 3 }); P.shape('-20,-44 0,-49 20,-44 0,-39', C.t('brown', -0.4), { ink: 2.6 }); if (o.chip !== false) P.shape('9,-47 14,-39 18,-46', o.back || C.cream, { ink: 1.8 }); if (o.mark) P.letters(o.mark, 0, -16, 16, 'cream', { neat: true }); });
}
// Gerald. droop 0..1
function _gerald(P, x, y, s = 1, o = {}) {
  const C = P.C, t = o.t || 0, d = o.droop || 0; P.at(x, y, s, 0, () => {
    const leaf = (a, l, c) => { const w = S(t * 1.1 + a * 3) * 0.05; P.at(0, -34, 1, a + w + d * (a > 0 ? 0.9 : -0.9), () => { P.shape([0, 2, -11, -l * 0.35, -9, -l * 0.7, 0, -l, 10, -l * 0.68, 11, -l * 0.33], c, { shade: 4, ink: 2.6 }); P.stroke([0, 0, 1, -l * 0.5, 0, -l * 0.86], 1.6); }); };
    leaf(-1.15, 44, 'teal'); leaf(1.1, 46, 'teal'); leaf(-0.62, 60, C.t('teal', -0.12)); leaf(0.58, 58, C.t('teal', -0.12)); leaf(-0.05, 70, 'teal'); leaf(-0.35, 40, C.t('teal', 0.18)); leaf(0.3, 42, C.t('teal', 0.18));
    P.shape('-24,-38! 24,-38! 18,-2 0,1 -18,-2', o.pot || C.t('red', 0.12), { shade: 7 }); P.shape('-27,-46 27,-46 26,-35 -26,-35', o.pot || C.t('red', 0.12), { shade: 3 });
    if (o.face !== false) { P.dot(-7, -20, 2, 'ink'); P.dot(7, -20, 2, 'ink'); P.stroke(d > 0.4 ? '-5,-11 0,-14 5,-11' : '-5,-13 0,-10 5,-13', 1.8); }
  });
}
// Always ten past four. h, m can be given; hands are drawn, not live, on purpose.
export function clock(P, x, y, r = 30, o = {}) {
  const h = o.h === undefined ? 4 : o.h, m = o.m === undefined ? 10 : o.m; P.dark([x - r * 0.8, y - r * 0.6, x + r * 1.05, y - r * 0.5, x + r * 1.25, y + r * 0.7, x + 4, y + r * 1.3, x - r * 0.7, y + r * 0.9], 0.22); P.oval(x, y, r, r, o.rim || 'red', { shade: 4 }); P.oval(x, y, r * 0.78, r * 0.78, 'white', { ink: 2.2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.stroke([x + Math.cos(a) * r * 0.62, y + S(a) * r * 0.62, x + Math.cos(a) * r * 0.7, y + S(a) * r * 0.7], i % 3 ? 1.4 : 2.6, 'ink', { flat: true }); }
  const ma = m / 60 * TAU - TAU / 4, ha = (h + m / 60) / 12 * TAU - TAU / 4; P.stroke([x, y, x + Math.cos(ma) * r * 0.58, y + S(ma) * r * 0.58], 3, 'ink', { flat: true }); P.stroke([x, y, x + Math.cos(ha) * r * 0.38, y + S(ha) * r * 0.38], 4, 'ink', { flat: true }); P.dot(x, y, 2.6, 'red');
}
// A framed window. draw() paints what's outside, clipped to the glass.
export function windowBox(P, x, y, w, h, o = {}, draw) {
  const C = P.C, f = o.frame || 'cream', b = 11, d = `${x},${y}! ${x + w},${y + 1}! ${x + w - 1},${y + h}! ${x + 1},${y + h}!`; P.shape(`${x - b},${y - b}! ${x + w + b},${y - b + 1}! ${x + w + b - 1},${y + h + b}! ${x - b},${y + h + b}!`, f, { shade: 5, dark: 0.24, ink: 3.6 });
  P.clip(d, draw); P.pen(P.line(d, true), 3); const V = o.v === undefined ? 1 : o.v, R = o.h === undefined ? 1 : o.h;
  for (let i = 1; i <= V; i++) { const X = x + w * i / (V + 1); P.shape(`${X - 4},${y}! ${X + 4},${y}! ${X + 4},${y + h}! ${X - 4},${y + h}!`, f, { ink: 2.4 }); } for (let i = 1; i <= R; i++) { const Y = y + h * i / (R + 1) - (o.up || 0); P.shape(`${x},${Y - 4}! ${x + w},${Y - 4}! ${x + w},${Y + 4}! ${x},${Y + 4}!`, f, { ink: 2.4 }); }
  if (o.sill !== false) { P.dark(`${x - b - 4},${y + h + b + 11}! ${x + w + b + 14},${y + h + b + 11}! ${x + w + b + 10},${y + h + b + 30}! ${x - b + 14},${y + h + b + 30}!`, 0.2); P.shape(`${x - b - 9},${y + h + b - 3}! ${x + w + b + 9},${y + h + b - 3}! ${x + w + b + 7},${y + h + b + 12}! ${x - b - 7},${y + h + b + 12}!`, f, { shade: [0, 5], ink: 3.4 }); }
}
export function rain(P, t, o = {}) {
  const g = P.g, n = o.n || 40, b = o.box || [0, 0, 400, 888], sl = o.slant === undefined ? 0.18 : o.slant, sp = o.speed === undefined ? 1 : o.speed; g.save(); g.globalAlpha *= o.a || 0.6; g.strokeStyle = P.C[o.color] || o.color || P.C.t('sage', 0.4); g.lineWidth = o.w || 1.8; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const l = (o.len || 26) * (0.6 + rnd(i * 3) * 0.8), u = (rnd(i) + t * sp * (0.75 + rnd(i * 2) * 0.5)) % 1, y = b[1] - l + u * (b[3] + l * 2), x = b[0] + rnd(i * 7.7) * (b[2] + b[3] * sl) - (y - b[1]) * sl; g.moveTo(x, y); g.lineTo(x - l * sl, y + l); } g.stroke(); g.restore();
}
// Hanging lamp with a hard pool of light. on 0..1
export function lamp(P, x, y, s = 1, o = {}) { const C = P.C; P.stroke([x, -40, x, y - 30 * s], 3); P.at(x, y, s, o.a || 0, () => { P.shape('-34,0 -28,-20 -10,-33 10,-33 28,-20 34,0', o.color || 'red', { shade: 6, lit: 4 }); P.shape('-34,0 0,-6 34,0 0,6', o.off ? C.t('gold', -0.5) : C.t('gold', 0.6), { ink: 2.6 }); }); }
export function sign(P, x, y, w, h, text, size, o = {}) { const C = P.C; P.dark([x - w / 2 + 6, y + 7, x + w / 2 + 7, y + 6, x + w / 2 + 8, y + h + 7, x - w / 2 + 6, y + h + 8], 0.28); P.shape(`${x - w / 2},${y}! ${x + w / 2},${y + 1}! ${x + w / 2 - 1},${y + h}! ${x - w / 2 + 1},${y + h}!`, o.bg || 'ink', { shade: o.shade || 0, ink: o.ink || 3.4, line: o.frame }); const n = text.split('\n').length; P.letters(text, x, y + h / 2 + size * 0.36 - (n - 1) * size * 0.5, size, o.color || 'cream', { lead: 1, weight: o.weight, tilt: o.tilt }); }
export function phone(P, x, y, s = 1, o = {}) { const C = P.C; P.at(x, y, s, o.a || 0, () => { P.shape('-24,-46 -18,-52 18,-52 24,-46 24,46 18,52 -18,52 -24,46', 'ink', { ink: 2.6 }); if (o.down) { P.shape('-24,-46 -18,-52 18,-52 24,-46 24,46 18,52 -18,52 -24,46', C.t('teal', -0.18), { ink: 2.6, shade: 3 }); P.oval(-12, -38, 5, 5, 'ink', { ink: 1.4 }); P.oval(2, 8, 17, 16, 'white', { ink: 1.8 }); P.shape('-10,9 -5,1 4,-1 11,4 15,8 10,15 2,18 -6,16', 'gold', { ink: 1.8 }); return; } P.shape('-20,-44! 20,-44! 20,44! -20,44!', o.screen || C.t('gold', 0.5), { ink: 0 }); if (o.draw) P.clip('-20,-44! 20,-44! 20,44! -20,44!', o.draw); }); }
// Row of rooftops for a skyline. seed picks the row.
export function roofs(P, y, o = {}) {
  const C = P.C, c = o.color || 'navy', s = o.seed || 1; let x = (o.x0 === undefined ? -30 : o.x0), i = 0; const x1 = o.x1 || 440, k = o.s || 1;
  while (x < x1) { const w = (46 + rnd(s + i) * 46) * k, h = (40 + rnd(s + i * 2.3) * 74) * k, r = rnd(s + i * 5.1), top = y - h; if (r < 0.55) P.shape(`${x},${y + 90 * k}! ${x},${top}! ${x + w * 0.5},${top - 30 * k}! ${x + w},${top}! ${x + w},${y + 90 * k}!`, c, { ink: o.ink === undefined ? 2.4 : o.ink, shade: o.shade || 0 }); else P.shape(`${x},${y + 90 * k}! ${x},${top}! ${x + w},${top + 3}! ${x + w},${y + 90 * k}!`, c, { ink: o.ink === undefined ? 2.4 : o.ink, shade: o.shade || 0 });
    if (r > 0.3 && r < 0.7) P.shape(`${x + w * 0.62},${top - 6}! ${x + w * 0.62},${top - 34 * k}! ${x + w * 0.62 + 11 * k},${top - 34 * k}! ${x + w * 0.62 + 11 * k},${top + 4}!`, c, { ink: o.ink === undefined ? 2 : o.ink });
    if (o.win) for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) if (rnd(s + i * 9 + a * 3 + b) < (o.lit || 0.5)) { const X = x + w * (0.2 + a * 0.36), Y = top + 12 * k + b * 24 * k; P.flat(`${X},${Y}! ${X + 9 * k},${Y}! ${X + 9 * k},${Y + 13 * k}! ${X},${Y + 13 * k}!`, o.win, 0.95); }
    x += w + (rnd(s + i * 4) * 6 - 2) * k; i++; }
}
export const gerald = jelly('gerald', _gerald, -44, 62);
