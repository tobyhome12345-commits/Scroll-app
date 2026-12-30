// The whole screen sits in a paper frame: four strips of card. It starts off
// neat. The further in you get, the worse it's looked after, and every strike
// is a bite out of it. (It only ever uses the very edge, and never a bit of the
// edge where there's something to find.)
import { Ink, rnd, lerp, poly } from '../art/ink.js';
import { card, under, tape, peer } from '../art/paper.js';
import { Sheet } from './sheet.js';
import { calm } from './motion.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';

const S = Math.sin, W = 400, T = 9;   // T: how much of each strip you can see
// Where the bites go, in the order they're taken. [side, height on an 888 screen, how big]
const SPOTS = [[1, 212, 23], [-1, 470, 22], [1, 497, 21], [-1, 526, 19], [1, 262, 19], [-1, 420, 18], [1, 168, 17], [-1, 142, 15], [1, 538, 15]];
// Same sum the pictures use to fit a short phone, so the bites stay off the same things.
const place = (y, h) => h >= 888 ? y * h / 888 : y + (h - 888) * 0.42;

// One bite: a scoop with teeth marks, its white torn rim, and nothing at all behind it.
function bite(P, sd, y, r, seed, o = {}) {
  const x = sd > 0 ? W + 5 : -5, ring = (k, q) => { const p = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI, z = r * k * (1 + (i % 3 === 0 ? -0.1 : 0.05) + (rnd(seed + i * 1.7 + q) - 0.5) * 0.12); p.push([x - sd * Math.cos(a) * z, y + S(a) * z * 1.15, i % 3 === 0]); } return [...p, [x + sd * 30, y + r * 1.2 * k, true], [x + sd * 30, y - r * 1.2 * k, true]]; };
  under(P, ring(1.1, 0), 4, 0.3); P.shape(ring(1.14, 0), 'white', { ink: 2.4 }); const D = ring(0.94, 3); P.shape(D, '#14101b', { ink: 2 }); if (o.eyes) P.clip(D, () => peer(P, x - sd * r * 0.42, y, r * 0.19, { look: [-sd, 0.2], red: o.red }));
}
// Four strips, laid so the ends overlap. a: 0..4, how far into the story we are.
export function strips(P, h, a, o = {}) {
  const C = P.C, slip = [0, 0, 0.35, 0.8, 1.35][a], col = [C.t('cream', 0.45), C.t('cream', 0.35), 'cream', C.t('cream', -0.12), C.t('cream', -0.26)][a], q = i => (rnd(i * 7.7 + 2) - 0.5) * 2 * slip, S4 = [[W / 2, 0, 0, W + 24, 1], [W - 0, h / 2, Math.PI / 2, h + 24, 2], [0, h / 2, -Math.PI / 2, h + 24, 3], [W / 2, h, Math.PI, W + 24, 4]];
  P.flat(poly(0, 0, W, 0, W, 5, 5, 5, 5, h - 5, W - 5, h - 5, W - 5, 5, W, 5, W, h, 0, h), 'ink');
  for (const [x, y, r, l, i] of S4) P.at(x, y, 1, r + q(i) * 0.0085 * (i === 1 || i === 4 ? 1.5 : 1), () => { const d = [], n = Math.round(l / 40), t = T + q(i + 9) * 1.6 + (i === 4 ? 1 : 0); d.push([-l / 2, -14, true], [l / 2, -14, true]); for (let j = 0; j <= n; j++) d.push([l / 2 - l * j / n, t + (rnd(i * 31 + j) - 0.5) * 2.2, a > 3 && j % 3 === i % 3 && j && j < n]); card(P, d, C.t(col, i % 2 ? 0 : -0.05), { t: 1.6, lift: 4.5, ink: 2.4, a: 0.42 }); });
}
export function frameArt(P, h, o) {
  const a = Math.min(4, o.act || 0), C = P.C; strips(P, h, a);
  // What's holding it together. And what isn't, any more.
  if (a > 2 && !o.neat) { tape(P, 5, place(610, h), 38, 1.35, { h: 14, off: a > 3 ? 0.5 : 0.25 }); tape(P, W - 6, place(436, h), 34, 1.75, { h: 13, color: 'pink', off: a > 3 ? 0.65 : 0 }); }
  if (a > 3 && !o.neat) { const y = place(560, h); P.shape([[W + 4, y - 26, true], [W - 7, y - 20], [W - 10, y - 4, true], [W - 6, y + 12], [W + 4, y + 22, true]], '#14101b', { ink: 2.2, line: 'white' }); }
  for (let i = 0; i < (o.gone || 0); i++) { const s = SPOTS[i % SPOTS.length]; if (i !== o.hide) bite(P, s[0], place(s[1], h), s[2], i * 5 + 3, { eyes: a > 2 && !o.neat && i % 2 === 0, red: o.death }); }
}

