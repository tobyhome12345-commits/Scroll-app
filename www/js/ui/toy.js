// A little paper machine you can play with: a canvas that redraws itself a few
// times a second while it's on screen, and can hang over the edges of its box.
import { Ink } from '../art/ink.js';
import { step } from '../art/paper.js';

export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export class Toy {
  // w, h: its box, in the same units as the difficulty slider (340 across the page).
  // over: [top, right, bottom, left], how far the drawing may spill past the box.
  constructor(w, h, { over = [0, 0, 0, 0], fps = 22, k = 2.5, cls = '', tag = 'div' } = {}) {
    this.w = w; this.h = h; this.over = over; this.gap = 1000 / fps - 2; this.k = k; this.t = 0; this.calm = false; const [t, r, b, l] = over, c = this.c = el('canvas'), box = this.box = el(tag, { className: 'toy ' + cls }, c);
    c.width = Math.round((w + l + r) * k); c.height = Math.round((h + t + b) * k); box.style.aspectRatio = w + ' / ' + h; Object.assign(c.style, { left: -l / w * 100 + '%', top: -t / h * 100 + '%', width: (w + l + r) / w * 100 + '%', height: (h + t + b) / h * 100 + '%' });
  }
  start() {
    if (this.going) return; this.going = true; let last = 0;
    const f = now => {
      if (this.seen && !this.box.isConnected) { this.going = this.seen = false; return; } if (this.box.isConnected) this.seen = true; requestAnimationFrame(f); if (now - last < this.gap) return; const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
      if (this.box.isConnected && (this.visible() || !this.drawn)) { this.t += dt; if (this.move(dt) !== false || !this.drawn) this.draw(); }
    }; requestAnimationFrame(f);
  }
  // Scrolled out of sight, or on a page that's closed? Then don't bother.
  visible() { const n = performance.now(); if (n - (this.lookAt || -999) > 300) { this.lookAt = n; const b = this.box.getBoundingClientRect(); this.sight = b.width > 0 && b.bottom > -40 && b.top < innerHeight + 40; } return this.sight && !document.hidden; }
  // Time moves in poses, like stop-motion. With reduced flashing it hardly moves at all.
  draw() {
    const g = this.c.getContext('2d'), [t, , , l] = this.over, k = this.k; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(k, 0, 0, k, l * k, t * k);
    const T = this.calm ? 0.6 + Math.round(this.t * 0.5) * 0.01 : this.t, P = new Ink(g, this.wrong || 0); P.still = this.calm; P.pose = Math.floor(T * 8); P.boil = this.calm ? 0 : Math.floor(T * 5) % 3; this.drawn = true; this.paint(P, T, step(T));
  }
  move() {}
  paint() {}
  // Glass → our own units.
  at(e) { const r = this.box.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * this.w, (e.clientY - r.top) / r.height * this.h]; }
  // One finger at a time. on.down gives back false to leave it for the page to scroll.
  drag(on) {
    const c = this.c; let id = null; c.style.touchAction = on.touch || 'none'; c.addEventListener('pointerdown', e => { if (id !== null || on.down(this.at(e), e) === false) return; e.preventDefault(); id = e.pointerId; try { c.setPointerCapture(id); } catch {} });
    c.addEventListener('pointermove', e => { if (id === e.pointerId && on.move) on.move(this.at(e), e); }); const up = e => { if (id !== e.pointerId) return; id = null; if (on.up) on.up(e); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }
}
