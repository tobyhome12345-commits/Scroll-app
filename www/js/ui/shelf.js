// Chapters: a cupboard with five paper things in it, folded up small. Hold one
// and it starts to open. The ones you haven't got to are still wrapped.
// And the letters for "How hard?", which are cut out of whatever was lying about.
import { lerp, clamp01, rnd, poly, mix } from '../art/ink.js';
import { card, shift, peer, spring } from '../art/paper.js';
import { mo, juno } from '../art/cast.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Toy } from './toy.js';
const S = Math.sin, PATCH = ['gold', 'teal', 'red', 'pink', 'sage', 'navy'];

// Each one's drawn standing on (0, 0), about 90 wide and 70 tall. k: 0 shut … 1 open.
const things = [
  // a quilt, folded up like a map
  (P, k, t) => { const C = P.C, n = 5, w = lerp(13, 19, k); for (let i = 0; i < n; i++) { const x = (i - n / 2) * w, up = i % 2, a = lerp(7, 3, k), y0 = up ? -a : 0, y1 = up ? 0 : -a, d = poly(x, y0 - 56, x + w, y1 - 56, x + w, y1, x, y0); P.shape(d, C.t(PATCH[i], up ? -0.12 : 0.06), { ink: 2.8 }); P.clip(d, () => { for (let r = 0; r < 3; r++) if ((r + i) % 2) P.flat(poly(x, y0 - 56 + r * 19, x + w, y1 - 56 + r * 19, x + w, y1 - 38 + r * 19, x, y0 - 38 + r * 19), PATCH[(i + r * 2 + 1) % 6], 0.9); P.flat(poly(x, y0 - 56, x + w, y1 - 56, x + w, y1, x, y0), up ? 'ink' : 'cream', 0.12); }); P.pen(P.line(d, true), 2.6); } P.at((n / 2 - 0.4) * w, -30 - k * 6, 1, 0.3 + S(t * 2) * 0.12 * (0.3 + k), () => { P.stroke([0, -16, 0, 0], 1.8); P.shape('-8,0 8,0 9,18! 0,13! -9,18!', 'cream', { ink: 2.2 }); P.letters('N', 0, 11, 11, 'red', { weight: 900 }); }); },
  // a book that won't stay shut
  (P, k, t) => { const C = P.C, a = lerp(0.1, 0.9, k); P.shape(poly(-42, -9, 42, -9, 42, 0, -42, 0), 'red', { ink: 3 }); P.shape(poly(-39, -20, 40, -20, 40, -8, -39, -8), 'white', { ink: 2.4 }); for (const y of [-16, -12]) P.stroke([-36, y, 38, y - 0.5], 1.2, C.t('stone', -0.1)); if (k > 0.05) { P.at(4, -20, [1, clamp01(k * 1.3)], 0, () => { P.shape('-22,0! -22,-20! -10,-32! 2,-20! 2,0!', 'gold', { ink: 2.6, shade: 3 }); P.shape(poly(-14, 0, -14, -12, -6, -12, -6, 0), 'navy', { ink: 2 }); P.shape('4,0! 6,-14 12,-24! 18,-14 20,0!', 'teal', { ink: 2.4 }); P.oval(14, -34, 5, 5, 'red', { ink: 2 }); }); } P.at(-40, -20, 1, -a, () => { P.shape(poly(0, -9, 83, -9, 83, 0, 0, 0), 'red', { ink: 3, shade: 3 }); P.shape(poly(24, -9, 58, -9, 58, 0, 24, 0), 'gold', { ink: 2 }); }); if (k < 0.3) P.limb([32, -14, 45, -10 + S(t * 3) * 1.4, 49, 2], [4, 3], 'teal', { ink: 1.8 }); },
  // a theatre the size of a shoebox
  (P, k, t) => { const C = P.C, o = lerp(5, 21, k); P.shape('-44,0! -44,-52! -30,-60 -20,-58 0,-70 20,-58 30,-60 44,-52! 44,0!', C.t('red', -0.18), { ink: 3, shade: 4 }); const B = poly(-34, -4, -34, -48, 34, -48, 34, -4); P.shape(B, C.t('gold', 0.3), { ink: 2.6 }); P.clip(B, () => { P.oval(0, -26, 25, 23, 'cream', { ink: 0 }); P.at(S(t * 1.7) * 3, -2, 1, S(t * 1.2) * 0.05, () => { P.shape('-9,2! -8,-18 -10,-28 0,-38 10,-28 8,-18 9,2!', '#17111c', { ink: 0 }); for (const x of [-4, 4]) P.dot(x, -26, 1.9, 'cream', 2.8); }); for (const s of [-1, 1]) { P.shape([[s * 36, -50, true], [s * (22 - o + 14), -50, true], [s * (22 - o + 12), -26], [s * (25 - o + 18), -2, true], [s * 36, -2, true]], 'red', { ink: 2.6 }); P.stroke([s * (34 - o * 0.4), -46, s * (33 - o * 0.4), -6], 1.6, C.t('red', -0.35)); } }); P.pen(P.line(B, true), 2.6); P.oval(0, -60, 5, 5, 'gold', { ink: 2 }); },
  // somebody to dress up, in her packet
  (P, k, t) => { const C = P.C; P.at(0, -27 - k * 13, 0.36, S(t * 1.6) * 0.05, () => juno(P, 0, 20, 1, { t: P.still ? 1 : t, noArms: true })); for (const s of [-1, 1]) P.at(s * 22, -29 - k * 12, 1, s * (0.4 - k * 1.3), () => { P.limb([0, 0, s * 11, 3], [5.5, 4.5], 'gold', { ink: 2 }); P.oval(s * 14, 3.5, 3.6, 3.4, 'skinJ', { ink: 1.6 }); }); P.shape(poly(-38, -30, -24, -26, -8, -30, 10, -26, 26, -30, 38, -27, 38, 0, -38, 0), 'pink', { ink: 3, shade: 3 }); P.at(0, -13, 1, -0.03, () => { P.shape(poly(-28, -9, 28, -9, 28, 8, -28, 8), 'cream', { ink: 2 }); P.letters('DRESS ME!', 0, 5, 13, 'ink'); }); },
  // a tunnel with a very small end
  (P, k, t) => { const C = P.C; for (let i = 4; i >= 0; i--) { const u = i / 4, s = 1 - u * 0.5, x = u * lerp(17, 34, k), y = -u * lerp(3, 11, k), W = 33 * s, H = 60 * s; P.at(x - 12, y, 1, 0, () => { const c = mix(C.t('gold', 0.1), C.t('navy', -0.4), u); P.shape(poly(-W, -H, W, -H, W, 0, -W, 0), c, { ink: 2.8 }); if (i === 0) { P.oval(0, -H * 0.5, W * 0.7, H * 0.36, '#17111c', { ink: 2.6 }); P.clip(poly(-W * 0.66, -H * 0.8, W * 0.66, -H * 0.8, W * 0.66, -H * 0.2, -W * 0.66, -H * 0.2), () => { for (let j = 1; j < 4; j++) P.oval(j * lerp(1.5, 3.4, k), -H * 0.5 - j * k * 1.4, W * (0.62 - j * 0.12), H * (0.31 - j * 0.06), mix(C.t('teal', -0.1), '#17111c', j / 4), { ink: 1.6 }); peer(P, 3 + k * 9, -H * 0.52 - k * 4, 2.7, { open: P.still || S(t * 0.9) < 0.94 ? 1 : 0, look: [S(t * 0.7), 0] }); }); } }); } },
];
// Still wrapped. Brown paper, string, and a label.
const parcel = (P, k, t) => { const C = P.C, j = P.still ? 0 : S(t * 34) * k * 0.07; P.at(0, 0, [1, 1 + k * 0.05], j, () => { P.shape('-40,0! -41,-44! -34,-49 -2,-46 36,-50! 41,-43 40,0!', C.t('wood', 0.22), { ink: 3, shade: 5 }); P.stroke([-38, -44, -24, -34, -34, -20], 1.6, C.t('wood', -0.2)); P.stroke([38, -45, 26, -36, 33, -26], 1.6, C.t('wood', -0.2)); P.stroke([-7, -48, -6, -20, -8, 0], 3, 'red'); P.stroke([-40, -23, 0, -21, 40, -24], 3, 'red'); P.shape('-7,-22 -22,-34 -25,-24!', 'red', { ink: 1.8 }); P.shape('-6,-22 8,-35 12,-25!', 'red', { ink: 1.8 }); P.at(18, -20, 1, 0.25 + j * 2, () => { P.shape(poly(-3, 0, 6, -7, 24, -7, 24, 8, 6, 8), 'cream', { ink: 2 }); P.letters('?', 14, 6, 16, 'red', { weight: 900 }); }); }); };

