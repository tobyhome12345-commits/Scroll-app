// The people (and cat) of the feed. Same faces every time, whatever they're doing.
// Every figure is drawn around its own origin; see each one for where that is.
import { jelly } from './prod.js';
import { lerp, clamp01, rnd, poly, mix, TAU } from './ink.js';

export const blink = (t, seed = 0) => { const p = (t + seed * 1.7) % (3.4 + rnd(seed) * 1.6); return p < 0.16 ? 0.12 : 1; };
const S = Math.sin;

// An inked eye: heavy lid, solid iris, one glint. o: open, look [x,y], lid 0..1 (sleepy), white
export function eye(P, x, y, r, o = {}) {
  const g = P.g, op = o.open === undefined ? 1 : o.open, L = o.look || [0, 0], C = P.C;
  if (op < 0.3) { P.stroke([x - r * 1.15, y + r * 0.1, x, y + r * (o.happy ? -0.55 : 0.45), x + r * 1.15, y + r * 0.1], 3, 'ink'); return; }
  if (o.white) { P.shape([x - r * 1.5, y, x, y - r * 1.35, x + r * 1.5, y, x, y + r * 1.25], 'white', { ink: 2 }); P.clip([x - r * 1.5, y, x, y - r * 1.35, x + r * 1.5, y, x, y + r * 1.25], () => { g.fillStyle = o.color || C.ink; g.beginPath(); g.ellipse(x + L[0], y + L[1], r * 0.8, r * 0.9, 0, 0, TAU); g.fill(); g.fillStyle = C.ink; g.beginPath(); g.ellipse(x + L[0], y + L[1], r * 0.45, r * 0.55, 0, 0, TAU); g.fill(); g.fillStyle = C.white; g.beginPath(); g.ellipse(x + L[0] - r * 0.25, y + L[1] - r * 0.35, r * 0.2, r * 0.24, 0, 0, TAU); g.fill(); if (o.lid) { g.fillStyle = o.lidColor || C.pink; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 2 * (0.35 + o.lid * 0.65)); } });
    P.stroke([x - r * 1.6, y + r * 0.1 - (o.lid ? r * 0.1 : 0), x, y - r * (o.lid ? 0.55 - o.lid * 0.4 : 1.4), x + r * 1.65, y - r * 0.05], 3.6, 'ink'); return; }
  P.dot(x + L[0], y + L[1], r * 0.74, 'ink', r * op);
  if (op > 0.6) { g.fillStyle = C.white; g.beginPath(); g.ellipse(x - r * 0.22 + L[0], y - r * 0.42 + L[1], r * 0.2, r * 0.26, 0, 0, TAU); g.fill(); }
  P.stroke([x - r * 1.35, y - r * 0.35, x - r * 0.5, y - r * 1.12, x + r * 0.5, y - r * 1.15, x + r * 1.2, y - r * 0.55], 2.8, 'ink');
}

// Hands. a = direction the fingers point. kind: open, hold, fist, point
export function hand(P, x, y, a, skin, kind = 'open', s = 1, o = {}) {
  P.at(x, y, s, a, () => {
    if (kind === 'hold') { P.shape('-6,-13 10,-15 17,-6 16,10 8,17 -8,14', skin, { shade: 3 }); for (const [i, ln] of [[-9, 15], [-1, 17], [7, 15.5]]) P.stroke([2, i - 1, ln, i], 1.8); P.stroke('-3,-12 6,-5 4,4', 2.2); return; }
    if (kind === 'fist') { P.shape('-10,-10 6,-14 16,-6 16,8 6,14 -10,10', skin, { shade: 3 }); P.stroke('4,-11 7,-3 4,4', 1.8); P.stroke('13,-3 7,0', 1.6); P.stroke('14,5 8,6', 1.6); return; }
    const sp = o.spread === undefined ? 1 : o.spread, F = kind === 'point' ? [[-0.05, 26, 8], [0.28, 11, 8], [0.52, 9, 7.5]] : [[-0.36 * sp, 21, 7], [-0.12 * sp, 25, 7.4], [0.12 * sp, 24, 7.2], [0.38 * sp, 19, 6.6]]; if (o.extra) F.push([0.66 * sp, 17, 6.4]);
    const T = kind === 'point' ? [-0.9, 11] : [-1.05 * Math.max(0.6, sp), 16];
    P.limb([-2, -4, 3 + Math.cos(T[0]) * T[1] * 0.6, -4 + S(T[0]) * T[1] * 0.75, 3 + Math.cos(T[0]) * T[1] + 3, -4 + S(T[0]) * T[1]], [9, 8, 6], skin, { ink: 2.2 });
    for (const [b, l, w] of F) P.limb([4, S(b) * 13, 4 + Math.cos(b) * l * 0.55, S(b) * (13 + l * 0.55), 4 + Math.cos(b) * l, S(b) * (13 + l)], [w + 1, w, w - 1.4], skin, { ink: 2.2 });
    P.shape('-9,-9 2,-12 10,-8 12,1 9,9 0,11 -9,8', skin, { ink: 0 }); P.stroke('-9,-9 0,-11', 2); P.stroke('-9,8 0,11 8,9', 2.4); P.stroke('1,-2 6,3 5,8', 1.4);
  });
}