// Side on, all mouth. open 0..1. Faces left; flip it for the other edge.
function jaws(P, open, o = {}) {
  const C = P.C, m = 0.12 + open * 0.62, n = 15, R = 47, p = [[4, 0, true]], G = 'gold'; const a0 = Math.PI + m, a1 = Math.PI * 3 - m; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), a = lerp(a0, a1, u), e = i === 0 || i === n * 2, r = e ? R * 0.93 : i % 2 ? R * 1.3 : R * 0.98; p.push([Math.cos(a) * r, S(a) * r, true]); }
  P.dot(4, 0, R * 0.8, C.t('red', -0.45)); P.shape([[8, 6], [-20, 16 + open * 10], [-34, 6 + open * 12], [-14, 2 + open * 3]], 'red', { ink: 2.4 }); P.shape(p, G, { ink: 4, shade: [-5, 7] });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = 14 + i * 9, a = Math.PI + s * m, x = Math.cos(a) * r, y = S(a) * r, nx = -S(a) * -s, ny = Math.cos(a) * -s; const w = 4.4, l = 9 + (i % 2) * 3; P.shape([[x - Math.cos(a) * w, y - S(a) * w, true], [x + nx * l, y + ny * l, true], [x + Math.cos(a) * w, y + S(a) * w, true]], 'white', { ink: 1.8 }); }
  P.oval(-2, -29, 12, 13, 'white', { ink: 3 }); P.dot(-6 + (o.look || 0), -28, 6, 'ink'); P.dot(-8, -31, 2, 'white'); P.stroke([-14, -45, 0, -46, 10, -40], 4); P.dot(16, -14, 6, C.t('red', 0.3));
}

export class Frame {
  constructor(root) { this.root = root; this.c = document.createElement('canvas'); this.c.className = 'edge'; root.appendChild(this.c); this.key = null; this.o = {}; this.fx = []; }
  get h() { return this.root.clientHeight / (this.root.clientWidth / 400); }
  // o: act, gone (strikes used), death, neat. hurt: the last one's just happened.
  set(o, hurt) {
    this.o = Object.assign({}, this.o, o); const q = this.o, w = this.root.clientWidth, key = [q.act, q.gone, q.death, q.neat, w, this.root.clientHeight].join(); if (key === this.key) return; const first = this.key === null; this.key = key;
    if (hurt && !first && q.gone > 0 && !calm()) this.chomp(q.gone - 1); else this.paint();
  }
  paint(hide) { const k = this.root.clientWidth / 400 * Math.min(2, window.devicePixelRatio || 1), h = this.h, c = this.c; if (c.width !== Math.round(400 * k) || c.height !== Math.round(h * k)) { c.width = Math.round(400 * k); c.height = Math.round(h * k); } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); frameArt(new Ink(g, 0), h, Object.assign({ hide }, this.o)); }
  // In from the side, jaws open. CHOMP. Off again, chewing.
  chomp(i) {
    this.paint(i); const [sd, y0, r] = SPOTS[i % SPOTS.length], y = place(y0, this.h), s = new Sheet(this.root, 170, 180, { fps: 60, k: 2, cls: 'chomp' }); s.move(sd > 0 ? 400 - 170 : 0, y - 90); let t = 0, n = -1, bit = false; const seed = i;
    //           how far in, how open
    const POSES = [[70, 0.2], [40, 0.7], [14, 1], [10, 1], [2, 0], [4, 0.04], [1, 0.02], [18, 0.1], [44, 0.02], [80, 0.06]];
    const step = now => { const dt = this.was ? Math.min(0.05, (now - this.was) / 1000) : 0.016; this.was = now; t += dt; const p = Math.floor(t * 13); if (p !== n) { n = p; if (p >= POSES.length || this.gone) { s.end(); this.was = 0; return; } if (p >= 4 && !bit) { bit = true; this.paint(); sound.crunch(); haptics.send([30, 20, 50], [.9, 0, .7]); }
      const [x, o] = POSES[p]; s.wait = 0; s.draw(0.07, P => { P.at(sd > 0 ? 170 + x : -x, 90, [sd > 0 ? 1 : -1, 1], (p % 2 ? 0.04 : -0.03), () => jaws(P, o)); if (p >= 4) for (let j = 0; j < 7; j++) { const u = p - 3, a = 2.2 + rnd(j + seed) * 2, v = 9 + rnd(j * 3) * 9; P.at((sd > 0 ? 170 - r : r) + Math.cos(a) * v * u * sd, 90 + S(a) * v * u * 0.6 + u * u * 1.6, 1, j + u, () => P.shape(poly(-4, -3, 4, -4, 3, 4, -3, 3), 'cream', { ink: 1.8 })); } }); }
      requestAnimationFrame(step); };
    this.was = 0; requestAnimationFrame(step);
  }
}
// The cut edge along the bottom of every post, and the shadow it throws on the one underneath.
export const lipArt = (P, w) => { const C = P.C, d = [[-6, -8, true], [w + 6, -8, true]]; for (let i = 0; i <= 14; i++) d.push([w + 6 - (w + 12) * i / 14, 6 + (rnd(i * 3 + 1) - 0.5) * 3.4, false]); d[2][2] = d[16][2] = true; for (const k of [30, 23, 17, 12, 8]) P.flat(d.map(p => [p[0], p[1] < 0 ? p[1] : p[1] + k, p[2]]), '#120d16', 0.15); P.shape(d.map(p => [p[0], p[1] < 0 ? p[1] : p[1] + 4.5, p[2]]), C.t('cream', -0.32), { ink: 3 }); P.shape(d, C.t('cream', 0.3), { ink: 2.6 }); };
