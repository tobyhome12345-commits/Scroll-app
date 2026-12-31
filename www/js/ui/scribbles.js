// Everything in the notebook that isn't a word: pencil doodles, crossings-out,
// the little running man in the corner, and the snaps of what you've found.
import { Ink, rnd, poly, lerp, clamp01, TAU } from '../art/ink.js';
import { Stage } from '../art/stage.js';
import { under, tape, ripped, card } from '../art/paper.js';
import { sheet } from './skins.js';
const S = Math.sin, LEAD = '#4a4350';
const url = c => `url(${c.toDataURL('image/png')})`;
// Two goes at the same drawing, side by side, so it can fidget.
const twice = (w, h, fn) => { const k = 2, c = document.createElement('canvas'); c.width = w * k * 2; c.height = h * k; const g = c.getContext('2d'); for (const f of [0, 1]) { g.setTransform(k, 0, 0, k, f * w * k, 0); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); const P = new Ink(g, 0); P.boil = f; P.amp = 1.6; fn(P, f); g.restore(); } return c; };
const pen = (P, d, w = 2.4, c = LEAD) => P.stroke(d, w, c);
const loop = (P, x, y, r, ry = r, c) => { const d = []; for (let i = 0; i <= 13; i++) { const a = i / 12 * TAU - 1.4; d.push([x + Math.cos(a) * r * (1 + i * 0.006), y + S(a) * ry]); } P.stroke(d, 2.4, c || LEAD); };
const scratch = (P, x, y, w, h, n, c = LEAD, lw = 2) => { const d = []; for (let i = 0; i <= n; i++) d.push([x + w * i / n, y + (i % 2 ? h : 0) + (rnd(i + x) - 0.5) * 5, true]); P.stroke(d, lw, c, { flat: true }); };
const man = (P, x, y, s, o = {}) => P.at(x, y, s, o.a || 0, () => { const r = o.run || 0, w = S(r), c = o.c || LEAD; loop(P, 0, -33, 8, 8, c); pen(P, [-9, -36, -7, -46, 4, -45, 9, -36], 2.4, c); pen(P, [0, -24, 0, -9], 2.8, c); pen(P, [0, -9, 7 * w, 0, 11 * w - 2, 9], 2.6, c); pen(P, [0, -9, -7 * w, 0, -11 * w - 2, 9], 2.6, c); if (o.up) { pen(P, [0, -20, 10, -28, 14, -39], 2.4, c); pen(P, [0, -20, -8, -14, -11, -7], 2.4, c); } else { pen(P, [0, -20, -9 * w, -14, -13 * w + 3, -19], 2.4, c); pen(P, [0, -20, 9 * w, -14, 13 * w + 3, -19], 2.4, c); } });
// The feed, the way you draw it: a ball of scribble with eyes.
const fuzz = (P, x, y, r, f, o = {}) => { const d = []; for (let i = 0; i <= 46; i++) { const a = i * 2.53 + f * 0.7, q = r * (0.8 + rnd(i + f * 3) * 0.26); d.push([x + Math.cos(a) * q, y + S(a) * q * 0.94, i % 3 > 0]); } P.oval(x, y, r * 0.8, r * 0.76, '#fffaf0', { ink: 0 }); P.stroke(d, 1.8, LEAD, { flat: true }); for (const k of [-1, 1]) { P.oval(x + k * r * 0.36, y - r * 0.12, r * 0.25, r * 0.3, '#fffaf0', { ink: 2 }); P.dot(x + k * r * 0.36 + (o.lx || 0) * r * 0.1, y - r * 0.1 + (o.ly || 0) * r * 0.1, r * 0.1, 'ink'); } if (o.teeth) { const q = []; for (let i = 0; i <= 6; i++) q.push([x - r * 0.4 + r * 0.8 * i / 6, y + r * (i % 2 ? 0.52 : 0.32), true]); P.stroke(q, 2.2, 'ink', { flat: true }); } else pen(P, [x - r * 0.24, y + r * 0.3, x, y + r * 0.44, x + r * 0.24, y + r * 0.3], 2.2, 'ink'); };