// ── Juno. Origin: base of the neck. Faces right. ─────────
// p: t, look, mood (smile, grin, flat, sad, o), tilt, body (false = head only), coat, longer (hair, years later), noPlaster, plaster side
function _juno(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, skin = C.skinJ, br = S(t * 1.5) * 1.3, op = p.eyes === undefined ? blink(t, 3) : p.eyes, tilt = (p.tilt || 0) + S(t * 0.8) * 0.012, m = p.mood || 'smile', L = p.look || [1.2, 0];
  P.at(x, y, s, 0, () => {
    const head = fn => P.at(0, -8 + br, 1, tilt, fn);
    head(() => { P.shape(p.longer ? '-4,-132 36,-124 56,-92 58,-44 66,20! 24,8 -24,12 -70,26! -62,-50 -56,-98 -34,-124' : '-4,-132 36,-124 55,-92 57,-46 53,-13! 26,-20 -26,-18 -58,-8! -62,-50 -56,-98 -34,-124', 'ink', { ink: 2 }); });
    if (p.body !== false) {
      P.shape('-44,14 -30,-14 0,-20 32,-14 46,10 30,32 -30,34', C.t('gold', -0.28), { ink: 3 });                                  // hood, down
      P.shape('-15,-26 14,-26 17,16 -16,18', skin, { shade: [9, -8], dark: 0.42 });
      P.shape(p.body || '-84,190 -80,110 -72,52 -46,24 -16,12 0,26 18,12 48,24 72,54 80,112 84,190', 'gold', { shade: 13, dark: 0.3, lit: 5, ink: 3.8 });
      P.stroke('1,27 4,90 2,188', 2.8); P.shape('-20,10 0,28 -14,48 -36,24', 'gold', { shade: 4, ink: 2.8 }); P.shape('20,10 1,28 16,48 38,24', 'gold', { shade: 4, ink: 2.8 });
      for (const yy of [70, 116]) { P.limb([-10, yy, 14, yy + 2], [5, 5], 'brown', { ink: 2 }); P.stroke([-12, yy, -20, yy - 3], 1.8); }
      P.stroke('-52,60 -58,110 -56,160', 2); P.stroke('54,62 60,112', 2);
    }
    if (p.arms) p.arms(br);
    head(() => {
      P.shape('-40,-54 -44,-90 -26,-118 6,-124 34,-112 40,-88 37,-74 43,-56 39,-38 26,-21 10,-13 -10,-17 -30,-32', skin, { shade: 7, dark: 0.26, ink: 3.2 });
      P.flat('10,-52 14,-47 9,-44 5,-48', 'red', 0.0);
      P.flat('-24,-46 -10,-50 -6,-42 -18,-37', C.t('red', 0.1), 0.34); P.flat('28,-48 39,-49 38,-41 29,-40', C.t('red', 0.1), 0.34);
      for (const [a, b] of [[-20, -51], [-13, -46], [-9, -53], [29, -53], [34, -47], [-25, -45]]) { P.g.fillStyle = C.t('brown', -0.25); P.g.beginPath(); P.g.ellipse(a, b, 1.35, 1.2, 0, 0, TAU); P.g.fill(); }
      eye(P, -12, -66, 7.6, { open: op, look: L, happy: true }); eye(P, 24, -66, 7, { open: op, look: L, happy: true });
      const b = m === 'sad' ? 5 : m === 'o' ? -3 : -1; P.stroke([-23, -80 + b * 0.6, -13, -84 - b * 0.4, -3, -82 - b], 3.4); P.stroke([17, -82 - b, 26, -84 - b * 0.4, 34, -80 + b * 0.6], 3.2);
      P.stroke('9,-62 14,-51 7,-48', 2.4);
      if (!p.noPlaster) { const f = p.wrongSide ? -1 : 1; P.at(f > 0 ? 28 : -20, -51, 0.92, 0.5 * f, () => { P.shape('-11,-4.5 0,-5 11,-4 12,3 0,5 -12,4', C.t('pink', 0.42), { ink: 2 }); P.stroke('-4,-4.5 -4,4.5', 1.2); P.stroke('4,-4.5 4,4', 1.2); }); }
      if (m === 'grin') { P.shape('-6,-37 10,-34 26,-39 21,-27 9,-22 -2,-28', 'ink', { ink: 2 }); P.shape('-3,-36 10,-33.5 23,-37 20,-32 9,-30 -1,-32', 'white', { ink: 0 }); P.stroke('9,-34 9,-30', 1.6); }
      else if (m === 'flat') P.stroke('-3,-33 9,-32 21,-34', 2.8); else if (m === 'sad') P.stroke('-3,-29 9,-35 21,-31', 2.8); else if (m === 'o') P.shape('5,-37 12,-36 13,-27 6,-26', 'ink', { ink: 1 });
      else { P.stroke('-6,-37 8,-29 24,-38', 3.2); P.stroke('23,-41 27,-36', 2); }
      // Blunt fringe, side pieces in front of the ears, two strokes of shine.
      P.shape(p.longer ? '-46,-86 -42,-116 -8,-134 30,-126 47,-96 45,-76! 34,-79 28,-83! 18,-81 6,-83! -6,-80 -20,-82! -31,-78! -38,-50 -44,18! -66,24! -64,-50 -58,-96' : '-46,-86 -42,-116 -8,-134 30,-126 47,-96 45,-76! 34,-79 28,-83! 18,-81 6,-83! -6,-80 -20,-82! -31,-78! -37,-50 -40,-12! -60,-9! -63,-50 -58,-96', 'ink', { ink: 2 });
      P.shape('42,-92 54,-70 53,-14! 42,-16! 44,-50', 'ink', { ink: 1.5 });
      P.stroke('-48,-92 -34,-113 -10,-120', 5, C.t('navy', 0.24)); P.stroke('-52,-78 -53,-58 -52,-40', 3.4, C.t('navy', 0.18)); P.stroke('14,-119 28,-112', 3.6, C.t('navy', 0.24));
    });
    if (p.armsFront) p.armsFront(br);
  });
}

// ── Mr Pell. Origin: middle of his (large) chest. ────────
function _pell(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, skin = C.skinP, br = S(t * 1.3) * 2, op = p.eyes === undefined ? blink(t, 5) : p.eyes, m = p.mood || 'proud';
  P.at(x, y, s, 0, () => {
    P.shape([-104, 190, -118, 90, -104 - br, 4, -62, -52, -22, -72, 24, -72, 64, -52, 104 + br, 4, 118, 90, 104, 190], 'red', { shade: 16, dark: 0.32, ink: 4 });
    P.clip([-104, 190, -118, 90, -104 - br, 4, -62, -52, -22, -72, 24, -72, 64, -52, 104 + br, 4, 118, 90, 104, 190], () => { for (let i = -5; i <= 5; i++) P.stroke([i * 21 + 4, -80, i * 25, 60, i * 25, 200], 5.5, C.t('red', 0.62), { flat: true }); P.dark('60,-70 124,-10 130,200 82,200 96,60', 0.3); });
    P.shape([-56, 200, -66, 90, -58, 16, -36, -8, 0, -2, 38, -8, 60, 16, 68, 90, 58, 200], 'cream', { shade: 12, dark: 0.2, ink: 3.4 }); P.stroke('-37,-8 -46,-46 -40,-64', 5, 'cream'); P.stroke('-40,-6 -51,-46 -44,-64', 2.2); P.stroke('38,-8 48,-46 42,-64', 5, 'cream'); P.stroke('42,-6 53,-46 46,-64', 2.2);
    P.stroke('-30,92 0,98 32,91', 2.6); P.stroke('-30,92 -28,132 0,140 30,132 32,91', 2.6); P.flat('-26,34 -14,30 -10,42 -22,48', C.t('gold', 0.3), 0.5); P.flat('18,58 28,54 30,66 20,68', C.t('gold', 0.3), 0.45);
    if (p.arms) p.arms(br);
    P.at(2, -84 + br * 0.5, 1, (p.tilt || 0) + S(t * 0.7) * 0.015, () => {
      P.shape('-20,-4 22,-4 28,20 0,28 -26,20', skin, { shade: [2, -9], dark: 0.35 });
      P.shape('-36,-30 -45,-34 -46,-20 -36,-14', skin, { shade: 3 }); P.shape('37,-30 46,-34 47,-20 37,-14', skin, { shade: 3 });
      P.shape('-34,-52 -38,-22 -30,4 -8,16 12,16 32,4 39,-22 34,-52 0,-62', skin, { shade: 8, dark: 0.24 });
      P.flat('-34,-20 -20,-24 -16,-12 -28,-6', 'red', 0.3); P.flat('22,-24 36,-20 30,-6 18,-12', 'red', 0.3);
      const ey = -32; if (m === 'proud' && op > 0.5 || op < 0.5) { P.stroke([-24, ey + 2, -16, ey - 6, -8, ey + 1], 3.4); P.stroke([10, ey + 1, 18, ey - 6, 26, ey + 2], 3.4); } else { eye(P, -16, ey, 6, { open: op, look: p.look }); eye(P, 18, ey, 6, { open: op, look: p.look }); }
      const w = m === 'sad' ? 5 : 0; P.limb([-30, -44 + w, -18, -51, -6, -46 - w], [4, 9, 4], C.t('cream', -0.35), { ink: 2 }); P.limb([8, -46 - w, 20, -51, 32, -44 + w], [4, 9, 4], C.t('cream', -0.35), { ink: 2 });
      P.shape('-10,-28 -15,-12 -4,-4 8,-4 18,-12 11,-28 0,-32', C.t('red', 0.42), { shade: 4, dark: 0.26 });
      const sw = S(t * 2.1) * 1.4; P.shape([0, -6, -20, -10, -46, 6, -64, -6 + sw, -62, 14 + sw, -38, 26, -12, 18, 1, 8, 14, 18, 40, 26, 64, 14 - sw, 66, -6 - sw, 48, 6, 22, -10], C.t('cream', -0.32), { shade: 5, dark: 0.34, ink: 3.2 }); for (const k of [-1, 1]) { P.stroke([k * 10, 2, k * 28, 12, k * 48, 13 + sw * -k], 1.7); P.stroke([k * 8, 8, k * 22, 18, k * 36, 19], 1.5); }
      P.shape('-33,-50 -46,-74 -36,-100 -4,-110 34,-102 48,-76 36,-50 0,-57', 'cream', { shade: 9, dark: 0.22 }); P.stroke('-18,-60 -22,-80 -16,-94', 2); P.stroke('10,-62 14,-84 8,-98', 2); P.shape('-36,-46 -36,-60 0,-68 37,-60 37,-46 0,-54', C.t('cream', -0.1), { shade: 3, ink: 3 });
    });
    if (p.armsFront) p.armsFront(br);
  });
}

