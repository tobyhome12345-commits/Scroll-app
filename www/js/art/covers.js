// The feed's stickers, posters and cloths, and the scraps they hide.
import { poly, lerp, rnd, clamp01 } from './ink.js';
import { mo } from './cast.js';
import { loaf } from './props.js';
const S = Math.sin;
const box = (w, h, j = 0) => { const a = w / 2, b = h / 2; return [[-a, -b + rnd(j) * 3, true], [0, -b - 2, false], [a, -b + rnd(j + 1) * 4, true], [a + 2, 0, false], [a - rnd(j + 2) * 3, b, true], [0, b + 2, false], [-a + rnd(j + 3) * 3, b - 2, true], [-a - 2, 0, false]]; };
const wrap = (s, n) => { const out = ['']; for (const w of s.split(' ')) { if ((out[out.length - 1] + ' ' + w).trim().length > n && out[out.length - 1]) out.push(w); else out[out.length - 1] = (out[out.length - 1] + ' ' + w).trim(); } return out; };

// Die-cut stickers. They're never smaller than their box, so nothing peeps out.
const EDGE = {
  zig: (w, h) => { const L = [], a = w / 2 + 1, b = h / 2 + 1, nx = Math.max(4, Math.round(w / 15)), ny = Math.max(3, Math.round(h / 15)), run = (x, y, X, Y, n, ox, oy) => { for (let i = 0; i < n; i++) L.push([lerp(x, X, i / n), lerp(y, Y, i / n), true], [lerp(x, X, (i + 0.5) / n) + ox, lerp(y, Y, (i + 0.5) / n) + oy, true]); }; run(-a, -b, a, -b, nx, 0, -7); run(a, -b, a, b, ny, 7, 0); run(a, b, -a, b, nx, 0, 7); run(-a, b, -a, -b, ny, -7, 0); return L; },
  wavy: (w, h) => { const L = [], a = w / 2, b = h / 2, nx = Math.max(4, Math.round(w / 24)), ny = Math.max(2, Math.round(h / 24)), run = (x, y, X, Y, n, ox, oy) => { for (let i = 0; i < n; i++) { L.push([lerp(x, X, i / n), lerp(y, Y, i / n), true]); for (const [u, m] of [[0.22, 0.8], [0.5, 1.1], [0.78, 0.8]]) L.push([lerp(x, X, (i + u) / n) + ox * m, lerp(y, Y, (i + u) / n) + oy * m]); } }; run(-a, -b, a, -b, nx, 0, -8); run(a, -b, a, b, ny, 8, 0); run(a, b, -a, b, nx, 0, 8); run(-a, b, -a, -b, ny, -8, 0); return L; },
  flag: (w, h) => { const a = w / 2 + 18, b = h / 2; return [[-a, -b + 3, true], [0, -b - 3], [a, -b, true], [a - 15, 0, true], [a, b + 2, true], [0, b + 3], [-a + 2, b, true], [-a + 15, 1, true]]; },
  talk: (w, h) => { const a = w / 2 + 5, b = h / 2 + 4; return [[-a, -b + 12], [-a + 10, -b + 1], [0, -b - 1], [a - 10, -b], [a, -b + 12], [a + 1, 0], [a, b - 12], [a - 10, b], [a * 0.5, b, true], [a * 0.42, b + 17, true], [a * 0.2, b, true], [-a + 10, b + 1], [-a, b - 11], [-a - 1, 0]]; },
  slab: (w, h) => box(w, h, w),
};
// Which one? It only goes by what's printed on it.
const CUTS = ['zig', 'flag', 'wavy', 'talk', 'slab'], die = b => EDGE[b.cut || CUTS[((b.text || '').length * 3 + Math.round(b.size[1])) % CUTS.length]](...b.size);
const thin = (d, w, h, m, dx = 0, dy = 0) => d.map(([x, y, c]) => [x * (w - m) / w + dx, y * (h - m) / h + dy, c]);

