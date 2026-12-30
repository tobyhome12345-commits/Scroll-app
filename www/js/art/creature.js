// The feed's own face, from "aww" to "oh no". Used wherever it turns up in the
// menus: the difficulty slider, the title screen, holes in the page.
import { lerp, clamp01, rnd } from './ink.js';
import { mo } from './cast.js';
const S = Math.sin;

// bad 0..1: how toothy. dead 0..1: how gone the eyes are. o: anything mo() takes.
export function feedling(P, x, y, s, o = {}) {
  const t = o.t || 0, bad = o.bad || 0, dead = o.dead || 0, g = P.g, C = P.C, L = o.look || [0, 0];
  P.at(x, y, s, o.tilt || 0, () => {
    mo(P, 0, 0, 1, Object.assign({ mood: 'happy', want: bad, eyes: dead > 0.4 ? 1 : undefined, still: P.still || dead > 0.6 }, o, { tilt: 0 })); if (o.back) return;
    // eyes gone out
    if (dead > 0.05) { g.save(); g.globalAlpha *= dead; for (const sd of [-1, 1]) { P.oval(sd * 25 + 2, -88, 22, 25, 'ink', { ink: 3 }); P.dot(sd * 25 + 2 + L[0] * 1.1, -86 + L[1] * 1.1, 4.6, 'red'); } g.restore(); }
    if (bad > 0.3) { const k = clamp01((bad - 0.3) * 1.5), w = lerp(26, 40, dead), h = lerp(5, 23, dead) * k + (o.bite || 0) * 9; P.shape([-w, -56, 0, -52 + h * 0.2, w, -56, w * 0.72, -52 + h * 0.75, 0, -50 + h, -w * 0.72, -52 + h * 0.75], 'ink', { ink: 3 }); const n = 7; for (let i = 0; i < n; i++) { const X = lerp(-w * 0.78, w * 0.78, i / (n - 1)), l = h * 0.42 * (0.7 + 0.5 * rnd(i)); if (l > 2) P.flat([[X - w / n, -54, true], [X, -52 + l, true], [X + w / n, -54, true]], C.t('cream', 0)); } }
  });
}
// Long dark fingers hooked over an edge at y = 0. l 0..1: how far over they've got.
export function hooks(P, X, sd, l = 1, t = 0) {
  const C = P.C, c = '#14111a', O = { ink: 2, line: C.t('sage', -0.3) }; P.at(X, 0, [sd, 1], 0, () => {
    const y = 26 * (1 - l); P.shape([-26, y + 8, -27, y - 8, -14, y - 20, 6, y - 22, 24, y - 13, 29, y + 6, 20, y + 14, -18, y + 14], c, O);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 14, w = P.still ? 0 : S(t * 2 + i) * 1.5; P.limb([x * 0.9, y - 6, x, y + 6, x + 1, 10 + l * (15 + (i % 3) * 4) + w], [12, 12, 8], c, O); P.stroke([x - 3, y - 3, x + 1, y - 5, x + 5, y - 3], 1.6, C.t('sage', -0.3)); } P.limb([24, y + 2, 33, y + 8, 35, 12 + l * 9], [10, 9, 7], c, O);
  });
}