// ── Soup. Origin: where he sits. pose: sit, loaf ─────────
function _soup(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, op = p.eyes === undefined ? blink(t, 8) : p.eyes, br = S(t * 1.6) * 1.5, L = p.look || [0, 0], sw = S(t * 1.9), pose = p.pose || 'sit';
  const patch = 'red', face = () => {
    P.shape('-40,-26 -47,-62! -36,-66 -14,-44', 'cream', { shade: 4 }); P.shape('-37,-34 -41,-55 -23,-43', C.t('pink', 0), { ink: 1.4 });
    P.shape('38,-28 46,-50! 41,-53! 44,-62! 33,-64 14,-44', patch, { shade: 4 });                                                      // torn ear
    P.shape('-46,-14 -44,-36 -20,-48 14,-48 42,-36 47,-12 38,10 14,20 -14,20 -38,10', 'cream', { shade: 7, dark: 0.24, inside: () => { P.flat('4,-54 46,-48 54,-10 32,2 12,-6 6,-24', patch, 1); P.stroke('-20,-48 -18,-38', 4, C.t('gold', -0.1)); P.stroke('-10,-50 -9,-37', 4, C.t('gold', -0.1)); P.stroke('0,-50 -1,-40', 4, C.t('gold', -0.1)); } });
    for (const [ex, sd] of [[-20, -1], [22, 1]]) { eye(P, ex, -16, 8.4, op < 0.3 ? { open: 0 } : { white: true, color: C.gold, look: [L[0], L[1] + 1], lid: p.lid === undefined ? 0.35 : p.lid, lidColor: sd > 0 ? C.red : C.cream }); }
    P.shape('-5,-4 6,-4 1,3', C.t('pink', -0.1), { ink: 2 }); if (p.mouth === 'open') P.shape('-7,6 1,4 9,6 6,17 -4,17', 'ink', { ink: 1.5 }); else { P.stroke('1,3 1,7 -8,10', 2.2); P.stroke('1,7 10,10', 2.2); }
    for (const k of [-1, 1]) { P.stroke([k * 26, 2, k * 54, -4 + sw], 1.3); P.stroke([k * 26, 6, k * 55, 7 + sw], 1.3); }
  };
  P.at(x, y, s, 0, () => {
    if (pose === 'loaf') {
      P.limb([62, -20, 92, -18, 96 + sw * 3, -44, 84 + sw * 8, -58], [18, 17, 15, 11], 'cream', { shade: 4 }); P.limb([88 + sw * 5, -52, 84 + sw * 8, -58], [12, 11], patch, {});
      P.shape([-66, 0, -78, -34, -56, -66 - br, 0, -76 - br, 54, -64 - br, 78, -32, 70, 0], 'cream', { shade: 13, dark: 0.26, ink: 3.6, inside: () => P.flat('8,-84 66,-72 84,-30 60,-22 30,-40', patch, 1) }); P.stroke('-24,-2 -20,-14 -6,-14 -2,-2', 2.2); P.stroke('4,-2 8,-14 22,-14 26,-2', 2.2);
      P.at(p.hx || -26, -74 - br, 1, p.tilt || 0, face); return;
    }
    P.limb([44, -14, 84, -8, 98 + sw * 4, -30, 88 + sw * 12, -58], [20, 19, 16, 12], 'cream', { shade: 5 }); P.limb([95 + sw * 7, -46, 88 + sw * 12, -58], [15, 12], patch, {});
    P.shape([-40, 0, -58, -28, -52, -76, -34, -112 - br, 0, -124 - br, 34, -112 - br, 54, -74, 60, -26, 44, 0], 'cream', { shade: 13, dark: 0.26, ink: 3.8, inside: () => P.flat('30,-130 66,-80 64,-34 40,-46 28,-80', patch, 1) });
    P.stroke('-20,-58 -24,-20 -22,-4', 2.6); P.stroke('20,-58 24,-20 22,-4', 2.6); P.shape('-34,4 -34,-9 -18,-13 -4,-8 -3,4', 'cream', { shade: 3 }); P.shape('4,4 5,-8 20,-13 35,-9 36,4', 'cream', { shade: 3 }); for (const k of [-24, -14, 14, 25]) P.stroke([k, 3, k, -4], 1.6);
    P.at(0, -128 - br, 1, p.tilt || 0, face);
  });
}

