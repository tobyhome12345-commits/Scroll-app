// Things you can do to a sheet of card: cut it, tear it, tape it, staple it,
// curl its corner, sew it back together. All of it drawn with the same brush.
// (Positions: x, y, w, h in whatever space we're drawing in.)
import { rnd, poly, lerp, clamp01, TAU } from './ink.js';
const S = Math.sin;

// ── stop-motion ──────────────────────────────────────────
// Eight poses a second, each one nudged a hair by whoever's moving the paper.
export const step = (t, fps = 8) => Math.floor(t * fps) / fps;
// Draw something at x, y, sitting slightly differently every pose. (calm: it stays put.)
export function nudge(P, x, y, s, a, fn, seed = 1, much = 1) { const f = P.still ? 0 : (P.pose || 0) + seed * 13; P.at(x + (P.still ? 0 : (rnd(f) - 0.5) * 1.5 * much), y + (P.still ? 0 : (rnd(f + 0.4) - 0.5) * 1.5 * much), s, a + (P.still ? 0 : (rnd(f + 0.7) - 0.5) * 0.022 * much), fn); }

// ── edges ────────────────────────────────────────────────
// A torn run from a to b (b itself left out, so runs join up).
export function jag(x0, y0, x1, y1, o = {}) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(3, Math.round(l / (o.step || 11))), nx = -(y1 - y0) / l, ny = (x1 - x0) / l, r = [], sd = o.seed || 1, am = o.amp === undefined ? 5 : o.amp;
  for (let i = 0; i < n; i++) { const u = (i + (i ? (rnd(sd + i * 3.1) - 0.5) * 0.7 : 0)) / n, d = (o.into || 0) + (i ? (rnd(sd * 1.7 + i) - 0.5) * 2 * am + S(i * 0.8 + sd) * am * 0.7 : 0); r.push([lerp(x0, x1, u) + nx * d, lerp(y0, y1, u) + ny * d, true]); } return r;
}
// A sheet cut by hand. torn: which sides were ripped instead ('t', 'r', 'b', 'l').
export function sheetPts(x, y, w, h, o = {}) {
  const T = o.torn || '', q = o.wob === undefined ? 1.6 : o.wob, sd = o.seed || 1, j = i => (rnd(sd * 5 + i) - 0.5) * 2 * q, c = [[x + j(1), y + j(2)], [x + w + j(3), y + j(4)], [x + w + j(5), y + h + j(6)], [x + j(7), y + h + j(8)]], r = [], into = o.into || 0;
  'trbl'.split('').forEach((s, i) => { const a = c[i], b = c[(i + 1) % 4]; if (T.includes(s)) r.push(...jag(...a, ...b, { seed: sd + i * 7 + (o.vary || 0), amp: o.amp, step: o.step, into })); else { r.push([a[0], a[1], true]); const m = 0.35 + rnd(sd + i) * 0.3; r.push([lerp(a[0], b[0], m) + (i % 2 ? j(9 + i) : 0), lerp(a[1], b[1], m) + (i % 2 ? 0 : j(9 + i)), false]); } }); return r;
}
export const shift = (d, dx, dy) => d.map(p => [p[0] + dx, p[1] + dy, p[2]]);

