// Bits of paper off the heart button: little offcuts when you like something,
// two torn halves when you take it back.
import { Ink, rnd } from '../art/ink.js';
import { drawHeart } from './skins.js';

const HEART = [[0, 34], [-30, 6], [-34, -14], [-20, -28], [-4, -22], [1, -12], [8, -24], [24, -28], [35, -12], [30, 8]], S = Math.sin, RIP = [[1, -60, true], [5, -14, true], [-4, -4, true], [4, 8, true], [-3, 20, true], [2, 60, true]], half = k => [...RIP, [k * 60, 60, true], [k * 60, -60, true]];
export function snips(root, on, calm) {
  if (calm || !root) return; const c = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1), g = c.getContext('2d'), P = new Ink(g, 0); c.className = 'snips'; c.width = 170 * k; c.height = 260 * k; root.appendChild(c); let t = 0, was = 0, n = -1; const seed = Math.random() * 99;
  const go = now => { t += was ? Math.min(0.05, (now - was) / 1000) : 0; was = now; const p = Math.floor(t * 14); if (t > 0.72 || !root.isConnected) { c.remove(); return; } if (p !== n) { n = p; const u = p / 14; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0);
    if (on) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (rnd(seed + i) - 0.5) * 2.7, v = 130 + rnd(seed + i * 3) * 120, x = 85 + Math.cos(a) * v * u, y = 178 + S(a) * v * u + 330 * u * u, z = 0.32 + rnd(i) * 0.2, q = Math.max(0.2, Math.abs(S(u * 11 + i))), c = i % 3 === 1 ? 'pink' : 'red'; P.at(x, y, 1, i % 2 + u * 5 * (i % 2 ? 1 : -1), () => { const d = i % 3 ? HEART.map(([X, Y]) => [X * z, Y * z * q]) : [[-7, -4 * q, true], [6, -6 * q, true], [8, 4 * q, true], [-5, 6 * q, true]]; P.shape(d, i % 3 ? c : 'cream', { ink: 2 }); if (i % 3) P.flat(d.map(([X, Y]) => [Math.max(0, X), Y]), '#17111c', 0.16); }); }
    else for (const e of [-1, 1]) P.at(85 + e * (5 + u * 46), 178 + u * u * 190 - u * 30, 0.8, e * u * 1.5 - 0.05, () => { P.clip(half(e), () => drawHeart(P, true)); P.stroke(RIP.slice(1, 5).map(q => [q[0], q[1]]), 3, 'white'); });
  } requestAnimationFrame(go); }; requestAnimationFrame(go);
}