// The feed's arms: hairy, so nobody could mistake them for a yellow coat.
export function furry(P, d, ws, fill, o = {}) {
  const n = d.length / 2, pt = u => { const f = Math.min(n - 1.001, u * (n - 1)), i = Math.floor(f), q = f - i; return [lerp(d[i * 2], d[i * 2 + 2], q), lerp(d[i * 2 + 1], d[i * 2 + 3], q)]; }, w = u => { const f = Math.min(ws.length - 1.001, u * (ws.length - 1)), i = Math.floor(f); return lerp(ws[i], ws[i + 1], f - i); };
  const N = o.tufts || 9, len = o.fur || 15; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, [x, y] = pt(u), [x2, y2] = pt(Math.min(1, u + 0.04)), [x1, y1] = pt(Math.max(0, u - 0.04)), L = Math.hypot(x2 - x1, y2 - y1) || 1, tx = (x2 - x1) / L, ty = (y2 - y1) / L, h = w(u) / 2 - 3; for (const k of [-1, 1]) { const bx = x - ty * k * h, by = y + tx * k * h; P.shape(poly(bx - tx * 13, by - ty * 13, bx - ty * k * (len + 3) + tx * 9, by + tx * k * (len + 3) + ty * 9, bx + tx * 12, by + ty * 12), fill, { ink: 2.6 }); } }
  P.limb(d, ws, fill, o);
}
// ── The shadow. Origin: between its feet. ────────────────
// p: t, wake 0..1 (eyes), wave 0..1 (one arm lifts), solid 0..1, up (both hands), phone
//    count (0 to 10: holds up that many fingers)
function _shadow(P, x, y, s, p = {}) {
  const t = p.t || 0, g = P.g, C = P.C, wk = p.wake || 0, w = p.wave || 0, u = p.up || 0, solid = p.solid === undefined ? 0.62 : p.solid, ink = p.color || '#1b1a2c', st = p.stretch || 1;
  const sway = S(t * 0.7) * 2.5, wv = p.still ? 0 : S(t * 5.2) * w, cn = p.count !== undefined && u > 0.5, n10 = p.count || 0;
  // p.on: the colour of whatever's behind it. Then it's plain solid paint, already
  // mixed to look see-through, same as everybody else is drawn. Use that wherever the
  // shadow is the ANSWER: one phone didn't draw the clever see-through one at all.
  // Otherwise: drawn solid on its own sheet first, so overlapping limbs don't show through.
  const O = { ink: 0 }, body = (I, ink) => {
    I.limb([-14, -150, -19 + sway * 0.2, -76, -17, -2], [27, 19, 13], ink, O); I.limb([14, -150, 20 + sway * 0.2, -76, 20, -2], [27, 19, 13], ink, O); I.shape('-30,4 -26,-9 -10,-8 -9,4', ink, O); I.shape('12,4 13,-8 29,-9 34,4', ink, O);
    I.shape([-33, -146, -38, -200, -46 + sway, -262, -26 + sway, -286, 0 + sway, -290, 27 + sway, -286, 47 + sway, -262, 39, -200, 34, -146, 0, -138], ink, O);                        // hoodie body
    I.shape([-34 + sway, -286, -40 + sway * 1.3, -326, -25 + sway * 1.5, -360, 2 + sway * 1.6, -371, 28 + sway * 1.5, -358, 41 + sway * 1.3, -326, 34 + sway, -286, 0 + sway, -278], ink, O); // hood
    const arm = (k, lift) => { const e = lerp(0, 1, lift), sx = k * 42 + sway, hx = lerp(k * 60, k * ((p.count !== undefined ? 74 : 96) + wv * 13), e) + sway, hy = lerp(-108, -336 + Math.abs(wv) * 6, e), ex = lerp(k * 62, k * 92, e), ey = lerp(-190, -246, e); I.limb([sx, -262, ex, ey, hx, hy], [25, 18, 13], ink, O); const a = Math.atan2(hy - ey, hx - ex); if (cn) return; for (const b of [-0.62, -0.22, 0.16, 0.54]) I.limb([hx, hy, hx + Math.cos(a + b) * 17, hy + S(a + b) * 17, hx + Math.cos(a + b * 1.15) * 31, hy + S(a + b * 1.15) * 31], [8, 5.6, 3], ink, O); I.limb([hx, hy, hx + Math.cos(a - k * 1.25) * 20, hy + S(a - k * 1.25) * 20], [7, 4], ink, O); };
    if (!p.lend) arm(-1, u); if (p.lend !== 1) arm(1, Math.max(w, u)); else arm(-1, u);   // lend: 1 = somebody else is drawing its other arm
  };
  const sh = p.on ? null : sheet(), q = 1.6, w0 = 360, h0 = 460; if (sh) { const c = sh.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sh.width, sh.height); c.setTransform(q, 0, 0, q, w0 * q / 2, (h0 - 24) * q); body(P.sub(c), ink); }
  P.at(x, y, [s * (p.flip ? -1 : 1), s * st], p.lean || 0, () => {
    if (cn) for (const k of [-1, 1]) digits(P, k * 74 + sway, -352, k, clamp01u((k > 0 ? n10 : n10 - 5), 5), p.pop || 0, C);
    if (sh) { g.save(); g.globalAlpha *= solid; g.drawImage(sh, -w0 / 2, -(h0 - 24), w0, h0); g.restore(); } else body(P, mix(C[p.on] || p.on, ink, solid));
    if (solid > 0.5 || wk > 0.3) { const a = clamp01(solid * 0.5 + wk * 0.5); g.save(); g.globalAlpha *= a * 0.55; P.stroke([-24 + sway, -300, -30 + sway * 1.3, -328, -18 + sway * 1.4, -350, 2 + sway * 1.5, -357, 21 + sway * 1.4, -349, 31 + sway * 1.3, -327, 25 + sway, -300], 2, C.t('sage', -0.25)); P.stroke([-9 + sway, -284, -11 + sway, -252, -10 + S(t * 1.1) * 2, -234], 2.6, C.t('sage', -0.1)); P.stroke([10 + sway, -284, 12 + sway, -240, 10 + S(t * 1.1 + 1) * 3, -196], 2.6, C.t('sage', -0.1)); P.stroke('-26,-190 -22,-166 22,-166 27,-190', 2, C.t('sage', -0.35)); g.restore(); }
    if (wk > 0.05) { const b = blink(t, 11) < 0.5 ? 0.15 : 1, k = clamp01(wk); g.save(); g.globalAlpha *= k; for (const e of [-1, 1]) P.dot(e * 12.5 + sway * 1.5, -323, 4.6, 'cream', 7.5 * b); g.restore(); }
  });
}
const clamp01u = (v, m) => Math.max(0, Math.min(m, v));
// One hand, n fingers up. The newest one pops.
function digits(P, x, y, k, n, pop, C) {
  const on = C.t('sage', 0.25), off = C.t('navy', 0.05), F = [[-0.66, 27, 10], [-0.3, 33, 10.5], [0.02, 35, 10.5], [0.34, 31, 10], [1.12, 25, 10.5]];
  P.at(x, y, 1.28, 0, () => { for (let i = 0; i < 5; i++) { const up = i < n, [a, l, w] = F[i], q = up ? (i === n - 1 ? 1 + pop * 0.35 : 1) : 0.34, ang = -Math.PI / 2 - k * a, x0 = Math.cos(ang) * 11, y0 = S(ang) * 11; P.limb([x0, y0, x0 + Math.cos(ang) * l * q * 0.5, y0 + S(ang) * l * q * 0.5, x0 + Math.cos(ang) * l * q, y0 + S(ang) * l * q], [w + 1, w, w - 1], up ? on : off, { ink: 2.6 }); } P.oval(0, 2, 17, 17, n > 0 ? on : off, { ink: 2.6 }); });
}
export function walker(P, x, y, s, p = {}) {
  const t = p.t || 0, u = p.up || 0, d = p.dark || 0, C = P.C, st = p.step || 0; if (d < 1) P.at(x, y, s, p.lean || 0, () => {
    for (const k of [-1, 1]) { const f = k * st; P.limb([k * 14, -150, k * 19, -76 - Math.max(0, f) * 8, k * 18, -6 - Math.max(0, f) * 16], [29, 25, 22], C.t('teal', -0.35), { shade: 4, ink: 3 }); P.shape([k * 20 - 16, 4 - Math.max(0, f) * 16, k * 20 - 12, -11 - Math.max(0, f) * 16, k * 20 + 12, -11 - Math.max(0, f) * 16, k * 20 + 16, 4 - Math.max(0, f) * 16], 'red', { ink: 2.6 }); }
    const arm = k => { const hx = lerp(k * 40, k * 96, u), hy = lerp(-196, -330, u), ex = lerp(k * 68, k * 92, u), ey = lerp(-188, -246, u); if (u > 0.3) hand(P, hx, hy - 8, -1.57 + k * 0.2, C.skinP, 'open', 1.1); P.limb([k * 42, -258, ex, ey, hx, hy], [31, 27, 22], 'navy', { shade: 5, ink: 3 }); }; if (u < 0.5) { arm(-1); arm(1); }
    P.shape('-40,-138 -44,-200 -50,-262 -26,-288 26,-288 50,-262 44,-200 40,-138 0,-130', 'navy', { shade: 9, dark: 0.45 }); P.shape('-38,-284 -44,-326 -28,-360 2,-371 30,-358 44,-326 38,-284 0,-274', 'navy', { shade: 7, dark: 0.45 }); P.stroke('-2,-366 0,-320 -4,-280', 2, C.t('navy', -0.4)); P.stroke('-30,-282 0,-270 32,-282', 2.4);
    if (u < 0.5) { P.g.save(); P.g.globalAlpha *= 0.75 + 0.25 * S(t * 3); P.stroke('-46,-318 -30,-362 2,-375 32,-361 47,-318', 4, C.t('gold', 0.3)); P.g.restore(); } if (u >= 0.5) { arm(-1); arm(1); }
  });
  if (d > 0) { const y1 = y + lerp(-376, 14, d) * s, e = i => S(i * 2.1 + t * 3) * 7 * (d < 1 ? 1 : 0), sh = () => shadow(P, x, y, s, { t, up: u, wake: p.wake === undefined ? clamp01((d - 0.7) * 4) : p.wake, solid: 1, still: true, color: '#1b1a2c' }); if (d >= 1) sh(); else P.clip([x - 170 * s, y - 420 * s, x + 170 * s, y - 420 * s, x + 170 * s, y1 + e(1), x + 90 * s, y1 + e(2), x + 20 * s, y1 + e(3), x - 60 * s, y1 + e(4), x - 170 * s, y1 + e(5)], sh); }
}
let sh0 = null; function sheet() { if (!sh0) { sh0 = document.createElement('canvas'); sh0.width = 360 * 1.6; sh0.height = 460 * 1.6; } return sh0; }

