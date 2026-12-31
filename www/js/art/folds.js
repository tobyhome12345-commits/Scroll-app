// More ways for a picture to come apart. Every reveal gets its own trick, so
// most of these are only ever used once.
import { rnd, seg, ease, lerp, clamp01, poly, back, W, H, TAU } from './ink.js';
import { under, card, shift, tape } from './paper.js';
const S = Math.sin, cos = Math.cos;

// A rectangle out of a kept picture, drawn wherever we happen to be.
export function piece(P, St, pic, x, y, w, h) { const g = P.g; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); St.put(P, pic); g.restore(); }
// Just its outline, filled in with one colour. (what's left when somebody's been cut out)
export function outline(St, name, pic, color) { return St.keep(name, P => { const g = P.g; St.put(P, pic); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = P.C[color] || color; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }); }

// Rolled up from the bottom, like a poster. y: how far up it's got.
export function rolled(P, St, pic, y, o = {}) {
  const C = P.C, k = clamp01(1 - y / H), r = 15 + k * 24, T = P.top || 0; if (y < T - r * 2) return; piece(P, St, pic, -20, T - 10, W + 40, y - T + 10); P.flat(poly(-20, y + r, W + 20, y + r, W + 20, y + r + 26 + k * 20, -20, y + r + 26 + k * 20), '#17111c', 0.28);
  P.shape([[-16, y - r, true], [W + 16, y - r - 2, true], [W + 16, y + r, true], [-16, y + r + 2, true]], C.t('cream', -0.03), { ink: 4 }); for (const [q, a] of [[-0.55, 0.3], [0.42, 0.16], [0.7, 0.2]]) P.stroke([-14, y + r * q, W * 0.4, y + r * q + 1.5, W + 14, y + r * q], 2.2 + q, C.t('brown', 0.2 + a), { flat: true }); P.flat(poly(-16, y - r * 0.35, W + 16, y - r * 0.4, W + 16, y - r * 0.05, -16, y), 'white', 0.5);
}

// Folded up sideways like a concertina, into the left-hand edge. k: 0 flat … 1 gone.
export function concertina(P, St, pic, k, n = 8) {
  const g = P.g, T = (P.top || 0) - 20, B = (P.low || H) + 40, w = W / n, a = clamp01(k * 1.08) * Math.PI / 2, f = Math.max(0.02, cos(a)); let x = -k * k * 60; for (let i = 0; i < n; i++) { const fw = w * f, dy = S(a) * 15, up = i % 2; g.save(); g.transform(f, (up ? -1 : 1) * dy / w, 0, 1, x, up ? dy : 0); g.beginPath(); g.rect(-0.6, T, w + 1.2, B - T); g.clip(); g.translate(-i * w, 0); St.put(P, pic); g.restore(); const y = up ? dy : 0, y1 = up ? 0 : dy; P.flat([[x, T + y, true], [x + fw, T + y1, true], [x + fw, B, true], [x, B, true]], up ? '#17111c' : 'white', (up ? 0.34 : 0.16) * clamp01(k * 2.4)); if (k > 0.03) P.stroke([x + fw, T, x + fw, B], 2, up ? 'white' : '#17111c', { flat: true }); x += fw; }
  if (k > 0.03) { P.flat(poly(x, T, x + 26, T, x + 10, B, x, B), '#17111c', 0.3); P.stroke([x, T, x, B], 4, 'ink', { flat: true }); } return x;
}

// Blades of paper closing round a hole. r: how big the hole is.
export function iris(P, x, y, r, n, cols, turn = 0) {
  for (let i = 0; i < n; i++) { const a = i / n * TAU + turn + r * 0.0016, L = 900, at = (q, d) => [x + cos(a) * q - S(a) * d, y + S(a) * q + cos(a) * d, true], w = L * 0.62, d = [at(r, -w), at(r + 6, w * 0.5), at(r + L, w * 1.4), at(r + L, -w)]; P.flat(shift(d, -cos(a) * 9, 7 - S(a) * 9), '#17111c', 0.24); P.shape(d, cols[i % cols.length], { ink: 3.4 }); }
}

// Something's come through the page, from behind. Flaps bent back all the way round.
// draw(): whatever's coming out of it. k: 0 … 1.
export function punched(P, x, y, r, k, draw, o = {}) {
  if (k <= 0) return; const C = P.C, n = o.n || 9, q = back(clamp01(k)), sq = o.sq || 0.7, sd = o.seed || 1, R = r * q, rim = i => { const a = i / n * TAU + rnd(sd + i) * 0.3, v = 0.86 + rnd(sd * 3 + i) * 0.26; return [x + cos(a) * R * v, y + S(a) * R * v * sq, true]; }, hole = Array.from({ length: n }, (_, i) => rim(i));
  const flap = i => { const A = hole[i], B = hole[(i + 1) % n], mx = (A[0] + B[0]) / 2 - x, my = (A[1] + B[1]) / 2 - y, l = Math.hypot(mx, my) || 1, far = r * (0.34 + rnd(sd + i * 5) * 0.3) * q, d = [A, [A[0] * 0.3 + B[0] * 0.7 + mx / l * far, A[1] * 0.3 + B[1] * 0.7 + my / l * far, true], B]; P.flat(shift(d, 4, 7), '#17111c', 0.3); P.shape(d, 'white', { ink: 2.8, shade: 3 }); };
  // the ones at the back, the dark, whoever it is, then the ones at the front
  for (let i = 0; i < n; i++) if ((hole[i][1] + hole[(i + 1) % n][1]) / 2 < y) flap(i); P.shape(hole, '#120e18', { ink: 3 }); if (draw) { P.g.save(); P.g.beginPath(); const F = hole.filter(p => p[1] >= y - 1).sort((a, b) => a[0] - b[0]); P.trace(P.line([[-60, -200, true], [W + 60, -200, true], [W + 60, y, true], ...F.reverse(), [-60, y, true]], true)); P.g.clip(); draw(); P.g.restore(); } for (let i = 0; i < n; i++) if ((hole[i][1] + hole[(i + 1) % n][1]) / 2 >= y) flap(i);
}

