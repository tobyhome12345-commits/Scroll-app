// Getting from one screen to the next. Paper goes over the whole screen, things
// get swapped behind it, and the paper goes away again: under half a second, and
// a different trick for each sort of place. (Reduced flashing: a plain quick fade.)
import { Ink, W, lerp, clamp01, ease, rnd, poly, TAU } from '../art/ink.js';
import { under } from '../art/paper.js';
import { calm } from './motion.js';
import { sound } from '../audio.js';
const S = Math.sin, IN = 220, OUT = 230, POSES = 6;
const flat = (P, d, c, o) => { under(P, d, 12, 0.42); P.shape(d, c, Object.assign({ ink: 4 }, o)); };
const box = (x, y, X, Y) => [[x, y, true], [X, y, true], [X, Y, true], [x, Y, true]];

// k: 0 … 1. out: is it leaving? H: how tall the screen is, in our units (it's 400 wide).
const kinds = {
  // A page out of a notebook, turned.
  page(P, k, H, out) {
    const C = P.C, e = ease(k), lean = S(k * Math.PI) * 46, x = out ? lerp(W + 40, -90, e) : lerp(W + 90, -40, e), L = out ? -60 : x, R = out ? x : W + 60, d = [[L + (out ? 0 : lean), -20, true], [R + (out ? lean : 0), -20, true], [R - (out ? lean : 0), H + 20, true], [L - (out ? 0 : lean), H + 20, true]]; if (R - L < 4) return;
    flat(P, d, 'cream'); P.clip(d, () => { for (let y = 58; y < H; y += 38) P.stroke([-60, y, 460, y - 2], 2.2, C.t('teal', 0.45), { flat: true }); const m = (out ? R - W : L) + 52; P.stroke([m, -20, m, H + 20], 3, C.t('red', 0.3), { flat: true }); for (let y = 90; y < H; y += 190) P.oval(m - 26, y, 9, 9, C.t('ink', 0.05), { ink: 2 }); });
    // the edge that's bending
    const q = out ? R : L, s = out ? 1 : -1, wd = 14 + S(k * Math.PI) * 40, t = lean * s; P.shape([[q + lean, -20, true], [q + lean - s * wd * 0.2, -20, true], [q - lean - s * wd, H + 20, true], [q - lean, H + 20, true]], C.t('cream', -0.14), { ink: 3 });
  },
  // The feed's teeth, from both sides.
  jaws(P, k, H, out) {
    const C = P.C, e = out ? 1 - ease(k) : ease(k), n = Math.round(H / 74); for (const s of [-1, 1]) { const x = s < 0 ? lerp(-70, 214, e) : lerp(470, 186, e), d = [[s < 0 ? -90 : 490, -30, true]]; for (let i = 0; i <= n * 2; i++) d.push([x + (i % 2 ? -s * 34 : s * 10) + (rnd(i + s) - 0.5) * 12, i / (n * 2) * (H + 40) - 20 + s * 16, true]); d.push([s < 0 ? -90 : 490, H + 30, true]); flat(P, d.map(([a, b, c]) => [a - s * 9, b, c]), 'white'); P.shape(d.map(([a, b, c]) => [a + s * 9, b, c]), 'red', { ink: 3.4 }); P.clip(d.map(([a, b, c]) => [a + s * 9, b, c]), () => { for (let i = 0; i < 14; i++) P.stroke([s < 0 ? -20 : 420, i * H / 13, s < 0 ? x - 90 : x + 90, i * H / 13 + 14], 5, C.t('red', -0.18), { flat: true }); }); }
  },
  // A paper blind, folding down, then folding away underneath itself.
  fold(P, k, H, out) {
    const C = P.C, n = 7, h = H / n; for (let i = n - 1; i >= 0; i--) { const u = clamp01(k * 1.7 - (out ? n - 1 - i : i) * 0.115), e = ease(u), hh = out ? h * (1 - e) : h * e; if (hh < 2) continue; const y = i * h - 1, bend = S(u * Math.PI) * 16, d = [[-14, y, true], [W + 14, y, true], [W + 14 + bend, y + hh + 2, true], [-14 - bend, y + hh + 2, true]]; flat(P, d, i % 2 ? 'teal' : C.t('teal', -0.16), { ink: 3 }); P.flat(d, u < 1 && !out || out && u > 0 ? '#17111c' : 'white', u < 1 && !out || out && u > 0 ? 0.26 * S(u * Math.PI) : 0); for (const x of [90, 310]) if (hh > 12) P.oval(x, y + hh * 0.5, 5, Math.min(5, hh * 0.3), C.t('teal', -0.45), { ink: 1.8 }); }
  },
  // A sheet of card with a hole cut in it. The hole gets smaller.
  hole(P, k, H, out, seed) {
    const C = P.C, g = P.g, e = out ? ease(k) : 1 - ease(k), cx = 200, cy = H * 0.46, r = e * e * 900, a = k * (out ? 0.7 : -0.7) + seed, shape = [[8, 0.62], [5, 0.5], [12, 0.8]][seed % 3], pt = []; for (let i = 0; i < shape[0] * 2; i++) { const b = i / (shape[0] * 2) * TAU + a, q = i % 2 ? shape[1] : 1; pt.push([cx + Math.cos(b) * r * q, cy + S(b) * r * q]); }
    const path = dy => { g.beginPath(); g.rect(-60, -60, 520, H + 120); if (r > 3) { pt.forEach(([x, y], i) => i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); g.closePath(); } }; if (r > 3) { g.save(); g.globalAlpha = 0.3; g.fillStyle = '#17111c'; path(16); g.fill('evenodd'); g.restore(); } g.fillStyle = C.t('navy', 0.02); path(0); g.fill('evenodd');
    g.save(); path(0); g.clip('evenodd'); for (let i = 0; i < 26; i++) P.at(rnd(i + seed) * W, rnd(i * 3 + seed) * H, 0.8 + rnd(i * 7), rnd(i) * 3, () => P.shape('0,-9! 3,-3! 9,0! 3,3! 0,9! -3,3! -9,0! -3,-3!', i % 4 ? C.t('navy', 0.2) : 'gold', { ink: 0 })); g.restore(); if (r > 3) { P.stroke([...pt.flat(), ...pt[0]], 13, C.t('cream', 0), { flat: true }); P.stroke([...pt.flat(), ...pt[0]], 3.6, 'ink', { flat: true }); }
  },
  // Cards, dealt all over the place. Then somebody tips the table.
  deal(P, k, H, out, seed) {
    const C = P.C, cs = ['gold', 'red', 'cream', 'teal', 'pink', C.t('navy', 0.1)]; for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const i = r * 2 + c, o = (i * 5 + seed) % 8, x = 88 + c * 224, y = (r + 0.5) * H / 4, s = rnd(i + seed) - 0.5, w = 142, h = H / 8 + 46; let X = x, Y = y, A = s * 0.22, z = 1; if (!out) { const u = clamp01(k * 2.1 - o * 0.15); if (u <= 0) continue; const e = 1 - ease(u); X += (c ? 1 : -1) * e * 300; Y -= e * 200; A += e * s * 4; z = 1 + e * 0.3; } else { const u = clamp01(k * 1.35 - (3 - r) * 0.08 - Math.abs(s) * 0.1); Y += u * u * (H + 260); X += s * u * 160; A += s * u * 3; } P.at(X, Y, z, A, () => { flat(P, box(-w, -h, w, h), cs[(i + seed) % cs.length]); P.pen(P.line(box(-w + 14, -h + 14, w - 14, h - 14), true), 2.6, C.t('ink', 0.1)); P.at(0, 0, 2.4, 0, () => P.shape('0,-16! 5,-5! 16,0! 5,5! 0,16! -5,5! -16,0! -5,-5!', 'cream', { ink: 1.6 })); }); }
  },
  // A black sheet drops, and gets ripped straight down the middle.
  rip(P, k, H, out) {
    const C = P.C; if (!out) { const y = lerp(-H - 60, 0, 1 - Math.pow(1 - k, 2)), d = box(-20, y - 30, W + 20, y + H + 26); flat(P, d, C.t('ink', 0.02), { line: C.t('ink', 0.3) }); return; }
    const zig = Array.from({ length: 15 }, (_, i) => [200 + (i % 2 ? 1 : -1) * (12 + rnd(i) * 22), i / 14 * (H + 60) - 30, true]), e = Math.pow(k, 1.6); for (const s of [-1, 1]) P.at(200 + s * (8 + e * 330), H * 0.9 + e * 60, 1, s * e * 0.5, () => P.at(-200, -H * 0.9, 1, 0, () => { const d = [...zig, [s < 0 ? -40 : 440, H + 30, true], [s < 0 ? -40 : 440, -30, true]], w = [...zig.map(([x, y, c], i) => [x - s * (9 + rnd(i * 5) * 9), y, c]), [s < 0 ? -40 : 440, H + 30, true], [s < 0 ? -40 : 440, -30, true]]; flat(P, w, 'white'); P.shape(d, C.t('ink', 0.02), { ink: 0 }); }));
  },
};