// w, h, picture. (None of these know anything you don't.)
const DOODLES = {
  cat: [120, 62, (P, f) => { pen(P, [12, 52, 14, 30, 40, 22, 72, 24, 88, 40, 86, 53, 12, 53]); pen(P, [20, 31, 17, 16, 27, 22, 36, 21, 44, 13, 45, 28]); pen(P, [22, 33, 27, 36, 31, 33]); pen(P, [36, 32, 40, 35, 45, 31]); pen(P, [31, 40, 34, 42, 37, 39], 2); pen(P, [86, 50, 102, 48, 104, 36 + f * 3, 97, 32], 2.6); P.text('zz', 58, 15 - f * 2, 13, LEAD); P.text('z', 76, 9 - f, 10, LEAD); }],
  phone: [84, 96, (P, f) => { pen(P, [22, 8, 60, 6, 62, 84, 24, 86, 22, 8]); pen(P, [28, 16, 55, 15, 56, 72, 29, 73, 28, 16], 1.8); P.text('?', 42, 58, 40, f ? '#c23f1a' : '#b23a18', { weight: 800 }); for (const [a, b, c, d] of [[8, 24, 14, 30], [5, 44, 13, 45], [8, 64, 15, 60], [76, 24, 69, 29], [80, 44, 71, 45], [76, 64, 69, 60]]) pen(P, [a, b, c, d], 2); }],
  wave: [118, 92, (P, f) => { const d = []; for (let i = 0; i < 26; i++) d.push([28 + (i % 2 ? 24 : 0) + S(i) * 3, 18 + i * 2.4, true]); P.stroke(d, 2, LEAD, { flat: true }); loop(P, 40, 20, 14, 15); for (const k of [-5, 6]) P.oval(40 + k, 18, 3, 4, '#fffaf0', { ink: 1.6 }); pen(P, [54, 38, 72, 30, 76 + f * 5, 12], 5); pen(P, [84, 8, 90, 14], 2); pen(P, [88, 22, 95, 24], 2); P.text('hello??', 88, 60, 14, LEAD); }],
  us: [176, 86, (P, f) => { man(P, 46, 68, 1.2, { up: true, run: 0.6 }); P.at(116, 68, [-1.2, 1.2], 0, () => { loop(P, 0, -33, 8); scratch(P, -11, -44, 22, 7, 7); scratch(P, -13, -40, 5, 16, 4); pen(P, [0, -24, 0, -9], 2.8); pen(P, [0, -9, 5, 9], 2.6); pen(P, [0, -9, -6, 9], 2.6); pen(P, [0, -20, 10, -28, 14, -39], 2.4); pen(P, [0, -20, -8, -14, -11, -7], 2.4); }); for (let i = 0; i < 5; i++) { const a = -2.8 + i * 0.62; pen(P, [81 + Math.cos(a) * 9, 17 + S(a) * 9, 81 + Math.cos(a) * (16 + f * 3), 17 + S(a) * (16 + f * 3)], 2, '#c23f1a'); } P.text('me', 24, 82, 13, LEAD); P.text('Juno', 146, 82, 13, LEAD); }],
  gull: [120, 88, (P, f) => { pen(P, [18, 62, 30, 44, 56, 40, 66, 26, 78, 20, 88, 28, 84, 42, 74, 58, 48, 68, 18, 62]); pen(P, [87, 27, 103, 31, 86, 35]); P.dot(80, 28, 2, 'ink'); pen(P, [73, 22, 83, 25], 2.4); pen(P, [44, 67, 43, 80], 2.2); pen(P, [56, 65, 57, 80], 2.2); pen(P, [8, 8 + f, 112, 82], 4, '#c23f1a'); pen(P, [110, 8, 10, 80 + f], 4, '#c23f1a'); }],
  fuzz: [96, 88, (P, f) => fuzz(P, 48, 46, 36, f)], mad: [120, 104, (P, f) => fuzz(P, 60, 54, 46, f, { teeth: 1 })],
  eyes: [150, 60, (P, f) => { for (const [i, x, y, r] of [[0, 20, 20, 9], [1, 58, 36, 12], [2, 98, 18, 8], [3, 130, 40, 10]]) { P.oval(x, y, r * 1.5, r, '#fffaf0', { ink: 2.2 }); P.dot(x + (f ? 3 : -2), y, r * 0.5, 'ink'); pen(P, [x - r * 1.4, y - r * 0.9, x, y - r * 1.5, x + r * 1.4, y - r * 0.9], 1.8); } }],
  lemon: [70, 60, (P, f) => { P.shape([[8, 34, true], [16, 18], [36, 10], [54, 20], [63, 27, true], [56, 42], [36, 51], [17, 45]], P.C.t('gold', 0.25), { ink: 0 }); pen(P, [10, 32, 16, 18, 36, 10, 54, 20, 62, 28, 54, 42, 36, 50, 17, 44, 9, 34]); pen(P, [30, 26, 33, 30, 37, 26], 2); P.dot(26, 24, 1.8, 'ink'); P.dot(42, 23, 1.8, 'ink'); }],
};
const made = {};
export function doodle(name, cls = '') { const [w, h, fn] = DOODLES[name]; if (!made[name]) made[name] = twice(w, h, fn).toDataURL('image/png'); const e = document.createElement('i'); e.className = 'doodle ' + cls; e.setAttribute('aria-hidden', 'true'); Object.assign(e.style, { width: w + 'px', height: h + 'px', backgroundImage: `url(${made[name]})` }); return e; }

