// The big words at the end of a reveal, made of whatever's lying about in the
// picture: washing on a line, label tape, cardboard, a sign with bulbs round it.
import { lerp, rnd, seg, ease, back, clamp01, poly, W, TAU } from './ink.js';
import { card, ripped, shift, spring, under, tape, peg } from './paper.js';
import { ripline } from './rips.js';
import { upright } from './folds.js';
const S = Math.sin, cos = Math.cos, FONT = '"Londrina Solid"';

// One letter, standing on 0,0.
const glyph = (P, c, size, fill, edge = 0, line = 'ink') => { const g = P.g; g.save(); g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (edge) { g.lineWidth = edge; g.strokeStyle = P.C[line] || line; g.strokeText(c, 0, 0); } if (fill) { g.fillStyle = P.C[fill] || fill; g.fillText(c, 0, 0); } g.restore(); };
// Where every letter goes. Same rules as ordinary lettering: it fits across, and
// on short phones it keeps clear of the top bar and the words at the bottom.
function lay(P, text, x, y, size, o = {}) {
  const g = P.g, rows = text.split('\n'), T = P.top || 0, gap = o.gap || 0, meas = z => { g.save(); g.font = `900 ${z}px ${FONT}`; const m = rows.map(r => [...r].map(c => g.measureText(c).width + gap * z)); g.restore(); return m; };
  let M = meas(size); const wide = Math.max(...M.map(m => m.reduce((a, b) => a + b, 0))), room = o.room || 346; if (wide > room) { size *= room / wide; M = meas(size); }
  const lh = size * (o.lead || 0.98), up = size * 0.74 + (o.over || 8); y = Math.max(y, T + 107 + up); if (T > 3) y = Math.max(T + 70 + up, Math.min(y, P.low - 196 - (rows.length - 1) * lh)); let i = 0;
  return { size, lh, y, rows: rows.map((r, n) => { const w = M[n].reduce((a, b) => a + b, 0); let cx = x - w / 2; return { w, x0: x - w / 2, x1: x + w / 2, y: y + n * lh, L: [...r].map((c, j) => { const l = { c, w: M[n][j], x: cx + M[n][j] / 2, i }; cx += M[n][j]; if (c !== ' ') i++; return l; }).filter(l => l.c !== ' ') }; }), n: i };
}
// How far along letter i is. (0 … 1, in three poses.)
const turn = (P, k, i, n, m = 3) => P.still ? 1 : Math.ceil(clamp01((k * (n + m) - i) / m) * 4) / 4;

