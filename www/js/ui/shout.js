// The big words. When it's the feed shouting, it's cut the letters out of
// something. When it's you, it's a scrap of notepaper and you're in a hurry.
import { Ink, lerp, clamp01, rnd } from '../art/ink.js';
import { ripped, tape, jag, under } from '../art/paper.js';
import { tiles } from '../art/folds.js';

// Two or three rows, as even as they'll go.
const rows = (s, max) => { const w = s.split(' ').filter(Boolean); let best = [s], cost = 1e9; for (let n = 1; n <= Math.min(3, w.length); n++) { const cut = (i, left, acc) => { if (left === 1) { const L = [...acc, w.slice(i).join(' ')], m = Math.max(...L.map(l => l.length)), c = (m > max ? (m - max) * 40 : 0) + L.length * 6 + (m - Math.min(...L.map(l => l.length))); if (c < cost) { cost = c; best = L; } return; } for (let j = i + 1; j <= w.length - left + 1; j++) cut(j, left - 1, [...acc, w.slice(i, j).join(' ')]); }; cut(0, n, []); } return best; };

export class Shout {
  constructor(el) { this.el = el; this.words = document.createElement('i'); this.words.className = 'sr'; this.c = document.createElement('canvas'); el.replaceChildren(this.words, this.c); this.k = 1; }
  // kind: '' (the feed) | 'fur' | 'you'.   line: keep it on one row, somebody's counting on their fingers underneath   low 0..1: how small and sorry it's feeling
  set(s, o = {}) {
    const key = [s, o.kind, o.aside, o.low].join('|'); if (key === this.key && this.el.style.opacity === '1') return; this.key = key; this.words.textContent = s; this.o = o; this.s = s; this.k = o.calm ? 1 : 0; this.t = 0; this.pose = -1; if (!s) { this.c.width = this.c.height = 1; this.c.style.height = '0'; return; }
    const u = (this.el.parentNode.clientWidth || innerWidth) / 400, D = Math.min(2.2, window.devicePixelRatio || 1); this.w = o.aside ? 252 : 372; this.L = o.line ? [s.toUpperCase()] : rows(o.kind === 'you' ? s : s.toUpperCase(), o.aside ? 9 : 12); const m = Math.max(...this.L.map(l => l.length)); this.size = Math.min(o.kind === 'you' ? 84 : 58, this.w / (m * 0.66)); this.h = o.kind === 'you' ? this.L.length * this.size + 66 : this.L.length * this.size * 1.18 + 26;
    this.c.width = Math.round(this.w * u * D); this.c.height = Math.round(this.h * u * D); this.c.style.width = this.w * u + 'px'; this.c.style.height = this.h * u + 'px'; this.g = this.c.getContext('2d'); this.z = u * D; this.draw();
  }
  frame(dt) { if (this.k >= 1 || !this.s) return; this.t += dt; this.k = clamp01(this.t / (0.12 + Math.min(0.42, this.s.length * 0.035))); const p = Math.floor(this.t * 24); if (p !== this.pose || this.k >= 1) { this.pose = p; this.draw(); } }
  draw() {
    const g = this.g, P = new Ink(g, 0), C = P.C, o = this.o, w = this.w, h = this.h, mid = w / 2; g.setTransform(this.z, 0, 0, this.z, 0, 0); g.clearRect(0, 0, w, h); P.boil = 0; P.still = !!o.calm; P.top = -400;
    if (o.kind === 'you') { P.at(mid, h / 2, 1, -0.03, () => { ripped(P, -150, -h / 2 + 14, 300, h - 30, 'white', { torn: 'rb', seed: 4, amp: 5, step: 11, lift: 9, ink: 3.6 }); for (let y = -h / 2 + 36; y < h / 2 - 24; y += 22) P.stroke([-146, y, 138, y], 1.4, C.t('teal', 0.55), { flat: true }); P.stroke([-118, -h / 2 + 18, -118, h / 2 - 22], 1.6, C.t('red', 0.45), { flat: true }); P.letters(this.L.join('\n'), 12, -(this.L.length - 1) * this.size * 0.45 + this.size * 0.32, this.size, 'ink', { by: 'me', write: this.k, weight: 900 }); if (this.k >= 1) P.stroke([-84, this.size * 0.52, 20, this.size * 0.46, 118, this.size * 0.54], 6, 'red', { flat: true }); }); tape(P, mid, 14, 74, 0.04); return; }
    const low = o.low || 0, cols = o.kind === 'fur' ? ['cream', 'gold', 'cream', 'gold', 'red'] : low > 0.75 ? ['cream', C.t('cream', -0.1)] : low > 0.45 ? ['cream', C.t('gold', 0.4), 'cream'] : o.mean ? ['red', 'ink', 'cream', 'red', 'gold'] : ['gold', 'red', 'cream', 'gold', 'teal']; tiles(P, this.L.join('\n'), mid, this.size * 0.59 + 12, this.size, this.k, { cols, room: w - 14 });
  }
}
