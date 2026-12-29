// A small drawing kit. Everything is drawn in a 400-wide space, H tall.
// `truth` (0..1) turns any drawing into its hidden version: paint drains to
// ink and chalk outlines appear. Scenes get that for free.
const cache = new Map();
function rgb(hex) {
  let c = cache.get(hex);
  if (!c) { const n = parseInt(hex.slice(1), 16); c = [n >> 16, (n >> 8) & 255, n & 255]; cache.set(hex, c); }
  return c;
}
const INK_LO = [9, 8, 22], INK_HI = [58, 50, 104];
export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
export const ease = x => { x = clamp01(x); return x * x * (3 - 2 * x); };

export class Pen {
  constructor(ctx, H) { this.g = ctx; this.H = H; this.truth = 0; this.memo = new Map(); }
  setTruth(t) { t = Math.round(clamp01(t) * 24) / 24; if (t !== this.truth) { this.truth = t; this.memo.clear(); } }
  col(hex, a = 1) {
    const key = hex + a; let s = this.memo.get(key);
    if (s) return s;
    const c = rgb(hex), t = this.truth;
    let r = c[0], g = c[1], b = c[2];
    if (t) {
      const l = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      r = lerp(r, lerp(INK_LO[0], INK_HI[0], l), t); g = lerp(g, lerp(INK_LO[1], INK_HI[1], l), t); b = lerp(b, lerp(INK_LO[2], INK_HI[2], l), t);
    }
    s = a === 1 ? `rgb(${r | 0},${g | 0},${b | 0})` : `rgba(${r | 0},${g | 0},${b | 0},${a})`;
    this.memo.set(key, s); return s;
  }
  chalk() { if (this.truth > 0.15) { const g = this.g; g.lineWidth = 1.7; g.lineJoin = 'round'; g.strokeStyle = `rgba(226,224,255,${0.5 * this.truth})`; g.stroke(); } }
  done(color, a) { this.g.fillStyle = this.col(color, a); this.g.fill(); if (a === undefined || a === 1) this.chalk(); }