// ── card ─────────────────────────────────────────────────
// The soft shadow a sheet throws on whatever's under it. Three thin washes.
export function under(P, d, lift = 6, a = 0.34) { for (const k of [1.25, 0.85, 0.45]) P.flat(shift(d, lift * 0.45 * k, lift * k), '#17111c', a / 3 * (1.35 - k * 0.35)); }
// A piece of card: shadow, a thick edge you can see, then its face.
// o: t (thickness), lift, core (edge colour), ink, shade, lit, a (how dark the shadow is)
export function card(P, d, fill, o = {}) {
  const C = P.C, t = o.t === undefined ? 4 : o.t, L = typeof d === 'string' ? d.trim().split(/\s+/).map(s => { const c = s.endsWith('!'), [x, y] = (c ? s.slice(0, -1) : s).split(',').map(Number); return [x, y, c]; }) : Array.isArray(d[0]) ? d : poly(...d);
  if (o.lift !== 0) under(P, shift(L, t * 0.3, t), o.lift === undefined ? 7 : o.lift, o.a);
  if (t) { const f = C[fill] || fill; P.shape(shift(L, t * 0.3, t), o.core || C.t(f, -0.34), { ink: o.ink === undefined ? 3.2 : o.ink, line: o.line }); }
  P.shape(L, fill, { ink: o.ink === undefined ? 3.2 : o.ink, shade: o.shade, dark: o.dark, lit: o.lit, line: o.line, inside: o.inside }); return L;
}
// A sheet with ripped sides: the white middle of the paper shows along the tear.
export function ripped(P, x, y, w, h, fill, o = {}) {
  const C = P.C, T = o.torn || 'b', q = Object.assign({ amp: 4, step: 9 }, o, { torn: T }), A = sheetPts(x, y, w, h, q), B = sheetPts(x, y, w, h, Object.assign({}, q, { into: o.rim === undefined ? 5 : o.rim, vary: 3, amp: (q.amp || 4) * 0.8 }));
  if (o.lift !== 0) under(P, A, o.lift || 6, o.a); P.shape(A, o.core || C.white, { ink: o.ink === undefined ? 2.4 : o.ink }); P.shape(B, fill, { ink: 0, shade: o.shade, inside: o.inside }); return B;
}

// ── fixings ──────────────────────────────────────────────
// Sticky tape: see-through, zigzag ends. off 0..1: it's peeling away at one end.
export function tape(P, x, y, w, a = 0, o = {}) {
  const h = o.h || 20, c = P.C[o.color] || o.color || P.C.t('gold', 0.62), n = 4, L = [], R = [], off = o.off || 0; for (let i = 0; i <= n; i++) { L.push([-w / 2 + (i % 2 ? 3.4 : 0), h / 2 - h * i / n, true]); R.push([w / 2 - (i % 2 ? 3.4 : 0), -h / 2 + h * i / n, true]); } const e = w / 2 * (1 - off * 1.1), d = off ? [...L, [e, -h / 2, true], [e - 3, h / 2, true]] : [...L, ...R];
  P.at(x, y, 1, a, () => { P.flat(shift(d, 1, 2.6), '#17111c', 0.2); P.flat(d, c, o.a || 0.84); P.flat(poly(-w / 2 + 4, -h * 0.3, e - 4, -h * 0.34, e - 5, -h * 0.1, -w / 2 + 5, -h * 0.06), 'white', 0.3); P.pen(P.line(d, true), 1.5, P.C.t(c, -0.42));
    if (off) P.at(e, 0, 1, 0, () => { const u = w * off * 0.75; P.flat([[0, -h / 2, true], [u * 0.8, -h * 0.9 - u * 0.2, true], [u * 0.86, h * 0.1 - u * 0.2, true], [-3, h / 2, true]], '#17111c', 0.18); P.shape([[0, -h / 2, true], [u * 0.7, -h * 1.1 - u * 0.34, true], [u * 0.78, -u * 0.34, true], [-3, h / 2, true]], P.C.t(c, 0.35), { ink: 1.5, line: P.C.t(c, -0.42) }); }); });
}
export function staple(P, x, y, a = 0, s = 1) { P.at(x, y, s, a, () => { P.stroke([-9, 2.6, 9, 2.6], 3, '#17111c', { flat: true }); P.stroke([-9.5, 0, 9.5, 0], 4.4, 'ink', { flat: true }); P.stroke([-8.5, -0.4, 8.5, -0.4], 1.9, P.C.t('stone', 0.5), { flat: true }); }); }
export function pin(P, x, y, c = 'red', s = 1) { P.at(x, y, s, 0, () => { P.flat('-3,2 8,8 10,12 2,8', '#17111c', 0.3); P.oval(0, 0, 6.4, 6.2, c, { ink: 2.4, shade: 2 }); P.dot(-2, -2, 1.6, 'white'); }); }
// Thread across a tear, one stitch at a time. pts: [x, y, x, y, …] along the tear. k: how much of it's done.
export function stitches(P, pts, o = {}) {
  const q = [], n = pts.length / 2, gap = o.gap || 15, c = o.color || 'red'; let left = gap * 0.6; for (let i = 0; i < n - 1; i++) { const [x, y, X, Y] = pts.slice(i * 2, i * 2 + 4), l = Math.hypot(X - x, Y - y); let d = left; for (; d < l; d += gap) q.push([lerp(x, X, d / l), lerp(y, Y, d / l), Math.atan2(Y - y, X - x)]); left = d - l; }
  const m = Math.round(q.length * (o.k === undefined ? 1 : o.k)); q.slice(0, m).forEach(([x, y, a], i) => P.at(x, y, 1, a + (rnd(i + 3) - 0.5) * 0.5 + (i % 2 ? 0.35 : -0.35), () => { const l = (o.len || 9) * (0.85 + rnd(i) * 0.3); P.stroke([0, -l + 1.6, 0, l + 1.6], 4, '#17111c', { flat: true }); P.stroke([0, -l, 0, l], 3.6, 'ink', { flat: true }); P.stroke([0, -l + 1, 0, l - 1], 2.2, c, { flat: true }); }));
}
// Peg and washing line.
export const peg = (P, x, y, c = 'gold', a = 0) => P.at(x, y, 1, a, () => { P.shape(poly(-4.5, -9, 4.5, -9, 4, 12, 1, 12, 0, 2, -1, 12, -4, 12), c, { ink: 2.2, shade: 2 }); P.stroke([-5, -2, 5, -2], 1.6); });
// Soft pencil: guidelines nobody rubbed out.
export function pencil(P, d, w = 1.5, a = 0.42) { const g = P.g; g.save(); g.globalAlpha *= a; P.stroke(d, w, '#5b5058'); g.restore(); }
// A line where it's been folded: light one side, dark the other.
export function crease(P, x, y, X, Y, a = 0.5) { const l = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / l * 1.6, ny = (X - x) / l * 1.6, g = P.g; g.save(); g.globalAlpha *= a; P.stroke([x + nx, y + ny, X + nx, Y + ny], 2.4, 'white', { flat: true }); P.stroke([x - nx, y - ny, X - nx, Y - ny], 2, P.C.t('brown', -0.2), { flat: true }); g.restore(); }