const lemon = (P, x, y, on, a) => P.at(x, y, 1, a, () => { const d = '-13,0 -8,-7 0,-9 8,-7 13,0 8,7 0,9 -8,7'; if (!on) { P.g.save(); P.g.setLineDash([4, 3.4]); P.pen(P.line(d, true), 1.6, P.C.t('ink', 0.35), { flat: true }); P.g.restore(); return; } P.shape(d, 'white', { ink: 1.8 }); P.at(0, 0, 0.8, 0, () => { P.shape(d, 'gold', { ink: 0, shade: 2 }); }); for (const e of [-3, 3]) P.dot(e, -1.4, 1.2, 'ink'); P.stroke([-2.6, 2, 0, 3.6, 2.6, 2], 1.3); });

export class Shelf extends Toy {
  // c: {name, got, of, locked}   open(): it's been picked.
  constructor(i, c, open, neat) {
    super(340, 97, { over: [6, 8, 6, 8], cls: 'shelf', tag: 'button', fps: 16, k: 2.4 }); this.i = i; this.d = c; this.neat = neat; this.far = 0; this.want = 0; this.hid = !neat && !c.locked && i === 1; this.up = 0; this.box.type = 'button'; this.box.setAttribute('aria-label', c.locked ? 'Not unlocked yet' : `${c.name}. ${c.of ? `${c.got} of ${c.of} secret clues` : 'The beginning'}`);
    const b = this.box; b.addEventListener('pointerdown', () => { this.want = 1; sound.unlock(); if (c.locked) { this.want = 0; this.far = 1; sound.shuffle(false); haptics.send([18, 40, 18], [.5, 0, .4]); } else { sound.page(i); haptics.tick(0.35); } }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => { this.want = 0; }); b.onclick = () => { if (!c.locked) open(); };
  }
  move(dt) { this.far += (this.want - this.far) * Math.min(1, dt * (this.d.locked ? 5 : 12)); const w = this.t % 13; this.up += ((this.hid && !this.want && w > 5 && w < 9.5 ? 1 : 0) - this.up) * Math.min(1, dt * 7); }
  paint(P, t, q) {
    const C = P.C, c = this.d, k = this.far, wood = C.t('wood', this.neat ? 0.1 : -0.04), T = this.neat ? 0.4 : q;
    // the back of the cupboard, and the shelf
    P.shape(poly(-6, -4, 346, -4, 346, 85, -6, 85), C.t('navy', -0.42), { ink: 0 }); if (!this.neat) for (const [x, y, w] of [[8, 18, 66], [190, 8, 120], [230, 74, 90]]) P.stroke([x, y, x + w * 0.5, y + 1.5, x + w, y], 1.6, C.t('navy', -0.2), { flat: true }); P.flat([[2, 85, true], [16, 66], [112, 66], [126, 85, true]], '#0f0b14', 0.5);
    // (Somebody's hiding behind the book.)
    if (this.up > 0.03) P.at(60 + 34, 84 + (1 - this.up) * 40, 0.24, 0.2, () => mo(P, 0, 0, 1, { t, look: [6, -3], eyes: 1, noArms: true }));
    P.at(62, 84, 1.06, P.still ? 0 : S(q * 1.1 + this.i) * 0.012, () => c.locked ? parcel(P, k, t) : things[this.i](P, k, T));
    P.shape([[-7, 84, true], [170, 83], [347, 84, true], [347, 96, true], [170, 97], [-7, 96, true]], wood, { ink: 3, shade: 4 }); P.stroke([10, 90, 70, 89, 150, 91], 1.4, C.t('wood', -0.25)); P.stroke([220, 91, 300, 89], 1.4, C.t('wood', -0.25));
    // its label
    const y = -k * 3; P.at(226, 40 + y, 1, (this.i % 2 ? 1 : -1) * (this.neat ? 0 : 0.014), () => { const L = [[-100, -33, true], [96, -34, true], [104, -22, true], [104, 25, true], [95, 34, true], [-101, 33, true]]; card(P, L, c.locked ? C.t('stone', -0.1) : ['cream', C.t('gold', 0.25), C.t('sage', 0.3), C.t('pink', 0.4), C.t('red', 0.55)][this.i], { t: 3, lift: 4, ink: 3 }); if (c.locked) { P.letters('???', -2, 11, 32, C.t('ink', 0.25), { weight: 900 }); return; }
      const w = c.name.split(' '); let a = '', b = c.name; if (c.name.length > 13) { let n = 1; while (n < w.length - 1 && w.slice(0, n + 1).join(' ').length <= c.name.length * 0.56) n++; a = w.slice(0, n).join(' '); b = w.slice(n).join(' '); } const put = (s, Y) => P.letters(s, -88, Y, 23, 'ink', { align: 'left', weight: 900 }); if (a) { put(a, -11); put(b, 10); } else put(b, 4); P.text(c.of ? `${c.got} of ${c.of} secret clues` : 'the beginning', -88, 27, 13.5, C.t('ink', 0.12), { align: 'left', weight: 500 });
      if (c.of) { for (let n = 0; n < c.of; n++) lemon(P, 84 - n * 27, 20, n < c.got, (n ? -0.2 : 0.16)); } });
  }
}

