// What the tug of war looks like. The feed clips cords to the post and heaves.
// Your finger's holding a patch down, and the patch is held down by stitches,
// and the stitches… well. Count them.
import { Sheet } from './sheet.js';
import { peg, crease, tape } from '../art/paper.js';
import { clamp01, lerp, rnd } from '../art/ink.js';
import { sound } from '../audio.js';
import { cfg } from '../config.js';
const S = Math.sin, K = Math.cos, TAU = Math.PI * 2, N = 12;

// What's biting the paper. It gets nastier as the week goes on. (Drawn pointing down, cord coming out of the top.)
const BITES = [
  P => P.at(0, 4, 2.3, 0, () => peg(P, 0, 0, 'gold')),
  P => { P.shape([[-15, 2, true], [15, 2, true], [20, 25, true], [-20, 25, true]], 'navy', { ink: 3, shade: 4 }); P.flat([[-17, 19, true], [17, 19, true], [19, 25, true], [-19, 25, true]], 'stone', 0.7); for (const s of [-1, 1]) { P.stroke([s * 4, 4, s * 5, -13, s * 13, -13, s * 12, 4], 5, 'ink', { flat: true }); P.stroke([s * 4, 4, s * 5, -13, s * 13, -13, s * 12, 4], 2.2, 'stone', { flat: true }); } },
  P => { const d = [-9, -8, -10, 22, 0, 30, 10, 22, 9, -10, 0, -17, -6, -11]; P.stroke(d, 7.4, 'ink', { flat: true }); P.stroke(d, 3.6, 'stone', { flat: true }); P.shape('-13,-16 0,-24 13,-16 12,-4 -12,-4', 'pink', { ink: 2.8, shade: 3 }); tape(P, 0, 13, 40, -0.12, { h: 15 }); },
  P => { const d = [0, -16, 2, 4, 13, 20, 4, 35, -11, 30, -13, 17]; const e = P.C.t('stone', -0.12), b = [[-21, 26, true], [-13, 5, true], [-5, 24, true]]; P.stroke(d, 14, e, { flat: true }); P.flat([[-24, 28, true], [-13, 0, true], [-2, 26, true]], e); P.oval(0, -17, 8.6, 8.6, e, { ink: 0 }); P.stroke(d, 9.6, 'ink', { flat: true }); P.flat(b, 'ink'); P.oval(0, -17, 6.4, 6.4, 'ink', { ink: 0 }); P.oval(0, -17, 2.4, 2.4, e, { ink: 0 }); P.stroke([1, 2, 9, 15, 9, 22], 2, e, { flat: true }); },
];
const YARN = ['gold', 'red', 'pink', 'stone'];

