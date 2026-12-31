// More things to make words out of. (See words.js.)
//   A: where the letters go    k: 0 … 1, how far along    t: seconds
import { lerp, rnd, seg, ease, clamp01, poly, TAU, W } from './ink.js';
import { upright } from './folds.js';
import { card, spring, under } from './paper.js';
import { glyph, lay, turn, spots } from './glyph.js';
const S = Math.sin, cos = Math.cos, SHADE = 'rgba(23,17,28,.32)';
const blobs = (g, L, r, color, dx = 0, dy = 0) => { g.fillStyle = color; g.beginPath(); L.forEach(([x, y], i) => { const q = r * (0.8 + rnd(i * 3.7) * 0.45); g.moveTo(x + dx + q, y + dy); g.arc(x + dx, y + dy, q, 0, TAU); }); g.fill(); };
const every = (P, A, k, fn, m) => { for (const [n, r] of A.rows.entries()) for (const l of r.L) { const u = turn(P, k, l.i, A.n, m); if (u > 0) fn(l, r, u, n); } };

// A pattern to fill letters with, drawn once.
const PATS = {}; const pattern = (P, name, w, h, draw) => { const c = PATS[name] || (PATS[name] = (() => { const v = document.createElement('canvas'); v.width = w * 2; v.height = h * 2; const q = v.getContext('2d'); q.scale(2, 2); draw(q); return v; })()), p = P.g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(0.5)); return p; };

// Dug into something: sand, or flour. The bits that came out are piled up round the edge.
//   deep: the shady side of the groove   floor: the bottom of it   rim: what got pushed out   k: how far along
export function carved(P, text, x, y, size, { deep, floor, rim, lump = 6, k = 1, lead = 1, m = 1 }) {
  if (k <= 0) return; if (P.flip < 0) return upright(P, () => carved(P, text, W - x, y, size, { deep, floor, rim, lump, k, lead, m })); const A = lay(P, text, x, y, size, { gap: 0.035 }), g = P.g; A.rows.forEach((r, n) => { for (const l of r.L) if ((l.i + m) / (A.n + m) <= k + 0.001) P.at(l.x, y + n * size * lead, 1, (rnd(l.i * 7 + n) - 0.5) * 0.06, () => {
    const e = spots(l.c, A.size, 5).edge; blobs(g, e, lump + 1, SHADE, 1.5, 4.5); blobs(g, e, lump, rim); glyph(P, l.c, A.size, deep); g.save(); g.beginPath(); g.rect(-A.size, -A.size * 0.735 + 4, A.size * 2, A.size); g.clip(); P.at(1, 2.6, 1, 0, () => glyph(P, l.c, A.size, floor)); g.restore(); }); });
}