// ── damage ───────────────────────────────────────────────
// A corner that won't lie flat. (x, y) is the corner; sx, sy point into the sheet (1 or -1). k: how far it's come up.
export function curl(P, x, y, sx, sy, s, o = {}) {
  const C = P.C, k = o.k === undefined ? 1 : o.k, r = s * k; if (r < 2) return; const g = P.g;
  P.at(x, y, [sx, sy], 0, () => { P.shape([[-4, -4, true], [r, -4, true], [r * 0.52, r * 0.44, false], [-4, r, true]], o.back || C.t('navy', -0.5), { ink: 0 }); for (const u of [1.16, 1.08]) P.flat([[r, -3, true], [r * 0.7 * u, r * 0.66 * u, false], [-3, r, true], [r * 0.4, r * 0.36, false]], '#17111c', 0.14); P.shape([[r, -2, true], [r * 0.86, r * 0.52, false], [r * 0.56, r * 0.62, true], [r * 0.48, r * 0.9, false], [-2, r, true], [r * 0.3, r * 0.42, false]], o.face || C.t('cream', -0.1), { ink: 2.6, shade: [2, 3] }); });
}
// A hole right through the page. Darkness behind it, and maybe somebody. look: [dx, dy]
export function hole(P, x, y, r, o = {}) {
  const C = P.C, n = o.n || 13, sd = o.seed || 1, sq = o.sq || 0.8, ring = (k, v) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = r * k * (0.78 + rnd(sd + i * 2.7 + v) * 0.42); return [Math.cos(a) * q, S(a) * q * sq, true]; });
  P.at(x, y, 1, o.a || 0, () => { const A = ring(1.18, 0), B = ring(0.98, 0.2); P.shape(A, o.core || 'white', { ink: 2.2 }); P.shape(B, '#14101b', { ink: 2.4 }); P.clip(B, () => { P.flat(shift(B, 0, -r * 0.16), '#000000', 0.35); if (o.inside) o.inside(r); }); if (o.flaps !== false) for (let i = 0; i < 3; i++) { const j = Math.floor(rnd(sd + i * 9) * n), p = A[j], q = A[(j + 1) % n], m = [(p[0] + q[0]) / 2 * 1.42, (p[1] + q[1]) / 2 * 1.42]; P.shape([p, [m[0], m[1], true], q], o.face || C.t('cream', -0.06), { ink: 2.2, shade: 2 }); } });
}
// Eyes looking out of a dark place.
export function peer(P, x, y, r, o = {}) { const L = o.look || [0, 0], open = o.open === undefined ? 1 : o.open; for (const s of o.one ? [0] : [-1, 1]) { const X = x + s * r * 1.25; if (open < 0.2) { P.stroke([X - r * 0.9, y, X, y + r * 0.2, X + r * 0.9, y], 2.4, 'cream'); continue; } P.oval(X, y, r, r * 1.1 * open, o.white || 'cream', { ink: 2 }); P.dot(X + L[0] * r * 0.4, y + L[1] * r * 0.4, r * 0.52, 'ink', r * 0.56 * open); if (o.red) P.dot(X + L[0] * r * 0.4, y + L[1] * r * 0.4, r * 0.24, 'red'); else P.dot(X + L[0] * r * 0.4 - r * 0.16, y + L[1] * r * 0.4 - r * 0.2, r * 0.15, 'white'); } }

