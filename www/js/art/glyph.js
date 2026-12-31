// Single letters, for words that are made of something.
import { clamp01 } from './ink.js';
const FONT = '"Londrina Solid"';

// One letter, standing on 0,0.
export const glyph = (P, c, size, fill, edge = 0, line = 'ink') => { const g = P.g; g.save(); g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (edge) { g.lineWidth = edge; g.strokeStyle = P.C[line] || line; g.strokeText(c, 0, 0); } if (fill) { g.fillStyle = P.C[fill] || fill; g.fillText(c, 0, 0); } g.restore(); };
// Where every letter goes. Same rules as ordinary lettering: it fits across, and
// on short phones it keeps clear of the top bar and the words at the bottom.
export function lay(P, text, x, y, size, o = {}) {
  const g = P.g, rows = text.split('\n'), T = P.top || 0, gap = o.gap || 0, meas = z => { g.save(); g.font = `900 ${z}px ${FONT}`; const m = rows.map(r => [...r].map(c => g.measureText(c).width + gap * z)); g.restore(); return m; };
  let M = meas(size); const wide = Math.max(...M.map(m => m.reduce((a, b) => a + b, 0))), room = o.room || 346; if (wide > room) { size *= room / wide; M = meas(size); }
  const lh = size * (o.lead || 0.98), up = size * 0.74 + (o.over || 8); y = Math.max(y, T + 107 + up); if (T > 3) y = Math.max(T + 70 + up, Math.min(y, P.low - 196 - (rows.length - 1) * lh)); let i = 0;
  return { size, lh, y, rows: rows.map((r, n) => { const w = M[n].reduce((a, b) => a + b, 0); let cx = x - w / 2; return { w, x0: x - w / 2, x1: x + w / 2, y: y + n * lh, L: [...r].map((c, j) => { const l = { c, w: M[n][j], x: cx + M[n][j] / 2, i }; cx += M[n][j]; if (c !== ' ') i++; return l; }).filter(l => l.c !== ' ') }; }), n: i };
}
// How far along letter i is. (0 … 1, in three poses.)
export const turn = (P, k, i, n, m = 3) => P.still ? 1 : Math.ceil(clamp01((k * (n + m) - i) / m) * 4) / 4;
// Spots along the edge of a letter and all over the inside of it. (For leaves, and sprinkles.)
const SPOTS = new Map();
export function spots(c, size, gap) {
  const z = Math.round(size), key = c + z + '/' + gap; if (SPOTS.has(key)) return SPOTS.get(key);
  const w = Math.ceil(z * 1.3), h = Math.ceil(z * 1.3), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.font = `900 ${z}px ${FONT}`; g.textAlign = 'center'; g.fillText(c, w / 2, z); const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x > 0 && y > 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120, edge = [], inside = [];
  const far = (L, x, y, m) => L.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 > m * m);
  for (let y = 1; y < h; y++) for (let x = 1; x < w; x++) { if (!on(x, y)) continue; const rim = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1); if (rim ? far(edge, x, y, gap) : on(x - 6, y) && on(x + 6, y) && on(x, y - 6) && on(x, y + 6) && (x * 7 + y * 13) % 5 === 0 && far(inside, x, y, gap * 1.25)) (rim ? edge : inside).push([x, y]); }
  const r = { edge: edge.map(p => [p[0] - w / 2, p[1] - z]), inside: inside.map(p => [p[0] - w / 2, p[1] - z]) }; SPOTS.set(key, r); return r;
}