export class Tug {
  constructor(G, card) { this.G = G; this.card = card; this.pic = card.el.querySelector('.pic'); this.H = this.pic.clientHeight / (this.pic.clientWidth / 400); this.t = 0; this.in = 0; this.out = 0; this.tight = 0; this.sewn = N; this.snapT = Array(N).fill(-9); this.act = Math.max(0, Math.min(3, (card.entry.act || 1) - 1)); this.def = card.entry.kind === 'finale'; this.k = 0; }
  // F: the fight. f: your finger, or nothing. Every frame, until it's over.
  frame(dt, F, f, side) {
    const G = this.G, p = Math.min(1.3, F.pull), fps = G.weak ? 11 : 18; this.t += dt; if (this.dir !== F.dir) { this.dir = F.dir; this.in = 0; this.bit = false; } this.side = side; this.in = G.calm ? 1 : Math.min(1, this.in + dt * 3.4); if (this.in > 0.8 && !this.bit) { this.bit = true; if (this.t < 1.5 || G.time > (G.bitT || 0)) { G.bitT = G.time + 1; sound.clap && sound.clap(); } }
    this.tight += (clamp01(p * 1.05 + Math.abs(F.y) * 0.8) - this.tight) * Math.min(1, dt * 14); this.p = p;
    // One stitch at a time, both ways. They pop from the side it's pulling on.
    const want = f || F.y > 0.02 ? Math.round(N * clamp01(1 - Math.max(0, F.y) / cfg.hold.loseAt * 1.04)) : N; this.k -= dt; if (this.k <= 0 && want !== this.sewn) { this.k = want < this.sewn ? 0.03 : 0.045; if (want < this.sewn) { this.sewn--; this.snapT[this.sewn] = this.t; } else { this.snapT[this.sewn] = -9; this.sewn++; } }
    if (!this.def) { if (!this.s) { this.s = new Sheet(this.card.el, 400, this.H, { fps: side ? fps + 8 : fps, k: 1.15, cls: 'tug' }); this.card.dark.after(this.s.c); } this.far = side ? F.shown * 400 : 0; const X = f ? f.x / G.W * 400 : 200, Y = f ? (f.y / G.H - (side ? 0 : F.shown)) * this.H : this.H * 0.55; if (f) this.at = [X - (side ? F.shown * 400 : 0), Y]; this.s.draw(dt, (P, t) => this.cords(P, t)); }
    if (!this.r) { this.r = new Sheet(G.ringEl, 170, 170, { fps, k: 2, cls: 'sew' }); this.r.move(-85, -85); }
    this.slip = !!f && F.pull > cfg.hold.gripLimit || !f && F.danger > 0.2; this.f = !!f; const catchK = 1 + 0.4 * Math.max(0, 1 - (G.time - (G.catchT || 0)) / 0.22); this.r.c.style.scale = catchK > 1 ? catchK.toFixed(3) : ''; this.r.draw(dt, (P, t) => this.patch(P, t));
  }
  cords(P, t) {
    const G = this.G, H = this.H, d = this.dir, T = this.tight, still = G.calm, n = Math.floor(t * 12), slack = still ? 0.3 : (1 - T) * (1 - T); P.still = still; P.pose = Math.floor(t * 8);
    if (this.side) this.eyes(P, t);
    for (const s of [-1, 1]) {
      const c = this.side ? [200 + d * 146 + this.far, H * (s < 0 ? 0.25 : 0.7)] : [200 + s * 172, H * (d > 0 ? 0.27 : 0.6)], ang = this.side ? d * Math.PI / 2 : d > 0 ? 0 : Math.PI, L = this.side ? 90 : (d > 0 ? c[1] : H - c[1]) + 40, k = Math.round(this.in * 6) / 6, off = this.out, fly = off * off * 460;
      // The paper gives a bit: folds, from the thing that's biting it to whatever's holding it down.
      if (this.at && this.in >= 1 && !off && T > 0.25) { const [x, y] = [this.at[0] + this.far, this.at[1]], l = Math.hypot(x - c[0], y - c[1]) || 1, u = 34 / l, w = 78 / l; crease(P, lerp(c[0], x, u), lerp(c[1], y, u), lerp(x, c[0], w), lerp(y, c[1], w), 0.62 * T); }
      P.at(c[0], c[1], 1, ang + (still ? 0 : (off ? off * s * 5 : S(n * 2.4 + s) * 0.05 * T)), () => {
        const y0 = -L * (1 - k) - fly, buzz = still ? 0 : (n % 2 ? 1 : -1) * 2.2 * T * (T > 0.55 ? 1 : 0), sag = s * (this.side ? 1 : -d) * (slack * 26 + off * 40), e = -L - 30, col = YARN[this.act], m = lerp(y0 - 14, e, 0.5), pts = [0, y0 - 12, sag * 0.8 + buzz, lerp(y0 - 12, m, 0.5), sag - buzz, m, sag * 0.5 + buzz, lerp(m, e, 0.5), 0, e];
        P.stroke(pts.map((v, i) => i % 2 ? v + 3 : v + 2.4), 7, 'rgba(23,17,28,.34)', { flat: true }); P.stroke(pts, 7.4, 'ink', { flat: true }); P.stroke(pts, 3.8, col, { flat: true });
        for (let y = y0 - 22; y > e; y -= 13) { const q = (y - y0 + 12) / (e - y0 + 12), x = S(q * Math.PI) * sag; P.stroke([x - 2.4, y + 2.5, x + 2.4, y - 2.5], 1.5, 'ink', { flat: true }); }
        P.at(0, y0, [1, 1 + 0.06 * T], 0, () => BITES[this.act](P));
        if (this.in >= 1 && !off && T > 0.3) for (const q of [-1, 1]) P.stroke([q * 10, 34, q * (16 + 8 * T), 40 + 12 * T], 2, 'rgba(23,17,28,.55)', { flat: true });
      });
    }
  }
  // Dragged sideways, there's a gap. Something's been standing behind this post the whole time.
  eyes(P, t) {
    const w = Math.abs(this.far), n = Math.floor(t * 6), shut = !P.still && n % 17 === 0; if (w < 44 || this.out) return; const x = this.far > 0 ? w / 2 + 4 : 396 - w / 2, y = this.H * 0.4, e = Math.min(1, (w - 44) / 40), r = 8 + 7 * e, look = this.at ? Math.max(-1, Math.min(1, (this.at[0] + this.far - x) / 160)) : 0, up = this.at ? Math.max(-1, Math.min(1, (this.at[1] - y) / 260)) : 0;
    for (const s of [-1, 1]) { const X = x + s * r * 1.12; if (shut) { P.stroke([X - r * 0.7, y, X, y + 3, X + r * 0.7, y], 3, 'cream', { flat: true }); continue; } P.oval(X, y, r * 0.95, r * 1.14, 'cream', { ink: 0 }); P.dot(X + look * r * 0.42, y + up * r * 0.5, r * 0.46, 'ink'); }
    if (e > 0.7) { const g = r * 1.5; P.stroke([x - g, y + r * 2.3, x - g * 0.4, y + r * 2.9, x + g * 0.4, y + r * 2.9, x + g, y + r * 2.3], 3.4, 'cream', { flat: true }); for (let i = -2; i < 3; i++) P.stroke([x + i * g * 0.36, y + r * 2.35 + (2 - Math.abs(i)) * 1.6, x + i * g * 0.36, y + r * 3 + (2 - Math.abs(i)) * 0.8], 2, 'cream', { flat: true }); }
  }
  patch(P, t) {
    const G = this.G, g = P.g, still = G.calm, n = Math.floor(t * 10), p = this.p, d = this.dir, f = this.f, hot = this.slip, sq = still ? 0 : p, ask = f || still ? 1 : 1 + 0.09 * S(n * 0.9), body = this.def ? 'gold' : hot ? 'red' : 'cream', yarn = hot && !this.def ? 'cream' : 'red', sx = this.side ? 1 + sq * 0.13 : 1 - sq * 0.07, sy = this.side ? 1 - sq * 0.07 : 1 + sq * 0.13, ox = this.side ? sq * 6 * d : 0, oy = this.side ? 0 : -sq * 6 * d; P.still = still;
    P.at(85 + ox, 85 + oy, [sx * ask, sy * ask], still ? 0 : (n % 2 ? 1 : -1) * 0.012 * p, () => {
      const loop = (r, w, sd) => { const q = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, R = r + (rnd(i * 1.7 + sd + (still ? 0 : n % 3)) - 0.5) * w; q.push([K(a) * R, S(a) * R]); } return q; }, trace = q => { q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
      const O = loop(62, 3, 1), I = loop(46, 2.4, 9), fill = (c, dx, dy, a) => { g.save(); g.globalAlpha *= a; g.translate(dx, dy); g.beginPath(); trace(O); trace(I); g.fillStyle = c; g.fill('evenodd'); g.restore(); }, line = (q, w) => { g.beginPath(); trace(q); g.lineWidth = w; g.lineJoin = 'round'; g.strokeStyle = P.C.ink; g.stroke(); };
      fill('#17111c', 3, 6, 0.32); fill(P.C.t(body, -0.34), 1.4, 3.4, 1); fill(P.C[body], 0, 0, 1); line(O, 3); line(I, 2.4);
      for (let i = 0; i < N; i++) { // from the side it's pulling on, left, right, left…
        const base = this.side ? (d > 0 ? 0 : Math.PI) : -d * Math.PI / 2, m = N - 1 - i, a = base + (m % 2 ? 1 : -1) * Math.ceil(m / 2) / N * TAU, tilt = (rnd(i + 2) - 0.5) * 0.3; P.at(K(a) * 62, S(a) * 62, 1, a + tilt, () => {
          if (i < this.sewn && f) { P.stroke([-9, 1.6, 10, 1.6], 4, 'rgba(23,17,28,.5)', { flat: true }); P.stroke([-9, 0, 10, 0], 6, 'ink', { flat: true }); P.stroke([-8, 0, 9, 0], 3.2, yarn, { flat: true }); }
          else { P.dot(-9, 0, 2, 'ink'); P.dot(10, 0, 2, 'ink'); const q = clamp01((this.t - this.snapT[i]) / 0.3), w = still ? 0 : S(n + i * 2) * 1.5; if (i >= this.sewn || !f) { const c = d2 => { P.stroke(d2, 4.4, 'ink', { flat: true }); P.stroke(d2, 2.2, yarn, { flat: true }); }; c([10, 0, 15 + 7 * (1 - q), -4 + w, 19 + 10 * (1 - q), 2 - w * 2]); c([-9, 0, -4, 5 + w, 1, 3]); } }
        });
      }
    });
  }
  // Held on through all of it: ping! (Lost? The clips stay on, and off it goes, cords and all.)
  end(won) { if (this.r) { this.r.end(); this.r = null; } const s = this.s; this.s = null; if (!s) return; if (!won || this.G.calm) { won ? s.end() : setTimeout(() => s.end(), 900); return; } let last = performance.now(); const go = now => { if (!s.c.isConnected) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; this.out = Math.min(1, this.out + dt * 2.6); this.tight *= 0.8; s.draw(dt, (P, t) => this.cords(P, t)); this.out < 1 ? requestAnimationFrame(go) : s.end(); }; requestAnimationFrame(go); }
}