// ── Nana Bo. Origin: base of the neck. ───────────────────
function _nana(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, skin = C.skinN, br = S(t * 1.4) * 1.2, op = p.eyes === undefined ? blink(t, 6) : p.eyes, m = p.mood || 'smile', L = p.look || [0, 0];
  P.at(x, y, s, 0, () => {
    if (p.body !== false) { P.shape('-92,170 -90,104 -76,52 -48,24 0,12 48,24 76,52 90,104 92,170', 'teal', { shade: 14, lit: 5, ink: 3.8 }); P.stroke('0,24 -2,100 2,170', 2.6); for (const yy of [64, 100, 136]) P.oval(9, yy, 5, 5, 'gold', { ink: 2 }); for (const k of [-58, -30, 34, 60]) P.stroke([k, 60, k * 1.12, 110, k * 1.14, 164], 1.8, C.t('teal', -0.35)); }
    if (p.arms) p.arms(br);
    P.at(0, 14 + br, 1, (p.tilt || 0) + S(t * 0.9) * 0.02, () => {
      P.limb('-34,-128 34,-92', [4, 4], 'wood', { ink: 2.2 }); P.limb('34,-130 -22,-96', [4, 4], 'wood', { ink: 2.2 }); P.dot(-36, -129, 5, 'red'); P.dot(36, -131, 5, 'red');
      P.shape('-24,-100 -28,-120 -10,-136 14,-136 29,-120 24,-100', C.t('sage', 0.35), { shade: 5 }); P.stroke('-14,-104 -8,-122 8,-128', 1.8); P.stroke('2,-104 12,-118 18,-108', 1.8);
      P.shape('-44,-48 -54,-74 -40,-102 0,-112 40,-102 54,-74 46,-46', C.t('sage', 0.35), { shade: 6 });
      P.shape('-40,-58 -42,-80 -26,-96 0,-99 28,-95 42,-78 40,-54 30,-30 10,-16 -10,-16 -30,-32', skin, { shade: 7, dark: 0.2 });
      P.shape('-44,-66 -42,-98 -8,-108 26,-104 45,-90 46,-66 34,-84 10,-92 -6,-92 -30,-84', C.t('sage', 0.35), { ink: 2.6 }); P.stroke('-34,-90 -16,-98 -4,-97', 1.8); P.stroke('8,-97 24,-94 36,-84', 1.8);
      P.flat('-32,-44 -18,-48 -14,-38 -26,-34', 'red', 0.32); P.flat('20,-48 34,-44 28,-34 16,-38', 'red', 0.32);
      if (!p.noGlasses) { for (const k of [-1, 1]) { P.oval(k * 21, -60, 20, 19, C.t('sage', 0.6), { ink: 4.2 }); eye(P, k * 20, -58, 8.4, { open: op, look: L, happy: true }); P.stroke([k * 21 - 11, -68, k * 21 - 5, -73], 2.6, 'white'); } P.stroke('-3,-62 0,-65 4,-62', 3.4); }
      else for (const k of [-1, 1]) P.stroke([k * 18 - 8, -58, k * 18, -62, k * 18 + 8, -58], 3);
      P.shape('-7,-46 0,-52 8,-46 5,-38 -5,-38', C.t('pink', 0.1), { ink: 2.4, shade: 2 });
      if (m === 'smile') { P.stroke('-14,-31 0,-25 14,-31', 3); P.stroke('-17,-34 -14,-30', 1.8); P.stroke('17,-34 14,-30', 1.8); } else if (m === 'sleep') P.oval(0, -28, 4.5, 5.5 + S(t * 1.4) * 1.5, 'ink', { ink: 0 }); else if (m === 'o') P.oval(0, -28, 6, 7, 'ink', { ink: 0 }); else P.stroke('-11,-28 0,-30 11,-28', 3);
    });
    if (p.scarf !== false) { P.limb([-38, 8 + br, 0, 22 + br, 38, 8 + br], [24, 28, 24], 'red', { shade: 6 }); for (const k of [-24, -8, 8, 24]) P.stroke([k, 6 + br, k - 2, 26 + br], 1.8, C.t('red', -0.4)); }
    if (p.armsFront) p.armsFront(br);
  });
}