// ── "How hard?" ──────────────────────────────────────────
// Cut out one letter at a time. The harder it's set, the worse whoever's
// cutting them out is feeling. how(): 0..3, straight off the slider.
export class CutLetters extends Toy {
  constructor(text, how, neat) { const L = text.length > 13 ? 2 : 1; super(340, L > 1 ? 96 : 74, { over: [8, 6, 8, 6], cls: 'cutword', fps: 14 }); this.text = text; this.how = how; this.rows = L; this.neat = neat; this.far = how(); this.box.setAttribute('role', 'heading'); this.box.setAttribute('aria-label', text); }
  move(dt) { const was = this.far; this.far += (this.how() - this.far) * Math.min(1, dt * 7); return Math.abs(was - this.far) > 0.002 || this.far > 0.9 && !this.neat; }
  paint(P, t) {
    const C = P.C, k = this.far, bad = clamp01(k / 3), w = this.text.toUpperCase().split(' '); let rows = [w.join(' ')]; if (this.rows > 1) { let n = 1; while (n < w.length - 1 && w.slice(0, n + 1).join(' ').length <= this.text.length * 0.56) n++; rows = [w.slice(0, n).join(' '), w.slice(n).join(' ')]; } const g = P.g; let id = 0;
    const sz = this.rows > 1 ? 34 : 50; rows.forEach((r, ri) => { g.save(); g.font = `900 ${sz}px "Londrina Solid"`; const ws = [...r].map(c => c === ' ' ? sz * 0.26 : g.measureText(c).width + sz * 0.24), T = ws.reduce((a, b) => a + b, 0), z = Math.min(1, 336 / T); g.restore(); let x = 170 - T * z / 2; [...r].forEach((c, i) => { const cw = ws[i] * z, n = id++; if (c !== ' ') { const s = rnd(n * 3.7 + 2), jig = this.neat || P.still ? 0 : Math.max(0, k - 1.8) * (rnd((P.pose || 0) * 1.3 + n * 7) - 0.5), a = this.neat ? 0 : (s - 0.5) * (0.12 + bad * 0.42) + jig * 0.09, y = (this.rows > 1 ? 25 + ri * 46 : 37) + (this.neat ? 0 : (rnd(n * 5.1) - 0.5) * (4 + bad * 9) + jig * 2), nice = [C.t('gold', 0.05), 'teal', 'pink', C.t('sage', 0.1), 'red', 'cream'][(n * 5 + this.text.length) % 6], mean = ['red', '#17111c', 'cream', '#17111c'][n % 4], dark = k > 1.5 + s, bg = dark ? mean : nice, fg = bg === 'teal' || bg === 'red' || bg === '#17111c' ? 'cream' : 'ink', h = sz * 0.62;
      P.at(x + cw / 2, y, z, a, () => { const W = ws[i] / 2 - 0.5, H = h, j = m => (rnd(n * 11 + m) - 0.5) * 5, d = k > 1.2 + s * 0.8 && !this.neat ? [[-W + j(1), -H + j(2), true], [-W * 0.3, -H + 4 + j(3), true], [W * 0.3, -H - 3 + j(4), true], [W + j(5), -H + j(6), true], [W - 2, -H * 0.1, true], [W + j(7), H + j(8), true], [W * 0.2, H - 4 + j(9), true], [-W * 0.4, H + 2, true], [-W + j(10), H + j(11), true]] : [[-W + j(1) * 0.5, -H + j(2) * 0.6, true], [W + j(5) * 0.5, -H + j(6) * 0.6, true], [W + j(7) * 0.5, H + j(8) * 0.6, true], [-W + j(10) * 0.5, H + j(11) * 0.6, true]]; card(P, d, bg, { t: 2.4, lift: 3, ink: 2.6, line: dark && bg === '#17111c' ? C.t('stone', -0.2) : undefined }); P.letters(c, 0, sz * 0.35, sz, fg, { weight: 900 }); }); } x += cw; }); });
  }
}