export const MORE = {
  // Cut out of the moon, craters and all, and let down on bits of thread.
  moonie(P, A, k, t) {
    const C = P.C, g = P.g, mk = (name, c) => pattern(P, name, 70, 64, q => { q.fillStyle = C.t(c, name === 'moon1' ? 0.62 : 0.12); q.fillRect(0, 0, 70, 64); for (const [x, y, r] of [[12, 14, 7], [38, 8, 4], [56, 26, 8], [27, 36, 5], [46, 50, 6], [9, 52, 5], [64, 58, 3]]) { q.fillStyle = C.t(c, name === 'moon1' ? 0.22 : -0.2); q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.fillStyle = C.t(c, name === 'moon1' ? 0.4 : -0.06); q.beginPath(); q.arc(x + 1.2, y + 1.4, r * 0.72, 0, TAU); q.fill(); } });
    const p1 = mk('moon1', 'gold'), p2 = mk('moon2', 'gold'), all = []; every(P, A, k, (l, r, u, n) => { const d = u >= 1 ? 1 : spring(u, 5), y = r.y - (1 - d) * 60, sw = P.still ? 0 : S(t * 1.3 + l.x * 0.02 + n) * 0.035; all.push([l, r, u, n, y, sw]); });
    for (const [l, r, , n, y] of all) { const up = n ? A.rows[n - 1].y - A.size * 0.1 : r.y - A.size * 1.5; if (n && (l.x < A.rows[n - 1].x0 + 8 || l.x > A.rows[n - 1].x1 - 8)) continue; P.stroke([l.x, up, l.x + 1, y - A.size * 0.5], 1.8, C.t('cream', -0.1), { flat: true }); }
    for (const w of [34, 22]) { g.save(); g.globalAlpha *= 0.1; for (const [l, , u, , y, sw] of all) if (u >= 1) P.at(l.x, y, 1, sw, () => glyph(P, l.c, A.size, null, w, C.t('gold', 0.6))); g.restore(); }
    for (const [l, , , n, y, sw] of all) P.at(l.x, y - A.size * 0.8, 1, sw + (rnd(l.i * 5) - 0.5) * 0.08, () => P.at(0, A.size * 0.8, 1, 0, () => { P.at(3, 6, 1, 0, () => glyph(P, l.c, A.size, null, 11, SHADE)); glyph(P, l.c, A.size, null, 11); glyph(P, l.c, A.size, n > 1 ? p2 : p1); }));
  },
  // Hedges, cut into letters. They grow.
  hedge(P, A, k, t) {
    const C = P.C, g = P.g; every(P, A, k, (l, r, u) => { const sp = spots(l.c, A.size, 6), h = u >= 1 ? 1 : 0.15 + u * 0.95, sway = P.still ? 0 : S(t * 1.5 + l.i) * 0.012; P.at(l.x, r.y, [1, h], sway, () => {
      const D = C.t('teal', -0.3), F = C.t('teal', 0.06); glyph(P, l.c, A.size, null, 13, SHADE); blobs(g, sp.edge, 5.4, C.ink, 0, 0); glyph(P, l.c, A.size, null, 9); blobs(g, sp.edge, 3.1, D); glyph(P, l.c, A.size, F, 3, D);
      blobs(g, sp.inside, 2.6, C.t('teal', 0.24), -1, -1); blobs(g, sp.edge.filter((p, i) => i % 2), 1.7, C.t('teal', 0.3), -0.8, -1);
      if (u >= 1) { const p = sp.edge[(2 + l.i * 5) % sp.edge.length], c = ['red', 'gold', 'pink'][l.i % 3]; for (let j = 0; j < 5; j++) P.dot(p[0] + cos(j / 5 * TAU) * 5, p[1] + S(j / 5 * TAU) * 5, 4.6, 'ink'); for (let j = 0; j < 5; j++) P.dot(p[0] + cos(j / 5 * TAU) * 4.6, p[1] + S(j / 5 * TAU) * 4.6, 3.5, 'cream'); P.dot(p[0], p[1], 3, c); }
    }); }, 5);
    // One bee, very busy.
    if (k >= 1 && !P.still) { const a = t * 0.9, r = A.rows[0], x = 200 + S(a) * 130, y = r.y - A.size * 0.9 + S(a * 2.3) * 16; P.at(x, y, [cos(a) < 0 ? -1 : 1, 1], 0, () => { for (const s of [-1, 1]) P.oval(-1 + s * 4, -9 + S(t * 50) * 2, 5, 7, 'white', { ink: 1.8 }); P.oval(0, 0, 10, 7.5, 'gold', { ink: 2.4 }); for (const x of [-3, 2]) P.stroke([x, -6, x, 6], 2.6, 'ink', { flat: true }); }); }
  },
  // Iced biscuits. Obviously there are biscuits.
  biscuits(P, A, k, t) {
    const C = P.C, sprinkle = ['red', C.t('teal', 0.1), 'gold', C.t('pink', -0.1)]; every(P, A, k, (l, r, u, n) => { const z = u >= 1 ? 1 : 1.9 - u * 0.9, D = n % 2 ? C.t('brown', -0.12) : C.t('gold', -0.24), E = n % 2 ? C.t('brown', -0.42) : C.t('gold', -0.48); P.at(l.x, r.y - (1 - u) * 70, z, (rnd(l.i * 5 + 2) - 0.5) * 0.16 + (1 - u) * 0.4, () => {
      P.at(6 + (1 - u) * 20, 10 + (1 - u) * 40, 1, 0, () => glyph(P, l.c, A.size, null, 27, SHADE)); glyph(P, l.c, A.size, null, 30); P.at(1.5, 3, 1, 0, () => glyph(P, l.c, A.size, null, 23, E)); glyph(P, l.c, A.size, null, 22, D);
      const ice = n % 2 ? C.t('pink', 0.5) : 'white'; P.at(0.6, 1.4, 1, 0, () => glyph(P, l.c, A.size, null, 8, E)); glyph(P, l.c, A.size, ice, 5, ice);
      spots(l.c, A.size, 13).inside.forEach(([x, y], i) => { const a = rnd(i * 7 + l.i) * TAU, X = x + (rnd(i + l.i * 2) - 0.5) * 5; P.stroke([X - cos(a) * 3.4, y - S(a) * 3.4, X + cos(a) * 3.4, y + S(a) * 3.4], 3, sprinkle[(i + l.i) % 4], { flat: true }); });
    }); });
  },
  // Little doors. There's something behind every one.
  doors(P, A, k, t) {
    const C = P.C, pal = ['gold', 'teal', 'red', 'pink'], h = A.size * 0.96; every(P, A, 1, (l, r) => { const u = P.still ? 1 : seg(k, l.i / (A.n + 3), (l.i + 3) / (A.n + 3)), w = l.w * 0.94, x = l.x - w / 2, y = r.y - A.size * 0.85, col = C.t(pal[(l.i * 3 + 1) % 4], 0), open = Math.ceil(u * 5) / 5, f = cos(open * 2.05); if (k < 0.02) return;
      under(P, poly(x - 3, y - 3, x + w + 3, y - 3, x + w + 3, y + h + 3, x - 3, y + h + 3), 7); P.shape(poly(x - 4, y - 4, x + w + 4, y - 4, x + w + 4, y + h + 4, x - 4, y + h + 4), 'cream', { ink: 3 }); P.shape(poly(x, y, x + w, y, x + w, y + h, x, y + h), C.t('navy', -0.5), { ink: 2.4 }); if (open > 0.15) { P.flat(poly(x, y, x + w, y, x + w, y + 9, x, y + 9), '#000', 0.4); P.at(l.x, r.y - A.size * 0.02, 1, 0, () => glyph(P, l.c, A.size * 0.92, 'cream')); }
      // the flap's hinged along the top
      const e = Math.abs(1 - Math.abs(f)) * 5, d = poly(x, y, x + w, y, x + w + e, y + h * f * (f < 0 ? 0.62 : 1), x - e, y + h * f * (f < 0 ? 0.62 : 1)); P.shape(d, f < 0 ? C.t(pal[(l.i * 3 + 1) % 4], 0.5) : col, { ink: 3 }); if (f > 0.4) P.at(l.x, y + h * f * 0.62, [1, f], 0, () => glyph(P, '?', A.size * 0.5, 'cream'));
    });
  },
  // Pressed on, one thumb at a time.
  thumbs(P, A, k, t) {
    const C = P.C, pat = pattern(P, 'thumb', 46, 58, q => { q.strokeStyle = C.t('red', 0.05); q.lineWidth = 2; for (let i = 1; i < 9; i++) { q.beginPath(); q.ellipse(23 + S(i) * 0.8, 31, i * 3.7, i * 5, 0.2, 0, TAU); q.stroke(); } }); every(P, A, k, (l, r, u) => { const z = u >= 1 ? 1 : 1.45 - u * 0.5; P.at(l.x, r.y - A.size * 0.36, [z, u >= 1 ? 1 : z * 0.86], (rnd(l.i * 3 + 1) - 0.5) * 0.14, () => P.at(0, A.size * 0.36, 1, 0, () => {
      P.at(4, 6, 1, 0, () => glyph(P, l.c, A.size, null, 16, SHADE)); glyph(P, l.c, A.size, null, 15); glyph(P, l.c, A.size, 'cream', 3, 'cream'); P.g.save(); P.g.globalAlpha *= 0.42; glyph(P, l.c, A.size, pat); P.g.restore();
    })); });
  },
  // Shh. They're sneaking past.
  tiptoe(P, A, k, t) {
    const C = P.C; every(P, A, k, (l, r, u, n) => { const walk = u < 1, q = walk ? u * 9 + l.i : 0, idle = !P.still && !walk && (Math.floor(t * 1.4) + l.i) % 7 === 0, up = walk ? Math.abs(S(q)) * 7 : idle ? 3 : 0, leg = A.size * 0.17, X = l.x - (1 - u) * 90; for (const s of [-1, 1]) { const lift = walk ? Math.max(0, S(q * 2 + s)) * 8 : idle && s > 0 ? 7 : 0, x = X + s * l.w * 0.2; P.limb([x, r.y - 6 - up, x + (walk ? s * 3 : 0), r.y + leg - lift], [7, 6], 'ink', { ink: 0 }); P.oval(x + 4, r.y + leg - lift + 1, 8, 4.4, l.i % 2 ? 'red' : 'gold', { ink: 2.4 }); }
      P.at(X, r.y - up, 1, (rnd(l.i * 3) - 0.5) * 0.08 + (walk ? S(q) * 0.1 : 0), () => { P.at(4, 6, 1, 0, () => glyph(P, l.c, A.size, null, 13, SHADE)); glyph(P, l.c, A.size, 'cream', 13); glyph(P, l.c, A.size, 'cream'); }); }, 6);
  },
  // Fold it, snip it, open it out. Every letter's holding hands.
  chain(P, A, k, t) {
    const C = P.C; A.rows.forEach((r, n) => { const u = P.still ? 1 : clamp01(k * 1.5 - n * 0.5), o = P.still ? 1 : Math.min(1.04, spring(u, 6)); if (u <= 0) return; const X = l => lerp(200, l.x, o), bob = l => P.still ? 0 : S(t * 2 + l.x * 0.03) * 2, words = []; r.L.forEach((l, i) => { const p = r.L[i - 1]; if (p) { const x0 = X(p), x1 = X(l); for (const dy of [-0.44]) { const y0 = r.y + A.size * dy + bob(p), y1 = r.y + A.size * dy + bob(l); P.stroke([x0, y0, x1, y1], 15, 'ink', { flat: true }); P.stroke([x0, y0, x1, y1], 8, C.t('red', 0), { flat: true }); } } });
      r.L.forEach((l, i) => { const odd = i % 2, f = Math.max(0.16, Math.min(1, o)); P.at(X(l), r.y + bob(l), [f, 1], (1 - Math.min(1, o)) * (odd ? 0.2 : -0.2), () => { P.at(4, 7, 1, 0, () => glyph(P, l.c, A.size, null, 14, SHADE)); glyph(P, l.c, A.size, null, 15); glyph(P, l.c, A.size, odd ? 'gold' : C.t('gold', 0.42), 2.5, odd ? 'gold' : C.t('gold', 0.42)); }); }); });
  },
  // Copy. Copy. Copy.
  copies(P, A, k, t) {
    const C = P.C, cols = ['cream', 'gold', 'red', C.t('teal', 0.1)], n = P.still ? 4 : Math.min(4, 1 + Math.floor(k * 4.2)); for (let i = n - 1; i >= 0; i--) for (const r of A.rows) { const f = P.still || k >= 1 ? 1 : clamp01(k * 4.2 - i + 0.35), d = i * 11 * f; for (const l of r.L) P.at(l.x + d * 0.35, r.y + d, 1, (rnd(l.i * 3) - 0.5) * 0.06, () => { if (i === n - 1) P.at(4, 8, 1, 0, () => glyph(P, l.c, A.size, null, 11, SHADE)); glyph(P, l.c, A.size, null, 11); glyph(P, l.c, A.size, cols[i], i ? 2 : 0, cols[i]); }); }
  },
  // Felt, sewn on. Somebody made these with a needle and a lot of patience.
  felt(P, A, k, t) {
    const C = P.C, g = P.g; let last = null; every(P, A, k, (l, r, u, n) => { last = [l, r, u]; const c = n % 2 ? 'gold' : 'cream', b = n % 2 ? C.t('red', -0.05) : C.t('teal', -0.06); P.at(l.x, r.y + (l.i % 2 ? 2 : -2), u >= 1 ? 1 : 0.8 + u * 0.2, (rnd(l.i * 5 + 1) - 0.5) * 0.12, () => { P.at(4, 7, 1, 0, () => glyph(P, l.c, A.size, null, 26, SHADE)); glyph(P, l.c, A.size, null, 28); glyph(P, l.c, A.size, null, 21, b); glyph(P, l.c, A.size, c, 6, c);
      g.save(); g.setLineDash([6.5, 5.5]); g.lineCap = 'round'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.font = `900 ${A.size}px "Londrina Solid"`; g.textAlign = 'center'; g.strokeStyle = b; if (u < 1) { g.setLineDash([6.5, 5.5 + (1 - u) * 30]); } g.strokeText(l.c, 0, 0); g.restore(); }); });
    if (last && k < 1 && !P.still) { const [l, r, u] = last, x = l.x + S(u * 14) * 16, y = r.y - A.size * (0.1 + u * 0.6); P.stroke([x, y, x + 60, y - 70, x + 150, y - 40, x + 260, y - 150], 2.6, 'red', { flat: true }); P.stroke([x, y, x - 26, y + 34], 6.4, 'ink', { flat: true }); P.stroke([x, y, x - 25, y + 33], 3, C.t('stone', 0.4), { flat: true }); }
  },
  // Punched right through the wall. That's what was behind it.
  holes(P, A, k, t) {
    const C = P.C, g = P.g; every(P, A, k, (l, r, u) => {
      P.at(l.x, r.y, 1, (rnd(l.i * 3 + 4) - 0.5) * 0.05, () => {
        for (const w of [44, 28]) { g.save(); g.globalAlpha *= 0.13 + (P.still ? 0 : S(t * 2 + l.i) * 0.03); glyph(P, l.c, A.size, null, w, C.t('gold', 0.4)); g.restore(); }
        glyph(P, l.c, A.size, null, 14); glyph(P, l.c, A.size, null, 8, C.t('navy', 0.34)); glyph(P, l.c, A.size, C.t('gold', -0.42), 3, 'ink'); P.at(0, A.size * 0.012, [0.97, 0.97], 0, () => glyph(P, l.c, A.size, C.t('gold', 0.55))); });
      // …and out it drops.
      const a = l.i / (A.n + 5), f = P.still ? 1 : clamp01((k - a) * (A.n + 5) / 6); if (f > 0 && f < 1) P.at(l.x + (rnd(l.i) - 0.5) * 90 * f, r.y + 14 * f + f * f * 760, 1 + f * 0.3, (rnd(l.i * 9) - 0.5) * 4 * f, () => { glyph(P, l.c, A.size, null, 10); glyph(P, l.c, A.size, C.t('navy', 0.18)); }); }, 2);
  },
  // Chalk. And he's keeping count.
  chalk(P, A, k, t) {
    const C = P.C, pat = pattern(P, 'chalk', 90, 90, q => { q.fillStyle = C.cream; q.fillRect(0, 0, 90, 90); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 420; i++) { q.globalAlpha = 0.25 + rnd(i) * 0.55; q.beginPath(); const x = rnd(i * 3.1) * 90, y = rnd(i * 5.7) * 90; q.ellipse(x, y, 0.5 + rnd(i * 2) * 2.4, 0.4 + rnd(i * 4) * 0.7, -0.7, 0, TAU); q.fill(); } });
    every(P, A, clamp01(k * 1.45), (l, r, u) => P.at(l.x, r.y, 1, (rnd(l.i * 3) - 0.5) * 0.1, () => { glyph(P, l.c, A.size, null, 15); P.g.save(); P.g.globalAlpha *= u; glyph(P, l.c, A.size, C.t('stone', -0.1)); glyph(P, l.c, A.size, pat); P.g.save(); P.g.globalAlpha *= 0.5; P.at(1.5, -1, 1, 0.012, () => glyph(P, l.c, A.size, null, 1.6, 'cream')); P.g.restore(); P.g.restore(); }));
    const m = P.still ? 10 : Math.floor(seg(k, 0.5, 1) * 10.01), r = A.rows[0], y = r.y - A.size * 0.74 - 38; for (let i = 0; i < m; i++) { const q = i % 5, x = 226 + Math.floor(i / 5) * 74 + (q < 4 ? q * 13 : 0), d = q < 4 ? [x + rnd(i) * 3, y, x - rnd(i * 2) * 3, y + 30] : [x - 9, y + 25, x + 49, y + 4]; P.stroke(d, 10, 'ink', { flat: true }); P.stroke(d, 4.4, i === 9 ? 'gold' : 'cream', { flat: true }); }
  },
};
export const HOWMORE = { moonie: { gap: 0.05, lead: 1.12, room: 196, over: 14 }, hedge: { gap: 0.1, lead: 1.02, room: 368, over: 8 }, biscuits: { gap: 0.13, lead: 1.14, room: 340, over: 16 }, doors: { gap: 0.2, lead: 1.42, room: 352, over: 34 }, thumbs: { gap: 0.03, lead: 1 }, tiptoe: { gap: 0.04, lead: 1.2 }, chain: { gap: 0.13, lead: 1.06, room: 352 }, copies: { gap: 0.03 }, felt: { gap: 0.13, lead: 1.1, room: 340, over: 14 }, holes: { gap: 0.05, lead: 1.02 }, chalk: { gap: 0.02, lead: 0.92 } };