// ── Dez. Origin: base of a very long neck. ───────────────
// Dungarees, turn-ups and big boots. climb: on a ladder. sit: on the floor, heels dug in.
function dezLegs(P, kind, t) {
  const C = P.C, leg = (a, b, c, d, e, f) => { P.limb([a, b, c, d, e, f], [50, 46, 40], 'teal', { shade: 8, ink: 3.4 }); }, cuff = (x, y, r) => P.at(x, y, 1, r, () => P.shape(poly(-23, -9, 23, -9, 24, 8, -24, 8), C.t('teal', 0.28), { ink: 2.8, shade: 3 })), boot = (x, y, r, k = 1) => P.at(x, y, [k, 1], r, () => { P.shape('-17,-18! 15,-18! 19,-2 40,4 46,20! -19,20!', 'brown', { shade: 5, ink: 3.4 }); P.shape(poly(-20, 17, 47, 17, 47, 25, -20, 25), 'ink', { ink: 1.6 }); P.stroke('4,-10 15,-7', 2.4, 'cream'); P.stroke('8,-2 20,1', 2.4, 'cream'); });
  if (kind === 'climb') { boot(-34, 268, 0, -1); leg(-26, 160, -34, 206, -32, 246); cuff(-32, 246, 0.02); boot(38, 222, 0, 1); leg(26, 158, 46, 182, 34, 202); cuff(34, 202, 0.1); }
  if (kind === 'sit') { boot(176, 214, -1.05 + S(t * 9) * 0.03, 1); leg(22, 164, 98, 164, 152, 194); cuff(152, 195, -1.2); }
  if (kind === 'sit2') { boot(74, 212, 0.05, 1); leg(-12, 170, 62, 138, 66, 186); cuff(66, 190, 0.06); }
}
function _dez(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, skin = C.skinD, br = S(t * 1.6) * 1.2, op = p.eyes === undefined ? blink(t, 4) : p.eyes, m = p.mood || 'grin', L = p.look || [0.6, 0];
  P.at(x, y, s, 0, () => {
    if (p.body !== false) {
      if (p.legs) dezLegs(P, p.legs, t);
      P.shape(p.legs ? '-56,150 -60,110 -66,52 -50,26 -18,14 18,14 50,26 66,52 60,110 56,150' : '-62,190 -60,110 -66,52 -50,26 -18,14 18,14 50,26 66,52 60,110 62,190', 'cream', { shade: 11, dark: 0.22, ink: 3.6 }); P.stroke('-66,56 -52,62', 2.2); P.stroke('66,56 52,62', 2.2);
      P.shape(p.legs ? '-54,166 -56,112 -36,96! -34,68! 34,68! 36,96! 56,112 54,166 30,184 0,176 -30,184' : '-60,192 -56,112 -36,96! -34,68! 34,68! 36,96! 56,112 60,192', 'teal', { shade: 10, ink: 3.4 }); if (p.legs === 'sit') dezLegs(P, 'sit2', t); P.limb('-30,70 -36,40 -34,20', [9, 9], 'teal', { ink: 2.4 }); P.limb('30,70 36,40 34,20', [9, 9], 'teal', { ink: 2.4 }); P.oval(-29, 76, 5, 5, 'gold', { ink: 2 }); P.oval(29, 76, 5, 5, 'gold', { ink: 2 }); P.shape('-20,92! 20,92! 18,122 0,127 -18,122', 'teal', { shade: 3, ink: 2.2 }); P.limb('8,96 12,78', [4, 4], 'gold', { ink: 1.8 }); P.limb('-6,96 -7,74', [6, 5], C.t('sage', 0.2), { ink: 1.8 });
    }
    P.shape('-13,-34 13,-34 14,20 0,27 -14,20', skin, { shade: [8, -8], dark: 0.4 });
    if (p.arms) p.arms(br);
    P.at(1, -26 + br, 1, (p.tilt || 0) + S(t * 0.75) * 0.02, () => {
      P.shape('-35,-86! -37,-140! -28,-147 30,-148! 40,-136! 37,-86!', 'ink', { ink: 2 }); for (let i = 0; i < 6; i++) P.stroke([-28 + i * 11, -140, -26 + i * 11, -128], 2.2, C.t('navy', 0.18));
      P.shape('-36,-62 -46,-68 -47,-50 -36,-42', skin, { shade: 3 });
      P.shape('-34,-92 -37,-56 -32,-22 -14,-4 10,-3 28,-18 34,-50 35,-92 0,-98', skin, { shade: 7, dark: 0.34 });
      eye(P, -11, -57, 7, { open: op, look: L, white: true, color: C.brown }); eye(P, 20, -57, 6.6, { open: op, look: L, white: true, color: C.brown });
      const b = m === 'worry' ? 4 : 0; P.stroke([-23, -72 + b, -12, -77 - b, 0, -73 - b], 4.4); P.stroke([12, -73 - b, 22, -77 - b, 31, -72 + b], 4.2);
      P.stroke('6,-56 14,-40 2,-36', 2.8);
      if (m === 'grin') { P.shape('-11,-25 6,-22 24,-27 17,-14 6,-10 -5,-15', 'ink', { ink: 1.6 }); P.shape('-8,-24 6,-21.5 21,-25.5 17,-19 5,-17 -4,-19', 'white', { ink: 0 }); } else if (m === 'worry') { P.shape('-7,-22 6,-26 18,-22 17,-14 -6,-14', 'white', { ink: 2.4 }); P.stroke('-6,-18 17,-18', 1.6); P.stroke('2,-24 2,-14', 1.4); P.stroke('10,-24 10,-14', 1.4); } else if (m === 'o') P.oval(6, -18, 6, 8, 'ink', { ink: 0 }); else P.stroke('-8,-20 6,-17 20,-22', 3);
      P.limb('-38,-96 0,-101 38,-96', [9, 9], 'brown', { ink: 2.6, cut: 2 }); for (const k of [-1, 1]) { P.oval(k * 14 + 2, -101, 13, 12, 'gold', { ink: 3 }); P.oval(k * 14 + 2, -101, 8, 7.5, C.t('sage', 0.3), { ink: 2 }); P.stroke([k * 14 - 2, -104, k * 14 + 2, -107], 2, 'white'); }
      if (p.smudge !== false) P.flat('-28,-34 -18,-38 -16,-30 -25,-26', 'ink', 0.35);
    });
    if (p.armsFront) p.armsFront(br);
  });
}

// ── Marguerite, last bus of the night. Origin: base of the neck. ──
function _marguerite(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, skin = C.skinM, br = S(t * 1.2) * 1.2, op = p.eyes === undefined ? blink(t, 9) : p.eyes, m = p.mood || 'dry', L = p.look || [0, 0];
  P.at(x, y, s, 0, () => {
    P.shape('-46,-26 -62,-60 -58,-92 -30,-108 30,-108 58,-92 62,-60 46,-24', C.t('brown', -0.5), { ink: 2.6 });
    if (p.body !== false) { P.shape('-104,180 -100,100 -84,48 -50,22 0,14 50,22 84,48 100,100 104,180', 'navy', { shade: 14, dark: 0.45, lit: 5, ink: 3.8 }); P.shape('-16,-14 16,-14 20,20 0,34 -20,20', skin, { shade: [8, -8], dark: 0.4 }); P.shape('-20,14 0,34 -16,70 -48,26', 'navy', { shade: 5, dark: 0.45 }); P.shape('20,14 0,34 16,70 48,26', 'navy', { shade: 5, dark: 0.45 }); P.shape('-9,30 9,30 6,46 10,90 0,102 -10,90 -6,46', 'red', { shade: 3, ink: 2.6 }); for (const yy of [92, 130]) for (const k of [-26, 26]) P.oval(k, yy, 5.4, 5.4, 'gold', { ink: 2 }); P.shape('-78,58! -50,54! -49,70! -77,74!', 'gold', { ink: 2.2 }); P.letters('47', -63, 70, 15, 'ink', { neat: true }); }
    if (p.arms) p.arms(br);
    P.at(0, -8 + br, 1, (p.tilt || 0) + S(t * 0.6) * 0.012, () => {
      P.shape('-40,-72 -42,-42 -32,-18 -10,-6 12,-6 32,-18 43,-42 41,-72 0,-86', skin, { shade: 8, dark: 0.3 });
      for (const k of [-1, 1]) { P.shape([k * 40, -84, k * 60, -78, k * 64, -58, k * 54, -44, k * 42, -52], C.t('brown', -0.5), { ink: 2.2 }); P.pen(P.line([k * 47, -40, k * 58, -30, k * 50, -16, k * 40, -26], true), 3.4, C.gold); }
      for (const k of [-1, 1]) { eye(P, k * 17, -50, 7.4, { open: op, look: L, white: true, color: C.brown, lid: 0.3, lidColor: C.t('teal', 0.1) }); P.stroke([k * 7, -66, k * 17, -71, k * 29, -66], 3.8); }
      P.shape('-8,-30 0,-46 9,-30 0,-25', skin, { ink: 0, shade: 3 }); P.stroke('-3,-46 -9,-31 0,-26 9,-31', 2.4); P.flat('-34,-32 -22,-36 -18,-26 -30,-22', 'red', 0.3); P.flat('24,-36 36,-32 30,-22 20,-26', 'red', 0.3);
      if (m === 'dry') { P.shape('-15,-17 -4,-21 0,-19 5,-21 17,-20 8,-12 -4,-11', 'red', { ink: 2.4 }); P.stroke('-14,-17 2,-16 18,-21', 2); } else { P.shape('-16,-20 -4,-22 0,-20 5,-22 18,-21 9,-9 -6,-9', 'red', { ink: 2.4 }); P.shape('-11,-18 0,-17.5 13,-19 6,-14 -5,-14', 'white', { ink: 0 }); }
      P.shape('-48,-72 -56,-98 -34,-116 0,-121 36,-116 57,-98 49,-72 0,-82', 'navy', { shade: 8, dark: 0.45, ink: 3.4 }); P.shape('-49,-70 -50,-82 0,-92 50,-82 50,-70 0,-80', 'gold', { ink: 2.6 }); P.shape('-46,-70 0,-81 47,-70 40,-60 0,-68 -38,-60', 'ink', { ink: 2 }); P.oval(0, -100, 9, 8, 'red', { ink: 2.4 });
    });
    if (p.armsFront) p.armsFront(br);
  });
}