// b: {kind, size:[w,h], text, color}  o: {peel 0..1+, dx, dy, lift}
export function cover(P, b, t, o = {}) {
  const C = P.C, [w, h] = b.size, k = clamp01(o.peel || 0), L = o.lift || 0, cut = !b.kind || b.kind === 'sticker' ? die(b) : box(w, h, w); P.dark(cut.map(([x, y, c]) => [x + 4 + L * 9, y + 6 + L * 13, c]), 0.26);
  if (b.kind === 'cloth') { const col = b.color || 'cream', sway = S(t * 3) * 3 * (1 + L * 2); P.shape([-w / 2, -h / 2, true, w / 2, -h / 2 - 2, true, w / 2 + sway, h / 2 - 8, false, w * 0.24 + sway, h / 2 + 5, false, -w * 0.05 + sway, h / 2 - 8, false, -w * 0.3 + sway, h / 2 + 5, false, -w / 2 + sway, h / 2 - 6, false].reduce((a, v, i, all) => { if (i % 3 === 0) a.push([all[i], all[i + 1], all[i + 2]]); return a; }, []), col, { shade: 7, ink: 3.2, inside: () => { for (let i = -3; i <= 3; i++) P.stroke([i * w / 6, -h, i * w / 6 + sway, h], 5, C.t('red', 0.3), { flat: true }); for (let i = -2; i <= 2; i++) P.stroke([-w, i * h / 5, w, i * h / 5 + 2], 5, C.t('red', 0.45), { flat: true }); } }); return; }
  if (b.kind === 'loaf') { loaf(P, 0, h / 2, h / 40, 'round'); return; }
  if (b.kind === 'bag') { P.shape(poly(-w * 0.42, -h * 0.4, w * 0.42, -h * 0.4, w * 0.5, h / 2, -w * 0.5, h / 2), 'cream', { shade: 8, ink: 3.4 }); P.shape(poly(-w * 0.42, -h * 0.4, -w * 0.3, -h / 2, w * 0.3, -h / 2, w * 0.42, -h * 0.4, 0, -h * 0.33), 'cream', { ink: 3 }); P.letters('FLOUR', 0, h * 0.12, w * 0.3, 'red'); return; }
  if (b.kind === 'tray') { P.shape(poly(-w / 2, -h / 2, w / 2, -h / 2, w * 0.44, h / 2, -w * 0.44, h / 2), C.t('stone', 0.1), { shade: 6, ink: 3.4 }); for (let i = 0; i < 6; i++) loaf(P, -w * 0.3 + (i % 3) * w * 0.3, -h * 0.02 + Math.floor(i / 3) * h * 0.36, w / 240, 'bun'); return; }
  // Stickers and posters: paper, with one corner coming up as you pull.
  const col = b.color || 'gold', poster = b.kind === 'poster', dark = ['red', 'teal', 'navy', 'ink'].includes(col); P.shape(cut, 'cream', { ink: 3.4 }); if (poster) P.shape(box(w - 13, h - 13, h), col, { ink: 0 });
  // The colour's printed a hair off centre, and it's shiny.
  else P.shape(thin(cut, w, h, 13, 1.6, -1.2), col, { ink: 0, shade: [0, 5], dark: 0.2, inside: () => { P.flat(poly(-w * 0.62, h * 0.6, -w * 0.3, -h * 0.7, -w * 0.12, -h * 0.7, -w * 0.44, h * 0.6), 'white', 0.13); P.flat(poly(-w * 0.38, h * 0.6, -w * 0.06, -h * 0.7, -w * 0.02, -h * 0.7, -w * 0.34, h * 0.6), 'white', 0.13); } });
  const face = b.face !== false && h > 74 && w > 74, tx = b.text || 'more.'; if (face) mo(P, 0, h * (tx ? 0.2 : 0.36), Math.min(w, h) / 230, { t: t + w, noArms: true, still: false }); else if (!b.text) P.shape('0,-22! 20,2! 8,2! 8,22! -8,22! -8,2! -20,2!', 'cream', { ink: 2.6 });
  const L2 = wrap(tx, Math.max(6, Math.round(w / 13))), z = Math.min(face ? h * 0.2 : h * 0.62 / L2.length, w * 1.75 / Math.max(...L2.map(l => l.length)), 40); P.letters(L2.join('\n'), 0, face ? h * 0.4 - (L2.length - 1) * z * 0.5 : z * 0.35 - (L2.length - 1) * z * 0.49, z, dark ? 'cream' : 'ink', { weight: 900 });
  if (poster) for (const s of [-1, 1]) P.oval(s * (w / 2 - 11), -h / 2 + 10, 5, 5, 'red', { ink: 2 });
  if (k > 0.05) { const q = 12 + 34 * k, sx = (o.dx || 0) > 0 ? -1 : 1, sy = (o.dy || 0) > 0 ? -1 : 1, x = sx * w / 2, y = sy * h / 2; P.flat([[x - sx * (q + 6), y + sy * 2, true], [x + sx * 2, y - sy * (q + 6), true], [x - sx * q * 1.12, y - sy * q * 1.2]], '#17111c', 0.22); P.shape([[x - sx * q, y + sy * 11, true], [x - sx * q * 0.62, y - sy * q * 0.3], [x + sx * 11, y - sy * q, true], [x - sx * q * 0.7, y - sy * q * 1.02], [x - sx * q * 1.08, y - sy * q * 0.72]], C.t('cream', -0.1), { ink: 2.8, shade: [sx * -4, sy * -4] }); }
}
// What a sticker leaves behind: a few torn bits, still stuck on round the edge.
export function gunk(P, b) { const [w, h] = b.size; for (let i = 0; i < 5; i++) { const s = rnd(w + i * 7), e = i % 4, x = e === 0 ? -w / 2 + 8 : e === 1 ? w / 2 - 9 : (s - 0.5) * w * 0.8, y = e === 2 ? -h / 2 + 5 : e === 3 ? h / 2 - 5 : (s - 0.5) * h * 0.7, r = 3.5 + rnd(i + h) * 4; P.at(b.at[0] + x, b.at[1] + y, 1, s * 6, () => { const d = [[-r, 0, true], [-r * 0.2, -r * 0.8, true], [r, -r * 0.2, true], [r * 0.3, r * 0.7, true]]; P.flat(d.map(([a, c]) => [a + 1, c + 1.6, true]), '#17111c', 0.18); P.flat(d, i % 2 ? b.color || 'gold' : 'cream'); }); } }
// A bit of paper that was under there. b: {at, size, lines, k}
export function scrap(P, b) { const C = P.C, [w, h] = b.size; P.at(b.at[0], b.at[1], 1, (b.tilt || 0) * -0.6, () => { P.shape(box(w - 8, h - 8, w + 3), b.paper || C.t('cream', 0.2), { ink: 2.8, shade: [0, 4], dark: 0.16 }); const L = b.lines || [], n = L.length, z = Math.min((h - 22) / Math.max(1, n) / 1.02, (w - 20) * 2 / Math.max(1, ...L.map(l => l.replace('*', '').length)), 30); L.forEach((l, i) => P.letters(l.replace('*', ''), 0, z * 0.35 + (i - (n - 1) / 2) * z * 1.04, z, l[0] === '*' ? 'red' : 'ink', { weight: l[0] === '*' ? 900 : 400 })); }); }
// Nothing under this one. Only somebody pleased to see you.
export function peep(P, x, y, t, k) { if (k <= 0) return; P.at(x, y, [1, k], 0, () => mo(P, 0, 0, 0.42, { t, armL: 1, armR: 1 })); }