// Pencil marks that go over or round some words, as CSS pictures.
let ready = 0;
export function marks() {
  if (ready) return; ready = 1; const R = document.documentElement.style, set = (n, w, h, fn) => R.setProperty('--' + n, url(sheet(w, h, 2, P => { P.amp = 1.2; fn(P); })));
  set('strike', 200, 30, P => { P.stroke([4, 18, 70, 14, 140, 17, 196, 11], 2.6, LEAD, { flat: true }); P.stroke([196, 11, 150, 21, 60, 17, 8, 22], 2.2, LEAD, { flat: true }); });
  set('ring', 300, 120, P => { const d = []; for (let i = 0; i <= 30; i++) { const a = i / 25 * TAU - 2.4, k = 1 - i * 0.0016; d.push([150 + Math.cos(a) * 144 * k + S(i) * 1.5, 60 + S(a) * 53 * k]); } P.stroke(d, 3, '#d9532b', { flat: true }); });
  set('scrawl', 200, 16, P => { P.stroke([3, 6, 60, 4, 130, 7, 196, 4], 4, '#d9532b', { flat: true }); P.stroke([12, 12, 90, 9, 180, 12], 3, '#d9532b', { flat: true }); });
  set('cork', 58, 25, P => tape(P, 28, 11, 48, 0, { h: 16, a: 0.9 }));
  set('gone', 118, 118, P => { const C = P.C; ripped(P, 8, 10, 46, 50, C.t('stone', 0.45), { torn: 'rb', amp: 6, lift: 4, seed: 4 }); ripped(P, 74, 70, 36, 38, C.t('stone', 0.45), { torn: 'tl', amp: 6, lift: 4, seed: 9 }); tape(P, 18, 12, 40, -0.7); tape(P, 104, 106, 40, -0.7); P.text('?', 66, 74, 44, C.t('stone', -0.1), { weight: 800 }); });
}