// ── Mo, face of the feed. Origin: bottom middle. ─────────
// want 0..1: how badly it needs you. Fur stands up, smile gains teeth, pupils swell.
function _mo(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, g = P.g, k = p.want || 0, mood = p.mood || 'happy', sq = S(t * 3.4) * 0.03 * (p.still ? 0 : 1), shrink = p.bald || 0;
  P.at(x, y, [s * (1 + sq), s * (1 - sq)], p.tilt || 0, () => {
    const cy = -78, n = 22, pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU - TAU / 4, w = 1 + 0.05 * S(a * 3 + t * 2), R = 72 * w, tuft = (15 + 5 * rnd(i) + 11 * k + S(t * 2.4 + i * 1.9) * 2.5) * (1 - shrink); const da = TAU / n; pts.push([Math.cos(a) * R * 1.04, cy + S(a) * R, true], [Math.cos(a + da * 0.62) * (R + tuft) * 1.04, cy + S(a + da * 0.62) * (R + tuft), true]); }
    const arm = (sd, up) => { const w = S(t * 6 + sd) * 7 * up; P.limb([sd * 66, cy + 14, sd * (90 + w * 0.4), cy + 14 - 26 * up, sd * (88 + w), cy + 4 - 62 * up], [22, 19, 20], C.t('gold', -0.08), { ink: 3 }); if (p.hands) P.at(sd * (88 + w), cy - 2 - 62 * up, 1, sd * 0.12, () => { P.oval(0, 0, 19, 18, C.t('gold', -0.08), { ink: 3, shade: 3 }); P.shape('-8,7 -7,0 0,-3 7,0 8,7 0,10', C.t('red', 0.25), { ink: 0 }); for (const b of [-1, 0, 1]) P.dot(b * 9, -7 - (b ? 0 : 3), 3.4, C.t('red', 0.25)); }); };
    if (!p.noArms) { arm(-1, p.armL === undefined ? (mood === 'sad' ? 0 : 0.35) : p.armL); arm(1, p.armR === undefined ? (mood === 'sad' ? 0 : 1) : p.armR); }
    for (const sd of [-1, 1]) P.shape([sd * 14 - 18, -3, sd * 26 - 14, -14, sd * 28 + 14, -14, sd * 32 + 12, 0, sd * 26, 4], 'red', { shade: 3, ink: 3 });
    P.shape(pts, 'gold', { shade: 12, dark: 0.28, lit: 5, ink: 3.6 });
    if (p.back) { P.shape([-16, cy + 58, -26, cy + 40, -8, cy + 34, 0, cy + 22, 12, cy + 34, 28, cy + 38, 18, cy + 56, 22, cy + 68, 2, cy + 64, -18, cy + 70], C.t('gold', 0.2), { ink: 3, shade: 4 }); for (const [a, b] of [[-34, -24], [-8, -44], [24, -30], [40, 2], [-46, 6], [-12, -8], [14, 2]]) P.stroke([a, cy + b, a + 3, cy + b + 11, a, cy + b + 16], 2.6, C.t('gold', -0.26)); return; }
    P.oval(4, cy + 26, 42, 34, 'cream', { ink: 0 }); for (const a of [[-20, 40], [-4, 48], [14, 44], [28, 34]]) P.stroke([a[0], cy + a[1], a[0] + 3, cy + a[1] + 7], 2, C.t('gold', -0.2));
    P.flat([-58, cy + 2, -42, cy - 4, -34, cy + 8, -46, cy + 16], 'red', 0.4); P.flat([42, cy - 4, 58, cy + 2, 48, cy + 16, 34, cy + 8], 'red', 0.4);
    const L = p.look || [0, 0], R = 19 + 3 * k, bl = p.eyes === undefined ? blink(t, 2) : p.eyes; for (const sd of [-1, 1]) { const X = sd * 25 + 2, Y = cy - 10; if (bl < 0.3 || mood === 'cry' && S(t * 2) > 0.2) { P.stroke([X - 14, Y + 2, X, Y - 8, X + 14, Y + 2], 4.4); continue; } P.oval(X, Y, R, R * 1.12, 'white', { ink: 3.2 }); P.dot(X + L[0], Y + 1 + L[1], R * (0.62 + 0.2 * k), 'ink', R * (0.72 + 0.2 * k)); P.dot(X - R * 0.24 + L[0], Y - R * 0.34 + L[1], R * 0.24, 'white'); P.dot(X + R * 0.22 + L[0], Y + R * 0.3 + L[1], R * 0.13, 'white'); if (mood === 'sad' || mood === 'cry') { P.stroke([X - sd * -14, Y - R * 1.5, X, Y - R * 1.5 - 3, X - sd * 13, Y - R * 1.05], 3.6); } }
    if (mood === 'cry') for (const sd of [-1, 1]) { const u = (t * 0.8 + (sd > 0 ? 0.5 : 0)) % 1; P.shape([sd * 32 + 2, cy + 10 + u * 50, sd * 32 - 4, cy + 20 + u * 50, sd * 32 + 2, cy + 26 + u * 50, sd * 32 + 8, cy + 20 + u * 50], C.t('teal', 0.4), { ink: 2.2, alpha: 1 - u * 0.6 }); }
    P.shape([-5, cy + 10, 9, cy + 10, 2, cy + 17], 'red', { ink: 2 });
    if (mood === 'sad' || mood === 'cry') P.stroke([-12, cy + 34, 2, cy + 25, 16, cy + 34], 4); else if (k < 0.45) { P.shape([-15, cy + 21, 2, cy + 25, 19, cy + 21, 13, cy + 37, 2, cy + 42, -9, cy + 37], 'ink', { ink: 2.4 }); P.flat([-6, cy + 36, 2, cy + 32, 11, cy + 36, 2, cy + 41], 'red'); }
    else { const w = 22 + 24 * k, h = 14 + 17 * k; P.shape([2 - w, cy + 18, 2, cy + 23, 2 + w, cy + 18, 2 + w * 0.7, cy + 20 + h, 2, cy + 24 + h, 2 - w * 0.7, cy + 20 + h], 'ink', { ink: 2.6 }); const nT = Math.round(5 + k * 5); for (let i = 0; i < nT; i++) { const X = 2 - w * 0.82 + (i + 0.5) / nT * w * 1.64; P.shape([X - w / nT * 0.8, cy + 20 + 2 * (1 - Math.abs(X) / w), X + w / nT * 0.8, cy + 20 + 2 * (1 - Math.abs(X) / w), X, cy + 27 + 4 * k], 'white', { ink: 1.4 }); } }
  });
}

// ── Pigeons. One of them has a hat. ──────────────────────
function _pigeon(P, x, y, s, p = {}) {
  const t = p.t || 0, C = P.C, n = p.still ? 0 : Math.max(0, S(t * 3.3 + x)) * 5, c = p.color || C.t('stone', 0.12);
  P.at(x, y, [s * (p.flip ? -1 : 1), s], p.a || 0, () => { P.stroke('-4,-6 -6,2 -12,3', 3, 'red', { flat: true }); P.stroke('8,-6 8,2 2,3', 3, 'red', { flat: true }); P.shape('-22,-10 -26,-30 -12,-44 12,-42 32,-24 52,-8 24,-4 0,-4', c, { shade: 6 }); P.stroke('0,-30 20,-26 38,-12', 2.4); P.stroke('4,-22 18,-18 28,-11', 1.8); P.at(-2 - n, n * 0.6, 1, 0, () => { P.shape('-20,-34 -26,-54 -16,-68 0,-68 8,-54 6,-34', C.t('stone', -0.14), { shade: 5 }); P.flat('-22,-40 4,-42 4,-36 -20,-34', 'teal', 0.8); P.shape('-24,-57 -38,-51 -23,-47', 'gold', { ink: 2.4 }); P.dot(-12, -57, 4, 'gold'); P.dot(-12, -57, 2.1, 'ink'); if (p.hat) { P.shape('-20,-68 -19,-82 5,-83 6,-68', p.hat === true ? 'red' : p.hat, { shade: 3, ink: 2.6 }); P.stroke('-27,-67 -8,-65 14,-68', 4); } }); });
}

