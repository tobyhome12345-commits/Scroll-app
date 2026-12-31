// What the block of flats is standing in: a paper street, and (once everybody's
// out) a garden path that goes all the way down the page from the front door.
import { rnd, poly, TAU } from '../art/ink.js';
import { shift } from '../art/paper.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Toy } from './toy.js';
const S = Math.sin, cos = Math.cos;

// The rest of the town, behind the house. Two rows, cut out of darker card.
export function town(P, w, h, dawn, dusk) {
  const C = P.C, base = h - 14; for (const [r, top, c] of dawn ? [[0, 6, C.t('teal', 0.22)], [1, 58, C.t('teal', 0.08)]] : dusk ? [[0, -16, C.t('teal', -0.34)], [1, 40, C.t('teal', -0.5)]] : [[0, -16, C.t('navy', 0.1)], [1, 40, C.t('navy', -0.12)]]) {
    const d = [[-26, base, true]], win = []; let x = -26, i = 0; while (x < w + 26) { const bw = 30 + rnd(i * 3 + r * 7) * 26, y = top + rnd(i * 5 + r * 3 + 1) * 46, kind = Math.floor(rnd(i + r * 11) * 3); if (kind === 0) d.push([x, y + 16, true], [x + bw / 2, y - 6, true], [x + bw, y + 16, true]); else if (kind === 1) d.push([x, y, true], [x + bw * 0.6, y, true], [x + bw * 0.6, y - 12, true], [x + bw * 0.8, y - 12, true], [x + bw * 0.8, y, true], [x + bw, y, true]); else d.push([x, y + 3, true], [x + bw, y - 3, true]); for (let j = 0; j < 7; j++) if (rnd(i * 9 + j + r) > 0.52) win.push([x + bw * (0.24 + 0.4 * (j % 2)), y + 28 + Math.floor(j / 2) * 34]); x += bw; i++; } d.push([w + 26, base, true]);
    P.flat(shift(d, 3, -5), '#17111c', 0.18); P.shape(d, c, { ink: 2.8 }); for (const [a, b] of win) if (b < base - 20) P.shape(poly(a, b, a + 7, b - 1, a + 7, b + 10, a, b + 11), dawn ? C.t('teal', -0.1) : 'gold', { ink: 1.6 });
  }
  // the pavement
  P.shape([[-26, base - 8, true], [w + 26, base - 11, true], [w + 26, h + 30, true], [-26, h + 30, true]], dawn ? C.t('cream', -0.12) : C.t('stone', -0.42), { ink: 3.2 }); for (let i = 0; i < 9; i++) P.stroke([i * 52 - 10, base - 8, i * 56 - 24, h + 30], 1.8, dawn ? C.t('cream', -0.4) : C.t('stone', -0.62));
}
// The road, with the buttons on it.
export function road(P, w, h) {
  const C = P.C; P.flat(poly(-4, 5, w + 4, 2, w + 4, h + 4, -4, h + 4), '#17111c', 0.35); P.shape([[-6, 10, true], [w * 0.5, 8], [w + 6, 11, true], [w + 6, h + 8, true], [-6, h + 8, true]], C.t('navy', -0.5), { ink: 3 }); P.shape([[-6, 8, true], [w + 6, 5, true], [w + 6, 15, true], [-6, 17, true]], C.t('stone', -0.2), { ink: 2.6 }); for (let i = 0; i < 8; i++) P.stroke([i * 58 + 20, 8, i * 58 + 19, 16], 2, C.t('stone', -0.6)); for (let i = 0; i < 7; i++) P.shape(poly(i * 74 - 20, h - 12, i * 74 + 20, h - 13, i * 74 + 17, h - 6, i * 74 - 24, h - 5), C.t('cream', -0.25), { ink: 0 });
}
// Down the garden path. x: where the front door is.
export function path(P, w, h) {
  const C = P.C, grass = C.t('teal', -0.16); P.fill(grass); P.brush(null, C.t('teal', -0.28), { n: 60, a: -0.05, len: 70, w: 5, alpha: 0.5, seed: 5, box: [0, 20, w, h] }); P.shape([[-6, -6, true], [w + 6, -6, true], [w + 6, 7, true], [-6, 9, true]], C.t('cream', -0.24), { ink: 3 });
  const at = y => w / 2 + S(y / 74) * Math.min(1, y / 60) * w * 0.3, stones = Math.floor(h / 25); for (let i = 0; i < stones; i++) { const y = 24 + i * 25, x = at(y) + (rnd(i * 7) - 0.5) * 10, r = 15 + rnd(i * 3) * 5, d = Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU + rnd(i); return [x + cos(a) * r * (0.9 + rnd(i * 9 + j) * 0.25) * 1.3, y + S(a) * r * 0.66]; }); P.flat(shift(d, 2, 4), '#17111c', 0.3); P.shape(d, C.t('cream', -0.1 - rnd(i * 5) * 0.14), { ink: 2.6 }); }
  const tuft = (x, y, s) => { for (const a of [-0.5, -0.16, 0.2, 0.52]) P.limb([x + a * 8, y, x + a * 15 * s, y - 11 * s], [3.6, 1.2], C.t('teal', 0.12), { ink: 1.8 }); }, bloom = (x, y, c, s) => { P.stroke([x, y + 15 * s, x + 1, y], 2.6, C.t('teal', 0.15), { flat: true }); for (let j = 0; j < 5; j++) P.oval(x + cos(j * 1.257) * 5.4 * s, y + S(j * 1.257) * 5.4 * s, 4.2 * s, 4.2 * s, c, { ink: 1.6 }); P.dot(x, y, 2.8 * s, c === 'gold' ? 'red' : 'gold'); };
  for (let i = 0; i < h / 21; i++) { const y = 30 + i * 21, x = rnd(i * 13) * w; if (Math.abs(x - at(y)) < 40) continue; i % 3 ? tuft(x, y, 0.8 + rnd(i) * 0.5) : bloom(x, y, ['cream', C.t('pink', 0.05), 'gold', 'red'][Math.floor(rnd(i * 17) * 4)], 0.9 + rnd(i * 2) * 0.4); }
}