// ── pop-up book ──────────────────────────────────────────
// Something that stands up out of the page: k 0 (flat) to 1 (up), hinged at y.
export function popup(P, x, y, k, fn, o = {}) { if (k <= 0.02) return; const q = clamp01(k); P.at(x, y, [1, Math.max(0.03, k)], (1 - q) * (o.lean || 0.06), () => { if (o.tab !== false) P.shape(poly(-(o.w || 26), -1, (o.w || 26), -1, (o.w || 26) - 6, 9, -(o.w || 26) + 6, 9), P.C.t('cream', -0.1), { ink: 2.2 }); fn(); }); }
// Overshoots, then settles. In poses, not smoothly.
export const spring = (u, n = 7) => { const k = Math.floor(clamp01(u) * n) / n; return u >= 1 ? 1 : k <= 0 ? 0 : 1 + 0.32 * Math.pow(1 - k, 2) * S(k * 9) - Math.pow(1 - k, 3); };

// ── cut-outs ─────────────────────────────────────────────
// Cut a figure out of a photo, a bit carelessly, so there's a white edge left
// all round. torn: ripped out instead. (x, y, w, h: a box it fits in.)
const spare = [];
const blank = (i, w, h) => { const c = spare[i] || (spare[i] = document.createElement('canvas')); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); return [c, g]; };
export function cutout(P, x, y, w, h, fn, o = {}) {
  const G = P.g, m = G.getTransform(), k = Math.hypot(m.a, m.b) || 1, rim = o.rim === undefined ? 5 : o.rim, pad = rim + 12, W = Math.ceil((w + pad * 2) * k), H = Math.ceil((h + pad * 2) * k), [a, ga] = blank(0, W, H), [b, gb] = blank(1, W, H), [c, gc] = blank(2, W, H), n = o.torn ? 14 : 9;
  ga.setTransform(k, 0, 0, k, (pad - x) * k, (pad - y) * k); P.g = ga; try { fn(); } finally { P.g = G; }
  const spread = (g, src, r, color) => { g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const t = i / n * TAU, q = r * k * (o.torn ? 0.45 + rnd(i * 3.3 + (o.seed || 1)) * 1.05 : 1); g.drawImage(src, Math.cos(t) * q, S(t) * q); } g.globalCompositeOperation = 'source-in'; g.fillStyle = P.C[color] || color; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };
  spread(gb, a, rim, o.color || 'white'); gc.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; gc.drawImage(b, Math.cos(t) * 1.5 * k, S(t) * 1.5 * k); } gc.globalCompositeOperation = 'source-in'; gc.fillStyle = '#17111c'; gc.fillRect(0, 0, W, H); gc.globalCompositeOperation = 'source-over';
  G.save(); G.translate(x - pad, y - pad); const put = (s, dx, dy, al) => { const was = G.globalAlpha; G.globalAlpha = was * al; G.drawImage(s, 0, 0, W, H, dx, dy, W / k, H / k); G.globalAlpha = was; }; const L = o.lift === undefined ? 7 : o.lift; if (L) for (const u of [1.2, 0.7]) put(c, L * 0.5 * u, L * u, 0.17); put(c, 0.8, 2.6, 1); put(c, 0, 0, 1); put(b, 0, 0, 1); put(a, 0, 0, 1); G.restore();
}
