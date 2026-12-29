// A see-through sheet over a post that gets redrawn a few times a second.
// Drawn in the same 400-wide space as the posts.
import { Ink } from '../art/ink.js';
export class Sheet {
  constructor(parent, w, h, { fps = 20, cls = '', k = 1.6 } = {}) {
    const c = this.c = document.createElement('canvas'); c.className = 'sheet ' + cls; this.u = (parent.clientWidth || innerWidth) / 400; this.w = w; this.h = h; this.k = Math.min(k, (window.devicePixelRatio || 1)) * this.u;
    c.width = Math.round(w * this.k); c.height = Math.round(h * this.k); c.style.width = w * this.u + 'px'; c.style.height = h * this.u + 'px'; parent.appendChild(c); this.g = c.getContext('2d'); this.P = new Ink(this.g, 0); this.fps = fps; this.wait = 0; this.t = 0;
  }
  draw(dt, fn) { this.t += dt; this.wait -= dt; if (this.wait > 0) return; this.wait = Math.max(0, this.wait + 1 / this.fps); const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(this.k, 0, 0, this.k, 0, 0); this.P.boil = Math.floor(this.t * 5) % 3; fn(this.P, this.t); }
  move(x, y) { this.c.style.transform = `translate3d(${(x * this.u).toFixed(1)}px,${(y * this.u).toFixed(1)}px,0)`; }
  end() { this.c.remove(); this.c.width = 1; }
}