const KINDS = {
  // Washing, on a line.
  pegs(P, A, k, t) {
    const C = P.C; A.rows.forEach((r, n) => {
      const top = r.y - A.size * 0.74 - 12, rope = P.still ? 1 : seg(k, n * 0.12, n * 0.12 + 0.22), sag = x => top + S(x / W * Math.PI) * 9, d = []; for (let x = -10; x <= lerp(-10, 410, rope); x += 20) d.push([x, sag(x)]); if (d.length > 1) { P.stroke(shift(d, 2, 5), 3, 'rgba(23,17,28,.3)', { flat: true }); P.stroke(d, 4.4, 'ink', { flat: true }); P.stroke(d, 2, 'cream', { flat: true }); }
      for (const l of r.L) { const u = turn(P, k * 1.15 - 0.1, l.i, A.n); if (u <= 0) continue; const X = l.x, Y = sag(X), sw = P.still ? 0 : S(t * 2.1 + l.i * 1.3) * 0.045 + (1 - u) * S(u * 9 + l.i) * 0.5; P.at(X, Y - (1 - u) * 30, 1, sw, () => { P.at(3, A.size * 0.74 + 16, 1, 0, () => glyph(P, l.c, A.size, null, 14, 'rgba(23,17,28,.3)')); P.at(0, A.size * 0.74 + 10, 1, 0, () => { glyph(P, l.c, A.size, n ? 'gold' : 'cream', 13); glyph(P, l.c, A.size, n ? 'gold' : 'cream'); }); peg(P, 0, 4, l.i % 2 ? 'red' : C.t('teal', 0.15)); }); }
    });
  },
  // A sign with bulbs all the way round, let down on two ropes.
  bulbs(P, A, k, t) {
    const C = P.C, a = A.rows[0], b = A.rows[A.rows.length - 1], w = Math.max(...A.rows.map(r => r.w)) / 2 + 34, cx = (a.x0 + a.x1) / 2, y0 = a.y - A.size * 0.74 - 34, y1 = b.y + 30, z = P.still ? 1 : spring(seg(k, 0, 0.6), 7), sw = P.still ? 0 : S(t * 1.5) * 0.012 + (1 - clamp01(k * 1.3)) * 0.05;
    P.at(cx, -80 - (1 - z) * (y1 + 100), 1, sw, () => P.at(-cx, 80, 1, 0, () => {
      for (const s of [-1, 1]) { P.stroke([cx + s * w * 0.7, -90, cx + s * w * 0.7, y0 + 20], 7, 'ink', { flat: true }); P.stroke([cx + s * w * 0.7, -90, cx + s * w * 0.7, y0 + 20], 3, 'gold', { flat: true }); }
      const N = 11, d = [[cx - w, y1, true], [cx - w, y0 + 34, true]]; for (let i = 1; i < N; i++) d.push([cx - w * cos(i / N * Math.PI), y0 + 34 - S(i / N * Math.PI) * 40]); d.push([cx + w, y0 + 34, true], [cx + w, y1, true]); card(P, d, 'red', { t: 7, lift: 12, ink: 4 }); const inn = d.map(([x, y, f]) => [cx + (x - cx) * 0.9, (y0 + y1) / 2 + (y - (y0 + y1) / 2) * 0.86, f]); P.stroke([...inn, inn[0]], 3, C.t('red', -0.35), { flat: true });
      const ring = d.map(([x, y]) => [cx + (x - cx) * 0.95, (y0 + y1) / 2 + (y - (y0 + y1) / 2) * 0.93]); ring.push(ring[0]); let left = 0, m = 0; for (let i = 1; i < ring.length; i++) { const [ax, ay] = ring[i - 1], [bx, by] = ring[i], L = Math.hypot(bx - ax, by - ay); let at = left; while (at < L) { const x = lerp(ax, bx, at / L), y = lerp(ay, by, at / L), on = P.still || k < 1 || (m + Math.floor(t * 2.5)) % 3; if (on) P.oval(x, y, 9, 9, C.t('gold', 0.2), { ink: 0 }); P.oval(x, y, 6, 6, on ? C.t('gold', 0.62) : C.t('gold', -0.3), { ink: 2 }); at += 24; m++; } left = at - L; }
      for (const r of A.rows) for (const l of r.L) P.at(l.x, r.y - 2, 1, (rnd(l.i * 3) - 0.5) * 0.05, () => { P.at(4, 6, 1, 0, () => glyph(P, l.c, A.size, null, 9, C.t('red', -0.5))); glyph(P, l.c, A.size, 'cream', 9); });
    }));
  },
  // Cut out of a box: thick, brown, and you can see the wiggly middle along the edge.
  cardboard(P, A, k, t) {
    const C = P.C, g = P.g, q0 = C.t('wood', 0.5), c = document.createElement('canvas'); c.width = 7; c.height = 7; const q = c.getContext('2d'); q.fillStyle = C.t('wood', -0.34); q.fillRect(0, 0, 7, 7); q.fillStyle = C.t('wood', 0.3); q.fillRect(0, 0, 3, 7); const pat = g.createPattern(c, 'repeat');
    for (const r of A.rows) for (const l of r.L) { const u = turn(P, k, l.i, A.n); if (u <= 0) continue; P.at(l.x, r.y + (l.i % 2 ? 5 : -3), [1, u >= 1 ? 1 : 0.25 + u * 0.85], (rnd(l.i * 5) - 0.5) * 0.12, () => {
      P.at(9, 13, 1, 0, () => glyph(P, l.c, A.size, null, 10, 'rgba(23,17,28,.3)')); glyph(P, l.c, A.size, null, 11); for (let i = 7; i > 0; i--) P.at(i * 0.8, i * 1.1, 1, 0, () => glyph(P, l.c, A.size, null, 9)); for (let i = 6; i > 0; i--) P.at(i * 0.8, i * 1.1, 1, 0, () => glyph(P, l.c, A.size, pat, 3.4, pat)); glyph(P, l.c, A.size, q0, 5, 'ink'); glyph(P, l.c, A.size, q0, 1.4, C.t('wood', 0.78));
      if (l.i % 4 === 1) tape(P, 2, -A.size * 0.62, 30, 0.4 + rnd(l.i) * 0.5); }); }
  },
  // Off a label maker. Clunk, clunk, clunk.
  label(P, A, k) {
    const C = P.C; A.rows.forEach((r, n) => { const h = A.size * 1.02, m = r.L.length, u = P.still ? 1 : Math.ceil(clamp01(k * A.rows.length * 1.05 - n) * (m + 1)) / (m + 1); if (u <= 0) return; const x0 = r.x0 - 26, x1 = lerp(r.x0 - 10, r.x1 + 26, u), y = r.y - A.size * 0.37, tilt = [-0.035, 0.025, -0.02][n % 3]; P.at(200, y, 1, tilt, () => P.at(-200, 0, 1, 0, () => {
      const d = [[x0, -h / 2, true], [x1, -h / 2, true], [x1 - 6, -h / 4, true], [x1, 0, true], [x1 - 6, h / 4, true], [x1, h / 2, true], [x0, h / 2, true]], c = n % 2 ? 'teal' : 'red'; card(P, d, c, { t: 3, lift: 9, ink: 3.6 }); P.flat(poly(x0 + 4, -h / 2 + 5, x1 - 6, -h / 2 + 5, x1 - 6, -h / 2 + 11, x0 + 4, -h / 2 + 11), C.t(c, 0.3), 0.7); P.flat(poly(x0 + 4, h / 2 - 10, x1 - 8, h / 2 - 10, x1 - 8, h / 2 - 5, x0 + 4, h / 2 - 5), C.t(c, -0.3), 0.7);
      r.L.forEach((l, i) => { if ((i + 1) / (m + 1) > u + 0.001) return; P.at(l.x, A.size * 0.36, 1, 0, () => { P.at(2, 3.4, 1, 0, () => glyph(P, l.c, A.size, null, 7, C.t(c, -0.42))); P.at(-1.6, -2, 1, 0, () => glyph(P, l.c, A.size, null, 5, C.t(c, 0.4))); glyph(P, l.c, A.size, 'white'); }); }); })); });
  },
  // One fat shiny sticker, slapped on a row at a time.
  slap(P, A, k, t) {
    const C = P.C, N = A.rows.length; A.rows.forEach((r, n) => { const u = P.still ? 1 : seg(k, n / N, n / N + 0.3); if (u <= 0) return; const z = [1.5, 1.22, 0.95, 1][Math.min(3, Math.floor(u * 4))], up = z > 1 ? (z - 1) * 60 : 0; P.at(200, r.y - A.size * 0.36 - up, z, (n % 2 ? 0.03 : -0.045) + (z - 1) * 0.2, () => P.at(-200, A.size * 0.36, 1, 0, () => {
      for (const l of r.L) P.at(l.x + 4 + up * 0.3, 8 + up * 0.5, 1, 0, () => glyph(P, l.c, A.size, null, 34, 'rgba(23,17,28,.34)')); for (const l of r.L) P.at(l.x, 0, 1, 0, () => glyph(P, l.c, A.size, null, 37)); for (const l of r.L) P.at(l.x, 0, 1, 0, () => glyph(P, l.c, A.size, 'white', 30, 'white')); for (const l of r.L) P.at(l.x, 0, 1, 0, () => glyph(P, l.c, A.size, n % 2 ? 'red' : 'gold', 9));
      for (const l of r.L) P.at(l.x, 0, 1, 0, () => { glyph(P, l.c, A.size, n % 2 ? 'red' : 'gold'); }); })); });
  },
  // Rough strips of black paper. That's how the shadow does it.
  strips(P, A, k) {
    const C = P.C, N = A.rows.length; A.rows.forEach((r, n) => { const u = P.still ? 1 : seg(k, n / (N + 0.4), n / (N + 0.4) + 0.34); if (u <= 0) return; const s = n % 2 ? 1 : -1, slide = (1 - Math.min(1, Math.ceil(u * 4) / 4)) * 420 * s, h = A.size * 1.02; P.at(200 + slide, r.y - A.size * 0.36, 1, s * 0.022, () => {
      ripped(P, -r.w / 2 - 24, -h / 2, r.w + 48, h, C.t('navy', -0.62), { torn: 'lrtb', amp: 5, step: 11, rim: 5, seed: 3 + n * 5, lift: 10 }); for (const l of r.L) P.at(l.x - 200, A.size * 0.36, 1, (rnd(l.i * 7) - 0.5) * 0.12, () => { glyph(P, l.c, A.size * 0.94, 'cream'); }); }); });
  },
  // Building blocks. (The sort with a letter on every side.)
  blocks(P, A, k, t) {
    const C = P.C, pal = ['red', 'teal', 'gold', 'navy']; for (const r of A.rows) for (const l of r.L) { const u = P.still ? 1 : clamp01((k * (A.n + 4) - l.i) / 4); if (u <= 0) continue; const b = l.w * 0.94, drop = P.still || u >= 1 ? 0 : (1 - Math.ceil(u * 5) / 5) * -150, c = pal[l.i * 3 % 4], e = b * 0.17; P.at(l.x, r.y - A.size * 0.36 + drop, 1, (rnd(l.i * 9) - 0.5) * 0.14 * (1 + (1 - u) * 6), () => {
      const q = b / 2; if (u >= 1) under(P, poly(-q, -q, q + e, -q, q + e, q, -q, q), 8); P.shape(poly(-q, -q, -q + e, -q - e, q + e, -q - e, q, -q), C.t(c, 0.35), { ink: 3 }); P.shape(poly(q, -q, q + e, -q - e, q + e, q - e, q, q), C.t(c, -0.32), { ink: 3 }); P.shape(poly(-q, -q, q, -q, q, q, -q, q), c, { ink: 3.4 }); P.shape(poly(-q * 0.76, -q * 0.76, q * 0.76, -q * 0.76, q * 0.76, q * 0.76, -q * 0.76, q * 0.76), C.t('cream', 0.05), { ink: 2 }); P.at(0, b * 0.33, 1, 0, () => glyph(P, l.c, b * 0.92, c === 'gold' ? 'ink' : c)); }); }
  },
  // Lovely letters. Something's been at them.
  bitten(P, A, k, t) {
    const g = P.g, eat = P.still ? 1 : seg(k, 0.72, 1), w = seg(k, 0, 0.7), all = A.rows.flatMap(r => r.L.map(l => [l, r])), who = [all[0], all[Math.floor(all.length / 2) - 1], all[all.length - 2]];
    // Three mouthfuls: [x, y, size, which way it bit]
    const B = who.map(([l, r], j) => [l.x + l.w * [-0.5, 0.42, 0.5][j], r.y - A.size * [0.8, -0.02, 0.82][j], A.size * 0.2, [0.7, 3.9, -0.7][j]]).filter((b, j) => eat * 3.2 > j + 0.4);
    const tooth = ([x, y, r, a], [dx, dy, q]) => { const X = x + (dx * cos(a) - dy * S(a)) * r, Y = y + (dx * S(a) + dy * cos(a)) * r; g.beginPath(); g.rect(-200, -200, 900, 1500); g.moveTo(X + r * q, Y); g.arc(X, Y, r * q, 0, TAU, true); g.clip(); };
    g.save(); for (const b of B) for (const m of [[0, 0, 1], [-0.86, 0.34, 0.72], [0.8, 0.46, 0.7]]) tooth(b, m);
    for (const [l, r] of all) { const u = turn(P, w, l.i, A.n); if (u > 0) P.at(l.x, r.y, u >= 1 ? 1 : 0.6 + u * 0.5, (rnd(l.i * 3) - 0.5) * 0.08, () => { glyph(P, l.c, A.size, 'cream', 15); glyph(P, l.c, A.size, 'cream'); }); } g.restore();
    B.forEach(([x, y, r], i) => { for (let j = 0; j < 3; j++) { const f = P.still || k >= 1 ? 1 : clamp01(eat * 3.2 - i - 0.4), X = x + (rnd(i * 7 + j) - 0.5) * r * 2.2, Y = y + r * 1.1 + f * (6 + rnd(i + j * 3) * 20); P.shape(poly(X - 4, Y - 3, X + 3, Y - 4, X + 4, Y + 3, X - 2, Y + 4), 'cream', { ink: 2.2 }); } });
  },
  // A present's label, on a bit of string.
  gift(P, A, k, t) {
    const C = P.C, r = A.rows[0], z = P.still ? 1 : spring(seg(k, 0, 0.55), 6), sw = P.still ? 0 : S(t * 1.7) * 0.02 + (1 - clamp01(k * 1.4)) * 0.25, h = A.size * 1.32, y = r.y - A.size * 0.37, x0 = r.x0 - 66, x1 = r.x1 + 22; P.at(x0 + 26, y, [z, z], sw - 0.03, () => P.at(-x0 - 26, 0, 1, 0, () => {
      const d = [[x0, -h * 0.2, true], [x0 + 30, -h / 2, true], [x1, -h / 2, true], [x1, h / 2, true], [x0 + 30, h / 2, true], [x0, h * 0.2, true]]; card(P, d, 'cream', { t: 5, lift: 12, ink: 4 }); const c = (x0 + x1) / 2, m = d.map(([x, y, f]) => [c + (x - c) * 0.95, y * 0.86, f]); P.stroke([...m, m[0]], 3, 'red', { flat: true });
      for (let i = 0; i < 9; i++) { const X = lerp(x0 + 48, x1 - 18, i / 8); for (const s of [-1, 1]) P.oval(X, s * h * 0.385, 3.4, 3.4, i % 2 ? 'teal' : 'red', { ink: 0 }); } P.oval(x0 + 25, 0, 9, 9, 'gold', { ink: 3 }); P.oval(x0 + 25, 0, 4.4, 4.4, '#17111c', { ink: 0 }); for (const [w, c] of [[6, 'ink'], [3, 'red']]) P.stroke([x0 + 25, 0, x0 - 6, -40, x0 + 20, -h * 0.5 - 46, x0 + 56, -h * 0.5 - 80], w, c, { flat: true });
      for (const l of r.L) { const u = turn(P, k * 1.4 - 0.45, l.i, A.n); if (u > 0) P.at(l.x, A.size * 0.36, 1, (rnd(l.i * 3) - 0.5) * 0.06, () => { P.g.save(); P.g.globalAlpha *= u; glyph(P, l.c, A.size * 0.94, 'ink'); P.g.restore(); }); } }));
  },
  // Half of it's his, half of it's yours. Same rip, straight down the middle.
  split(P, A, k, t, o) {
    const C = P.C, L = o.rip || ripline(200), go = side => { for (const r of A.rows) for (const l of r.L) { const u = turn(P, k, l.i, A.n); if (u <= 0) continue; P.at(l.x, r.y, u >= 1 ? 1 : 1.3 - u * 0.3, (rnd(l.i * 3 + 2) - 0.5) * 0.07, () => { side < 0 ? glyph(P, l.c, A.size, 'cream', 16) : glyph(P, l.c, A.size, 'red', 26, 'ink'); if (side < 0) glyph(P, l.c, A.size, 'cream'); else { glyph(P, l.c, A.size, null, 16, 'white'); glyph(P, l.c, A.size, 'red'); } }); } };
    P.clip([[-40, -60, true], ...L, [-40, 960, true]], () => go(-1)); P.clip([[440, -60, true], ...L, [440, 960, true]], () => go(1));
  },
};
const HOW = { blocks: { gap: 0, room: 372 }, label: { gap: 0.07, room: 330, lead: 1.16 }, strips: { gap: 0.02, lead: 1.06, room: 330 }, slap: { gap: 0.03, lead: 1.02, room: 334, over: 20 }, pegs: { gap: 0.06, lead: 1.16, over: 10 }, bulbs: { room: 262, lead: 0.92, over: 40 }, gift: { room: 270, over: 12 }, cardboard: { gap: 0.09, room: 356 }, bitten: { lead: 0.94 }, split: {} };
export function words(P, kind, text, x, y, size, k, t = 0, o = {}) {
  if (k <= 0) return; if (P.flip < 0) return upright(P, () => words(P, kind, text, W - x, y, size, k, t, o)); const h = Object.assign({}, HOW[kind], o), A = lay(P, text, x, y, size, h);
  if (kind === 'blocks') { const n = Math.max(...text.split('\n').map(r => [...r].length)), w = Math.min(h.block || 66, 366 / n); let i = 0; A.size = w; A.lh = w * 1.12; const T = P.top || 0; let y0 = Math.max(y, T + 118 + w * 0.6); if (T > 3) y0 = Math.min(y0, P.low - 210 - (A.rows.length - 1) * A.lh); A.rows = text.split('\n').map((r, m) => { const all = [...r], W0 = all.length * w; return { y: y0 + m * A.lh, w: W0, x0: x - W0 / 2, x1: x + W0 / 2, L: all.map((c, j) => ({ c, w, x: x - W0 / 2 + (j + 0.5) * w, i: c === ' ' ? -1 : i++ })).filter(l => l.i >= 0) }; }); A.n = i; }
  KINDS[kind](P, A, k, t, h);
  // Who says so?
  if (o.by) { const r = A.rows[0], up = h.over || 8; P.letters('LEMON', x, r.y - up + 2, A.size, 'cream', { by: o.by, alpha: 0, write: clamp01(k * 1.2), weight: 900, says: r.x0 }); }
}