// A scrap for every note in the notebook. The ones you haven't got are only
// pencilled in. Run a finger along them and they flap.
export class Slips extends Toy {
  constructor(got) {
    super(320, 66, { over: [8, 6, 6, 6], cls: 'slips', fps: 20 }); this.got = got; this.f = got.map(() => 0); this.u = 0; this.per = Math.ceil(got.length / 2); this.c.setAttribute('role', 'img'); this.c.setAttribute('aria-label', `${got.filter(Boolean).length} of ${got.length} notes`); let last = -1;
    const hit = e => { const [x, y] = this.at(e), i = got.findIndex((_, n) => { const [X, Y] = this.spot(n); return Math.abs(x - X) < 11 && Math.abs(y - Y) < 17; }); if (i >= 0 && i !== last) { this.f[i] = 1; sound.unlock(); sound.page(i); haptics.tick(got[i] ? 0.25 : 0.12); } last = i; };
    this.box.addEventListener('pointerdown', e => { last = -1; hit(e); }); this.box.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') hit(e); });
  }
  spot(i) { return [(i % this.per + 0.5) * (320 / this.per), 17 + Math.floor(i / this.per) * 33]; }
  move(dt) { let go = !this.drawn; if (this.u < 1) { this.u = Math.min(1, this.u + dt * 0.9); go = true; } this.f = this.f.map(v => { if (v > 0) go = true; return Math.max(0, v - dt * 2.4); }); return go; }
  paint(P, t) {
    const C = P.C, n = this.got.length, shown = P.still ? n : this.u * (n + 3); this.got.forEach((on, i) => {
      const [x, y] = this.spot(i), k = Math.max(0, Math.min(1, (shown - i) / 3)), f = P.still ? 0 : this.f[i], d = poly(-7.5, -12, 7.5, -12.6, 8, 12, -7, 12.6); P.at(x, y, 1, (rnd(i * 7) - 0.5) * 0.26, () => {
        if (!on || k < 1) { const g = P.g; g.save(); g.globalAlpha *= 0.5; g.setLineDash([3.6, 3]); g.lineWidth = 1.5; g.strokeStyle = '#4a4350'; g.beginPath(); g.moveTo(-7.5, -12); g.lineTo(7.5, -12.6); g.lineTo(8, 12); g.lineTo(-7, 12.6); g.closePath(); g.stroke(); g.restore(); if (!on) { if (f) P.letters('?', 0, 8, 22, '#4a4350', { neat: true, alpha: f }); return; } }
        if (k <= 0) return; P.at(0, -12, [1, Math.max(0.12, k * (1 - 0.75 * Math.abs(S(f * 7)) * f))], (1 - k) * 0.4, () => P.at(0, 12, 1, 0, () => { const c = ['cream', C.t('gold', 0.25), C.t('pink', 0.15), C.t('sage', 0.3)][i * 7 % 4]; P.flat(shift(d, 1.5, 3), '#17111c', 0.32); P.shape(d, c, { ink: 2.2 }); for (const [a, b] of [[-4, 4], [0.5, 3 - (i % 3) * 2], [5, 4]]) P.stroke([-4.5, a, b, a - 0.4], 1.5, '#5b5058', { flat: true }); P.oval(0, -10, 2.6, 2.6, 'red', { ink: 1.4 }); })); });
    });
  }
}