// ── A gull. Has facts. ───────────────────────────────────
// o: fly (0..1: wings out), look (-1 or 1: which way), cross (frown), hop
function aGull(P, x, y, s, t, o = {}) {
  const C = P.C, b = S(t * 1.5) * 1.2, turn = o.look || ((t % 7) > 5.2 ? -1 : 1), fl = o.fly || 0; P.at(x, y, s, 0, () => {
    if (fl) { const f = S(t * 17); P.shape([-10, -84, -30, -110 - f * 44, -78, -128 - f * 78, -118, -112 - f * 92, -70, -96 - f * 40, 24, -62], C.t('stone', 0.3), { shade: 6, ink: 2.8 }); for (const k of [-24, -10]) P.limb([k, -46, k - 16, -34], [5.4, 5], 'gold', { ink: 2 }); }
    else
    for (const k of [-10, 14]) { P.limb([k, -44, k + 1, -14], [5.4, 5], 'gold', { ink: 2 }); P.shape([k - 10, -10, k, -16, k + 13, -10, k + 4, -12], 'gold', { ink: 2 }); }
    P.shape([-44, -54, -34, -84 - b, -8, -98 - b, 22, -96 - b, 44, -72, 40, -46, 8, -34, -22, -38], 'white', { shade: 8, dark: 0.22, ink: 2.8 }); 
    if (fl) { const f = S(t * 17 + 0.3); P.shape([-22, -78, -20, -120 - f * 50, 22, -150 - f * 84, 74, -146 - f * 96, 40, -112 - f * 50, 30, -66, 0, -58], C.t('stone', 0.42), { shade: 6, ink: 2.8 }); P.shape([44, -148 - f * 90, 74, -146 - f * 96, 50, -124 - f * 66], 'ink', { ink: 2 }); } else { P.shape([-86, -44, -60, -66, -30, -86 - b, 4, -84 - b, 20, -64, -6, -48, -40, -44], C.t('stone', 0.42), { shade: 6, ink: 2.8 }); P.shape('-86,-44 -60,-58 -44,-52 -56,-43', 'ink', { ink: 2 }); P.stroke('-30,-62 -8,-58 8,-64', 1.8, C.t('stone', 0)); }
    P.at(28, -98 - b, [turn, 1], S(t * 0.9) * 0.04, () => { P.shape('-20,16 -23,-12 -19,-38 0,-48 20,-38 24,-14 22,16 0,24', 'white', { shade: 5, dark: 0.22, ink: 2.8 }); P.flat('-18,18 -20,4 20,4 20,18 0,22', 'white'); P.shape('14,-26 34,-26 47,-15 45,-5! 38,-12 14,-12', 'gold', { ink: 2.6, shade: 2 }); P.shape('30,-13 37,-11 34,-7', 'red', { ink: 0 }); P.stroke('16,-19 40,-17', 1.6); P.limb('30,-15 40,8', [5, 5], C.t('gold', 0.35), { ink: 1.8 }); P.oval(4, -28, 6.6, 6.6, C.t('gold', 0.5), { ink: 2 }); P.dot(5.5, -27, 3, 'ink'); P.stroke('-7,-38 13,-32', 3.6); });
  });
}

// ── The shadow, running. Origin: its feet. ───────────────
// o: phase (steps), go (0 = standing), face (-1 / 1), wave, climb (up a string)
export function runner(P, x, y, s, o = {}) {
  const C = P.C, t = o.t || 0, ph = o.phase || 0, go = o.go || 0, ink = '#1b1a2c', L = { ink: 2.6, line: C.t('sage', -0.25) }, bob = go * Math.abs(S(ph)) * 13, w = o.wave || 0;
  P.at(x, y, [s * (o.face < 0 ? -1 : 1), s], go * 0.14, () => {
    P.flat('-40,2 0,-6 44,2 0,9', 'ink', 0.3); const hip = [0, -92 - bob], sh = [8 * go, -170 - bob];
    const leg = q => { const a = S(q), u = Math.max(0, Math.cos(q)) * go; const f = go ? [hip[0] + a * 46, -6 - u * 34] : [q > 2 ? -15 : 16, -4], k = [(hip[0] + f[0]) / 2 + 16 * go + (go ? 0 : f[0] * 0.2), (hip[1] + f[1]) / 2 + 4]; P.limb([...hip, ...k, ...f], [27, 21, 15], ink, L); P.shape([f[0] - 10, f[1] + 4, f[0] - 8, f[1] - 8, f[0] + 10, f[1] - 8, f[0] + 22, f[1] + 1, f[0] + 18, f[1] + 7], ink, L); };
    const arm = (q, up) => { const a = S(q) * go, e = [sh[0] - a * 30 + (up ? 34 : go ? 0 : q > 2 ? -22 : 24), sh[1] + (up ? -4 : 36)], h = up ? [sh[0] + 50 + S(t * 9) * 12, sh[1] - 62] : [e[0] + (go ? 26 : 0) - a * 14, e[1] + (go ? 4 - a * 16 : 36)]; P.limb([sh[0], sh[1] + 6, ...e, ...h], [24, 18, 13], ink, L); if (up) for (const b of [-0.6, -0.15, 0.3]) P.limb([h[0], h[1], h[0] + S(b) * 22, h[1] - Math.cos(b) * 22], [8, 4], ink, { ink: 1.6, line: L.line }); };
    leg(ph + Math.PI); arm(ph); P.shape([hip[0] - 26, hip[1] + 8, hip[0] - 28, hip[1] - 36, sh[0] - 32, sh[1] + 4, sh[0] - 6, sh[1] - 18, sh[0] + 28, sh[1] - 4, hip[0] + 30, hip[1] - 34, hip[0] + 26, hip[1] + 8], ink, L);
    leg(ph); const hx = sh[0] + 8, hy = sh[1] - 52; P.shape([hx - 34, hy + 34, hx - 38, hy - 4, hx - 22, hy - 34, hx + 4, hy - 42, hx + 28, hy - 32, hx + 36, hy - 4, hx + 30, hy + 32, hx, hy + 42], ink, L); for (const k of [-3, 19]) P.dot(hx + k, hy - 2, 4.8, 'cream', blink(t, 11) < 0.5 ? 1 : 7.6); P.stroke([hx - 6, hy + 40, hx - 12 - go * 12, hy + 66, hx - 12 - go * 18, hy + 78], 3, 'cream', { flat: true }); P.stroke([hx + 10, hy + 40, hx + 8 - go * 14, hy + 76, hx + 6 - go * 22, hy + 108], 3, 'cream', { flat: true });
    arm(ph + Math.PI, w > 0.05);
  });
}

// ── Prod them, and they jump (see prod.js) ───────────────
export const pell = jelly('pell', _pell, 20, 130), soup = jelly('soup', _soup, 14, 82), shadow = jelly('shadow', _shadow, -190, 160), nana = jelly('nana', _nana, 20, 112), dez = jelly('dez', _dez, 10, 120), marguerite = jelly('marguerite', _marguerite, 10, 112), juno = jelly('juno', _juno, 10, 112);
export const mo = jelly('mo', _mo, -78, 100), pigeon = jelly('pigeon', _pigeon, -30, 44), seagull = jelly('gull', aGull, -76, 66);
