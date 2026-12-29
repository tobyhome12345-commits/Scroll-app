// Paints one post onto its canvas: scene, stranger, word, glitch.
import { Pen } from './pen.js';
import { scenes } from './scenes.js';
import { drawShadow, drawWord } from './shadow.js';

const pens = new WeakMap();
// v: {t, wake, reach, truth, step, word, write, clear, glitch, shadow (bool), seed}
export function paint(canvas, post, v) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const w = canvas.width, h = canvas.height, k = w / 400;
  let P = pens.get(canvas);
  if (!P) { P = new Pen(ctx, h / k); pens.set(canvas, P); }
  P.H = h / k; P.setTruth(v.truth || 0);
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalAlpha = 1;
  const a = post.shadow, o = post.scene, sv = Object.assign({}, v, { t: v.st === undefined ? v.t : v.st });
  const mid = () => { if (a && v.shadow && !(v.step > 0.02)) drawShadow(P, a, sv); };
  scenes[o.type](P, v.t, o, mid);
  // Once revealed it steps out in front of everything.
  if (a && v.shadow && v.step > 0.02) { ctx.fillStyle = `rgba(9,8,22,${0.2 * v.step})`; ctx.fillRect(-60, -60, 520, P.H + 120); if (v.write > 0) drawWord(P, v.word, v.write, sv.t, v.clear); P.glow(200, P.H * 0.5, 230, '#6f66c9', 0.42 * v.step); drawShadow(P, a, sv); }
  if (v.glitch > 0) glitch(ctx, w, h, v.glitch, v.t);
}

// Torn, sliding strips. Changes 12 times a second and never flashes the
// whole screen, so it stays comfortable to look at.
// Works from ONE half-size snapshot: copying a canvas onto itself strip by
// strip makes the phone re-copy the whole picture every time.
let snap = null;
function glitch(ctx, w, h, amount, t) {
  const f = Math.floor(t * 12), r = i => { const s = Math.sin(f * 91.7 + i * 47.3) * 43758.5; return s - Math.floor(s); };
  const n = Math.round(3 + amount * 9), q = 0.5, sw = Math.ceil(w * q), sh = Math.ceil(h * q);
  if (!snap) snap = document.createElement('canvas');
  if (snap.width !== sw || snap.height !== sh) { snap.width = sw; snap.height = sh; }
  snap.getContext('2d', { alpha: false }).drawImage(ctx.canvas, 0, 0, sw, sh);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const y = Math.floor(r(i) * h), dx = Math.floor((r(i + 100) - 0.5) * w * 0.34 * amount), hh = Math.min(Math.max(4, Math.floor(r(i + 50) * h * 0.075)), h - y); if (hh < 2) continue;
    ctx.drawImage(snap, 0, y * q, sw, hh * q, dx, y, w, hh);
    if (i % 3 === 0) { ctx.globalAlpha = 0.28 * amount; ctx.fillStyle = i % 2 ? '#ff3d81' : '#38f0d8'; ctx.fillRect(dx, y, w, Math.max(2, hh * 0.35)); ctx.globalAlpha = 1; }
  }
}
