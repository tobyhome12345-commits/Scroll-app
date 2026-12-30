// The big moments. A post turns out to be only paper, and it comes apart:
// ripped in two, peeled, folded, rolled up, punched through. Every reveal has
// its own way of doing it. (Pictures of the page come from Stage.keep.)
import { rnd, seg, ease, lerp, clamp01, poly, W, H } from './ink.js';
import { under, tape, card, shift } from './paper.js';
const S = Math.sin;

// Stop-motion: hold each pose for a moment. l: how many seconds the whole thing lasts.
export const held = (P, k, l = 3.6, fps = 12) => P.still || k >= 1 ? k : Math.floor(k * l * fps) / (l * fps);

// A rip from top to bottom near x. [[x, y] …] every 22, always the same for the same seed.
export function ripline(x, o = {}) { const r = [], sd = o.seed || 1, am = o.amp || 13; for (let y = -22; y <= H + 44; y += 22) { const i = r.length; r.push([x + S(i * 0.55 + sd) * am * 0.9 + S(i * 1.7 + sd * 2) * am * 0.45 + (rnd(sd + i * 1.3) - 0.5) * am, y, true]); } return r; }
// The torn white edge of the paper, following a line. side: which way the paper is (-1 left of the line, 1 right).
export const rim = (P, L, side, w = 7, seed = 2) => { const B = L.map(([x, y], i) => [x + side * w * (0.4 + rnd(seed + i * 2.1) * 1.1), y, true]).reverse(); P.shape([...L, ...B], 'white', { ink: 2.2 }); };

// The left or right of a picture, up to a ripped line.
export function half(P, St, pic, L, side, o = {}) {
  const far = side < 0 ? -60 : W + 60, d = [...L, [far, H + 60, true], [far, -60, true]]; if (o.lift !== 0) for (const k of [1.3, 0.8, 0.4]) P.flat(shift(o.upto === undefined ? d : d.filter(p => p[1] < o.upto || p[0] === far), -side * (o.lift || 10) * k, 5 * k), '#17111c', 0.13);
  P.clip(d, () => St.put(P, pic)); const R = o.upto === undefined ? L : L.filter(([, y]) => y < o.upto); if (R.length > 1) rim(P, R, side, o.w || 8, o.seed || 3);
}
// The page coming away along a rip, from the top down. tip: how far down it's got.
// The loose side bends back on itself, and you can see the bare back of the paper.
export function parting(P, St, pic, L, side, tip, o = {}) {
  const C = P.C, much = o.much || 150, far = side < 0 ? 0 : W, q = y => clamp01((tip - y) / 760), gap = y => much * Math.pow(q(y), 1.5), curl = y => 7 + 40 * Math.pow(q(y), 0.8), E = L.map(([x, y]) => [x + side * gap(y), y, true]);
  P.flat([...E.map(([x, y], i) => [x - side * (4 + gap(y) * 0.26), y + 6, true]), [far, H + 60, true], [far, -60, true]], '#17111c', 0.26); const g = P.g;
  // Everything it hasn't reached yet is still one sheet.
  P.clip(poly(-20, tip, W + 20, tip, W + 20, H + 80, -20, H + 80), () => St.put(P, pic));
  P.clip([...E, [far + side * 60, H + 60, true], [far + side * 60, -60, true]], () => { for (let y = St.top(P); y < Math.min(tip, P.low); y += 5) { const i = Math.max(0, Math.min(L.length - 2, Math.floor((y + 22) / 22))), edge = lerp(L[i][0], L[i + 1][0], ((y + 22) % 22) / 22), k = (far - edge - side * gap(y + 2.5)) / (far - edge); g.save(); g.translate(far, 0); g.scale(k, 1); g.translate(-far, 0); St.strip(P, pic, y, y + 5.6); g.restore(); const s = Math.min(0.3, (1 - k) * 0.5); if (s > 0.02) P.flat(poly(-20, y, W + 60, y, W + 60, y + 5, -20, y + 5), 'ink', s); } });
  const F = E.filter(([, y]) => q(y) > 0); if (F.length > 1) { const B = F.map(([x, y], i) => [x + side * (curl(y) + (rnd(i) - 0.5) * 3), y - 5 * q(y), true]).reverse(); P.shape([...F, ...B], C.t('cream', -0.05), { ink: 3 }); P.flat([...F.map(([x, y]) => [x + side * curl(y) * 0.58, y, true]), ...B], C.t('brown', -0.1), 0.24); P.flat([...F, ...F.map(([x, y], i) => [x + side * (4 + rnd(i * 3) * 5), y, true]).reverse()], 'white'); }
}
// A label somebody's written and stuck on. k: 0 to 1, slapped down. (Paper; tape on top.)
export function tag(P, x, y, a, text, k, o = {}) {
  if (k <= 0) return; const C = P.C, size = o.size || 28, w = o.w || text.length * size * 0.5 + 26, h = o.h || size * 1.35, z = P.still ? 1 : [1.5, 1.16, 0.94, 1][Math.min(3, Math.floor(k * 4))]; P.at(x, y, z, a + (z - 1) * 0.3, () => { card(P, poly(-w / 2, -h / 2 + 1, w / 2, -h / 2 - 1, w / 2 + 1, h / 2, -w / 2 - 1, h / 2 + 1), o.color || 'cream', { t: 2.5, lift: 5 + (z - 1) * 40, ink: 3 }); P.letters(text, 0, size * 0.33, size, o.ink || 'ink', { neat: true, weight: 900 }); if (o.tape !== false) tape(P, (o.side || -1) * w * 0.2, -h * 0.56, 40, (o.side || -1) * 0.12, { h: 14 }); });
}