  bg(...stops) {
    const g = this.g, gr = g.createLinearGradient(0, 0, 0, this.H);
    stops.forEach((c, i) => gr.addColorStop(i / Math.max(1, stops.length - 1), this.col(c)));
    g.fillStyle = gr; g.fillRect(-60, -60, 520, this.H + 120);
  }
  fade(y0, y1, c, a0, a1) {
    const gr = this.g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, this.col(c, a0)); gr.addColorStop(1, this.col(c, a1));
    this.g.fillStyle = gr; this.g.fillRect(-60, Math.min(y0, y1), 520, Math.abs(y1 - y0));
  }
  glow(x, y, r, c, a) {
    const gr = this.g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, this.col(c, a)); gr.addColorStop(1, this.col(c, 0));
    this.g.fillStyle = gr; this.g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  flat(x, y, w, h, c, a) { this.g.fillStyle = this.col(c, a); this.g.fillRect(x, y, w, h); }
  rect(x, y, w, h, r, c, a) {
    const g = this.g; r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    this.done(c, a);
  }
  circle(x, y, r, c, a) { const g = this.g; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); this.done(c, a); }
  oval(x, y, rx, ry, c, a, rot = 0) { const g = this.g; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); this.done(c, a); }
  poly(pts, c, a) { const g = this.g; g.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[0], pts[1]); g.closePath(); this.done(c, a); }
  shape(fn, c, a) { const g = this.g; g.beginPath(); fn(g); this.done(c, a); }
  line(pts, w, c, a) {
    const g = this.g; g.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[0], pts[1]);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = this.col(c, a); g.stroke();
  }
  curve(fn, w, c, a) { const g = this.g; g.beginPath(); fn(g); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = this.col(c, a); g.stroke(); }
  at(x, y, s, rot, fn, sy) { const g = this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, sy === undefined ? Math.abs(s) : sy); fn(); g.restore(); }
  text(str, x, y, size, c, a = 1, align = 'center') {
    const g = this.g; g.font = `600 ${size}px Fredoka, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = this.col(c, a); g.fillText(str, x, y);
  }

  // ── faces ──────────────────────────────────────────
  // In truth mode every face stops smiling and looks straight at you.
  face(x, y, s, o = {}) {
    const t = this.truth, dark = o.color || '#2b2140', blink = t < 0.5 && ((o.t || 0) + (o.seed || 0) * 1.7) % 3.7 < 0.13;
    const gap = (o.gap || 11) * s, lx = (o.look || 0) * 3 * s * (1 - t);
    if (t > 0.4) {
      for (const d of [-1, 1]) { this.g.beginPath(); this.g.arc(x + d * gap, y, 5.2 * s, 0, TAU); this.g.fillStyle = `rgba(240,238,255,${t})`; this.g.fill(); this.g.beginPath(); this.g.arc(x + d * gap, y, 1.8 * s, 0, TAU); this.g.fillStyle = '#0b0918'; this.g.fill(); }
      this.g.beginPath(); this.g.moveTo(x - 6 * s, y + 13 * s); this.g.lineTo(x + 6 * s, y + 13 * s); this.g.lineWidth = 2 * s; this.g.strokeStyle = `rgba(240,238,255,${t * 0.9})`; this.g.stroke();
      return;
    }
    if (o.eyes === 'happy') for (const d of [-1, 1]) this.curve(g => g.arc(x + d * gap, y + 2 * s, 5 * s, Math.PI * 1.1, Math.PI * 1.9), 3 * s, dark);
    else if (blink) for (const d of [-1, 1]) this.line([x + d * gap - 4 * s, y, x + d * gap + 4 * s, y], 2.6 * s, dark);
    else for (const d of [-1, 1]) { this.circle(x + d * gap + lx, y, (o.big ? 6.4 : 4) * s, dark); if (o.big) { this.circle(x + d * gap + lx + 2 * s, y - 2.4 * s, 2.3 * s, '#ffffff'); this.circle(x + d * gap + lx - 2 * s, y + 2.4 * s, 1.2 * s, '#ffffff', 0.8); } }
    if (o.cheeks !== false) for (const d of [-1, 1]) this.oval(x + d * (gap + 8 * s), y + 9 * s, 5 * s, 3.4 * s, o.cheek || '#ff8fa0', 0.55);
    const my = y + 9 * s;
    if (o.mood === 'open') this.shape(g => { g.arc(x + lx, my, 6.5 * s, 0, Math.PI); g.closePath(); }, '#a8324f');
    else if (o.mood === 'o') this.oval(x + lx, my + 3 * s, 3.4 * s, 4.4 * s, '#a8324f');
    else if (o.mood === 'sad') this.curve(g => g.arc(x + lx, my + 9 * s, 6 * s, Math.PI * 1.2, Math.PI * 1.8), 2.6 * s, dark);
    else if (o.mood === 'cat') { this.curve(g => { g.arc(x - 4 * s, my, 4 * s, 0, Math.PI); }, 2.3 * s, dark); this.curve(g => { g.arc(x + 4 * s, my, 4 * s, 0, Math.PI); }, 2.3 * s, dark); }
    else this.curve(g => g.arc(x + lx, my - 2 * s, 6 * s, Math.PI * 0.15, Math.PI * 0.85), 2.6 * s, dark);
  }

  // Soft patch of shade that belongs to whoever is standing in it.
  ground(x, y, w, a = 0.2) { this.oval(x, y, w, w * 0.2, '#1c1233', a); }

  // ── a chunky little person. y is where the feet are ──
  buddy(x, y, s, o = {}) {
    const top = o.top || '#ff7a59', skin = o.skin || '#f2b98c', legs = o.legs || '#3a3560', hair = o.hair || '#4a2b22', t = o.t || 0;
    this.ground(x, y + 2, 34 * s, 0.22);
    this.at(x, y, s, o.lean || 0, () => {
      const bob = (o.bob || 0), hy = -118 + bob;
      this.line([-11, -38 + bob, -12 + (o.stepL || 0), -4], 15, legs); this.line([11, -38 + bob, 12 + (o.stepR || 0), -4], 15, legs);
      this.oval(-14 + (o.stepL || 0), -2, 11, 6, '#fff4e6'); this.oval(14 + (o.stepR || 0), -2, 11, 6, '#fff4e6');
      const arm = (side, a) => { const L = 40, sx = side * 23, sy = -80 + bob, ang = a; const ex = sx + Math.sin(ang) * L * side, ey = sy + Math.cos(ang) * L; this.line([sx, sy, ex, ey], 13, top); this.circle(ex, ey, 7.5, skin); return [ex, ey]; };
      const back = o.armR === undefined ? 0.25 : o.armR, front = o.armL === undefined ? 0.25 : o.armL;
      arm(-1, front); arm(1, back);
      this.rect(-27, -94 + bob, 54, 64, 22, top);
      if (o.stripe) { this.flat(-27, -74 + bob, 54, 7, o.stripe, 0.9); this.flat(-27, -58 + bob, 54, 7, o.stripe, 0.9); }
      if (o.style === 'long') this.rect(-34, hy - 32, 68, 74, 32, hair);
      this.circle(0, hy, 31, skin);
      if (o.style === 'curly') for (let i = 0; i < 7; i++) this.circle(Math.cos(Math.PI + i * Math.PI / 6) * 28, hy - 7 + Math.sin(Math.PI + i * Math.PI / 6) * 26, 12, hair);
      else if (o.style === 'bun') { this.circle(0, hy - 38, 13, hair); this.shape(g => { g.arc(0, hy, 32, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(10, hy - 14, -31, hy - 2); }, hair); }
      else if (o.style !== 'back') this.shape(g => { g.arc(0, hy, 32, Math.PI * 0.98, Math.PI * 2.02); g.quadraticCurveTo(14, hy - 20, -8, hy - 14); g.quadraticCurveTo(-26, hy - 10, -32, hy + 2); }, hair);
      if (o.style === 'back') { this.circle(0, hy - 1, 32, hair); }
      else this.face(0, hy + 2, 1, { t, seed: x, mood: o.mood, eyes: o.eyes, look: o.look });
      if (o.hat) { this.poly([-15, hy - 25, 15, hy - 25, 0, hy - 62], o.hat); this.circle(0, hy - 63, 5, '#ffffff'); }
      if (o.beanie) { this.shape(g => { g.arc(0, hy - 6, 33, Math.PI, 0); g.closePath(); }, o.beanie); this.rect(-35, hy - 14, 70, 12, 6, '#fff4e6'); }
    });
  }

  dog(x, y, s, o = {}) {
    const t = o.t || 0, c = o.color || '#e8a04c', wag = Math.sin(t * 14) * 0.5 * (1 - this.truth);
    this.ground(x, y + 2, 52 * s, 0.22);
    this.at(x, y, s, 0, () => {
      this.at(-44, -46, 1, -0.9 + wag, () => this.oval(-14, 0, 20, 8, c));
      for (const lx of [-34, -14, 18, 36]) this.line([lx, -26, lx, -5], 13, lx < 0 ? '#fff4e6' : c);
      this.rect(-50, -62, 98, 44, 22, c); this.oval(8, -28, 34, 13, '#fff4e6');
      const hb = Math.sin(t * 7) * 2 * (1 - this.truth);
      this.poly([26, -104 + hb, 34, -138 + hb, 52, -112 + hb], c); this.poly([62, -112 + hb, 84, -134 + hb, 84, -98 + hb], c);
      this.circle(56, -86 + hb, 32, c); this.oval(58, -72 + hb, 19, 15, '#fff4e6');
      this.face(57, -90 + hb, 1, { t, seed: 3, mood: 'none2', cheeks: false, big: true, gap: 12 });
      this.oval(58, -76 + hb, 6, 4.4, '#2b2140');
      if (this.truth < 0.4) this.rect(53, -66 + hb, 10, 13 + Math.sin(t * 9) * 3, 5, '#ff7d92');
    });
  }

  cat(x, y, s, o = {}) {
    const t = o.t || 0, c = o.color || '#5b5470', c2 = o.belly || '#f7efe4', tail = Math.sin(t * 1.6) * 0.35 * (1 - this.truth);
    this.ground(x, y, 44 * s, 0.22);
    this.at(x, y, s, 0, () => {
      this.curve(g => { g.moveTo(34, -12); g.quadraticCurveTo(82, -8 - tail * 20, 70 + tail * 26, -58); }, 13, c);
      this.oval(0, -38, 40, 42, c); this.oval(0, -28, 22, 28, c2);
      this.oval(-16, -4, 12, 8, c2); this.oval(16, -4, 12, 8, c2);
      const h = -92 + Math.sin(t * 1.6) * 1.5;
      this.poly([-32, h - 8, -29, h - 44, -5, h - 24], c); this.poly([32, h - 8, 29, h - 44, 5, h - 24], c);
      this.poly([-26, h - 16, -25, h - 34, -13, h - 24], '#ff9fb0'); this.poly([26, h - 16, 25, h - 34, 13, h - 24], '#ff9fb0');
      this.oval(0, h, 36, 31, c); this.oval(0, h + 11, 18, 13, c2);
      this.face(0, h, 1, { t, seed: 5, mood: 'cat', gap: 14, big: !o.sleepy, eyes: o.sleepy ? 'happy' : undefined });
      this.poly([-4, h + 6, 4, h + 6, 0, h + 10], '#ff8fa0');
    });
  }

  // The adorable thing. Round, enormous eyes, tiny feet.
  puff(x, y, s, o = {}) {
    const t = o.t || 0, c = o.color || '#ffd9ec', c2 = o.color2 || '#ffb3d6', sq = 1 + Math.sin(t * 5) * 0.035 * (1 - this.truth);
    if (!o.noGround) this.ground(x, y + 2, 56 * s, 0.2);
    this.at(x, y, s, o.tilt || 0, () => {
      this.oval(-22, -3, 14, 8, c2); this.oval(22, -3, 14, 8, c2);
      for (const d of [-1, 1]) this.at(d * 34, -98 * sq, 1, d * (0.3 + Math.sin(t * 5 + d) * 0.08), () => { this.oval(0, -14, 13, 26, c); this.oval(0, -12, 7, 17, c2); });
      this.g.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 60 + (i % 2) * 5; const px = Math.cos(a) * r, py = -58 * sq + Math.sin(a) * (r - 6) * sq; i ? this.g.lineTo(px, py) : this.g.moveTo(px, py); }
      this.g.closePath(); this.g.lineJoin = 'round'; this.done(c);
      this.oval(0, -40, 34, 26, '#ffffff', 0.55);
      this.face(0, -66 * sq, 1.75, { t, seed: 8, big: true, gap: 13, mood: o.mood || 'smile', look: o.look });
      const w = o.wave ? Math.sin(t * 9) * 0.5 : 0;
      this.at(-58, -50, 1, 0.7 + w, () => this.oval(-8, 0, 15, 9, c)); this.at(58, -50, 1, -0.7 - w, () => this.oval(8, 0, 15, 9, c));
    });
  }
  heart(x, y, s, c, a) { this.at(x, y, s, 0, () => this.shape(g => { g.moveTo(0, 9); g.bezierCurveTo(-18, -4, -9, -16, 0, -6); g.bezierCurveTo(9, -16, 18, -4, 0, 9); }, c, a)); }
  tree(x, y, s, c, trunk = '#6b4632') { this.rect(x - 7 * s, y - 40 * s, 14 * s, 44 * s, 5 * s, trunk); this.circle(x, y - 78 * s, 42 * s, c); this.circle(x - 28 * s, y - 56 * s, 27 * s, c); this.circle(x + 28 * s, y - 58 * s, 29 * s, c); }
  pine(x, y, s, c) { this.rect(x - 6 * s, y - 16 * s, 12 * s, 20 * s, 3, '#4b3440'); for (let i = 0; i < 3; i++) this.poly([x - (50 - i * 11) * s, y - (14 + i * 34) * s, x + (50 - i * 11) * s, y - (14 + i * 34) * s, x, y - (82 + i * 34) * s], c); }
}