// ── the corner of every page ─────────────────────────────
// Scroll, and the little man runs. Stop, and so does the thing behind him.
export class Flip {
  constructor(root, act) { const c = this.c = document.createElement('canvas'); c.className = 'flip'; c.setAttribute('aria-hidden', 'true'); this.k = Math.min(2.5, window.devicePixelRatio || 1); c.width = 104 * this.k; c.height = 86 * this.k; root.append(c); this.act = act; this.n = -1; this.look = 0; this.to(0); }
  to(y, still) {
    const n = Math.abs(Math.round(y / 13)); if (n === this.n && still === this.still) return; this.n = n; this.still = still; const g = this.c.getContext('2d'), k = this.k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(k, 0, 0, k, 0, 0); const P = new Ink(g, 0); P.boil = n % 3; P.amp = 1.2; const C = P.C;
    for (const i of [2, 1]) P.shape(poly(8 + i * 2, 8 + i * 2.4, 96 + i * 1.6, 6 + i * 2.4, 97 + i * 1.6, 76 + i * 2, 8 + i * 2, 78 + i * 2), C.t('cream', -0.06 * i), { ink: 1.8 }); const d = [[8, 8, true], [96, 6, true], [97, 58, true], [82, 76, true], [8, 78, true]]; P.shape(d, 'white', { ink: 2.4 }); P.shape([[97, 58, true], [82, 76, true], [80, 60, true]], C.t('cream', -0.12), { ink: 2 });
    P.clip(d, () => { P.stroke([4, 67, 100, 66], 2, LEAD, { flat: true }); for (let i = 0; i < 4; i++) { const x = 104 - ((n * 5 + i * 31) % 124); P.stroke([x, 72, x + 9, 72], 1.8, LEAD, { flat: true }); }
      const bob = Math.abs(S(n * 1.1)) * 4; man(P, 66 + S(n * 0.21) * 7, 57 - bob, 0.8, { run: still ? 0.5 : n * 1.1, a: still ? 0 : 0.14 }); const mad = this.act > 2, near = this.act < 1 ? 0 : S(n * 0.21 + 1) * 6; if (this.act < 1) { P.dot(24, 60 - Math.abs(S(n * 0.8)) * 26, 6, 'red'); loop(P, 24, 60 - Math.abs(S(n * 0.8)) * 26, 6); } else fuzz(P, 24 + near, 48 - (still ? 0 : Math.abs(S(n * 0.9)) * 6), 13 + this.act * 1.4, still ? 0 : n % 5, { teeth: mad && !still, lx: still ? 0 : 1, ly: still ? 0.6 : 0 }); });
  }
}

// ── snaps ────────────────────────────────────────────────
// What you found, the way you found it. Which bit of the picture to cut out: x, y, how wide.
// Gives back a function: keep calling it (a few milliseconds each) till it hands you the picture.
const CROP = { date: [10, 140, 380], nana: [40, 170, 300], bench: [20, 222, 330], found: [40, 340, 330], calls: [15, 172, 370], photo: [30, 260, 340], mirror: [50, 330, 300], street: [20, 290, 360], hidden: [20, 270, 360], freeze: [50, 280, 310], flour: [20, 340, 360], pancakes: [10, 230, 380], machine: [30, 214, 340], shake: [20, 260, 360], kitchens: [10, 280, 380], chat: [0, 336, 360], singer: [20, 340, 360], upstreet: [20, 290, 360], prints: [20, 210, 360], drawer: [40, 300, 330], door: [20, 300, 360], gulls: [40, 300, 330], nobody: [20, 350, 360], sticker: [20, 200, 360], pairs: [20, 340, 360], cans: [10, 310, 380], bed: [30, 330, 340] };
export function snap(post, art, look, id) {
  const w = 236, h = Math.round(w * 888 / 400), mk = () => document.createElement('canvas'), st = new Stage(mk(), mk(), mk()); st.size(w, h); st.set(art, 0); return ms => { if (st.jobs.length) { st.work(ms); return null; } st.paint(3, look); const [x, y, q] = CROP[id] || [20, 150, 360], c = mk(), k = w / 400; c.width = 2 * 118; c.height = 2 * 104; const g = c.getContext('2d'), H = q * 104 / 118;
  if (!(st.def.reveal || st.style && st.style.draw)) { g.drawImage(st.bg, x * k, y * k, q * k, H * k, 0, 0, c.width, c.height); g.drawImage(st.live, x * k, y * k, q * k, H * k, 0, 0, c.width, c.height); g.drawImage(st.fg, x * k, y * k, q * k, H * k, 0, 0, c.width, c.height); } else { g.drawImage(st.bg, x * k, y * k, q * k, H * k, 0, 0, c.width, c.height); g.drawImage(st.live, x * k, y * k, q * k, H * k, 0, 0, c.width, c.height); } return c; };
}