// A folded paper spring between two points. (two strips, folded over and over each other)
export function boing(P, x0, y0, x1, y1, w, cols, o = {}) {
  const n = o.n || 9, l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l, nx = -uy, ny = ux; for (let i = 0; i < n; i++) { const a = i / n * l, b = (i + 1) / n * l, s = i % 2 ? 1 : -1, bend = S(i / n * Math.PI) * (o.bend || 0), at = (d, v) => [x0 + ux * d + nx * (v + bend), y0 + uy * d + ny * (v + bend), true]; P.shape([at(a - 2, -w / 2), at(a - 2, w / 2), at(b + 3 + s * 2, w / 2 * 1.04), at(b + 3 - s * 2, -w / 2 * 1.04)], cols[i % 2], { ink: 3 }); P.flat([at(a - 2, -w / 2), at(a - 2, w / 2), at(a + (b - a) * 0.4, w / 2), at(a + (b - a) * 0.4, -w / 2)], '#17111c', 0.2); }
}

export const splitpin = (P, x, y, r = 7) => { P.dot(x + 1.5, y + 3, r, 'rgba(23,17,28,.35)'); P.oval(x, y, r, r * 0.95, 'gold', { ink: 2.6, shade: 2 }); P.dot(x - r * 0.3, y - r * 0.32, r * 0.24, 'white'); };

// Who says so? The same little sticker everybody gets.
export function says(P, who, x, y) { const [name, bg, fg] = { shadow: ['THE SHADOW', 'ink', 'cream'], me: ['ME', 'teal', 'cream'], juno: ['JUNO', 'gold', 'ink'] }[who]; P.at(x, y, 1, -0.06, () => { const w = name.length * 6.2 + 14; P.shape([[-w, -17, true], [w, -18, true], [w + 2, 16, true], [-w - 1, 17, true]], bg, { ink: 3, line: who === 'shadow' ? P.C.cream : undefined }); P.letters(name, 0, 9, 25, fg, { weight: 900 }); }); }

// Some posts get drawn the other way round. Writing never is.
export function upright(P, fn) { if (!(P.flip < 0)) return fn(); const g = P.g; g.save(); g.translate(W, 0); g.scale(-1, 1); P.flip = 1; try { fn(); } finally { P.flip = -1; g.restore(); } }

// Words cut out one letter at a time and thrown at the page. k: 0 … 1.
export function tiles(P, text, x, y, size, k, o = {}) {
  if (k <= 0) return; if (P.flip < 0) return upright(P, () => tiles(P, text, W - x, y, size, k, o));
  const C = P.C, g = P.g, rows = text.split('\n'), pal = o.cols || ['cream', 'red', 'gold', 'cream'], n = text.replace(/\s/g, '').length; g.save(); g.font = `900 ${size}px "Londrina Solid"`; const M = rows.map(r => [...r].map(c => c === ' ' ? size * 0.24 : g.measureText(c).width + size * 0.2)); g.restore(); const wide = Math.max(...M.map(m => m.reduce((a, b) => a + b, 0))), z = Math.min(1, (o.room || 372) / wide); let i = 0; const T = P.top || 0; y = Math.max(y, T + (o.by ? 128 : 84) + size * 0.4 * z);
  rows.forEach((r, ri) => { let cx = x - M[ri].reduce((a, b) => a + b, 0) * z / 2; const cy = y + ri * size * 1.16 * z; [...r].forEach((c, j) => { const w = M[ri][j] * z; if (c !== ' ') { const s = rnd(i * 3.3 + 1), u = P.still ? (k > 0 ? 1 : 0) : clamp01((k * (n + 4) - i) / 4), f = u >= 1 ? 0 : 1 - Math.ceil(u * 4) / 4; if (u > 0) P.at(cx + w / 2, cy - f * 26 + (rnd(i * 7) - 0.5) * size * 0.1, z * (1 + f * 0.7), (s - 0.5) * 0.2 + f * (s - 0.5) * 2, () => { const hw = w / z / 2 - 1, hh = size * 0.58, bg = pal[(i * 3 + ri) % pal.length], dark = bg === 'ink' || bg === 'red' || bg === 'teal' || bg === 'navy', q = m => (rnd(i * 11 + m) - 0.5) * size * 0.1, d = [[-hw + q(1), -hh + q(2), true], [hw + q(3), -hh + q(4), true], [hw + q(5), hh + q(6), true], [-hw + q(7), hh + q(8), true]]; card(P, d, bg, { t: 3, lift: 6 + f * 24, ink: 3 }); P.letters(c, 0, size * 0.35, size, dark ? 'cream' : 'ink', { weight: 900 }); }); i++; } cx += w; }); });
  if (o.by) says(P, o.by, Math.max(84, x - wide * z / 2 + 54), y - size * 0.6 * z - 17);
}