export class Turns {
  constructor(root) { this.root = root; this.todo = []; this.n = 0; }
  // Cover everything up, do fn, and uncover it again.
  go(kind, fn, hush) {
    this.todo.push(fn); if (this.mode === 'in') return; const R = this.root; R.classList.add('on');
    if (calm()) { this.mode = 'in'; R.classList.add('plain'); setTimeout(() => { this.swap(); requestAnimationFrame(() => setTimeout(() => { if (this.mode !== 'in') R.classList.remove('on', 'plain'); }, 40)); }, 240); return; }
    this.kind = kinds[kind] || kinds.page; this.seed = this.n++; if (!this.c) { this.c = document.createElement('canvas'); R.append(this.c); } const s = Math.min(1.5, window.devicePixelRatio || 1), w = R.clientWidth || innerWidth, h = R.clientHeight || innerHeight; this.c.width = Math.round(w * s); this.c.height = Math.round(h * s); this.k = this.c.width / W; this.H = this.c.height / this.k;
    this.mode = 'in'; this.t0 = performance.now(); this.pose = -1; if (!hush) sound.page(this.seed % 3); if (!this.going) { this.going = true; const f = now => { if (!this.going) return; requestAnimationFrame(f); this.frame(now); }; requestAnimationFrame(f); }
  }
  swap() { this.mode = 'swap'; const L = this.todo; this.todo = []; for (const fn of L) fn(); if (this.mode === 'swap') this.mode = ''; }
  frame(now) {
    if (!this.root.isConnected) { this.going = false; return; }
    const out = this.mode === 'out', k = clamp01((now - this.t0) / (out ? OUT : IN)), pose = Math.ceil(k * POSES); if (pose !== this.pose) { this.pose = pose; this.draw(pose / POSES, out); }
    if (k < 1) return; if (!out) { this.swap(); this.c.offsetWidth; if (this.mode === 'in') { this.t0 = performance.now(); return; } this.mode = 'out'; this.t0 = performance.now() + 30; this.pose = -1; } else { this.mode = ''; this.going = false; this.root.classList.remove('on'); }
  }
  draw(k, out) { const g = this.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(this.k, 0, 0, this.k, 0, 0); const P = new Ink(g, 0); P.boil = 0; P.top = 0; P.low = this.H; this.kind(P, k, this.H, out, this.seed); }
}
export const KINDS = Object.keys(kinds);
