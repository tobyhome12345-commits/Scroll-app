// A picture on its own, outside the feed: the title screen, the endings and
// the little snapshots on the recap page.
import { Stage } from '../art/stage.js';
import { sheet } from './skins.js';

export class Scene {
  // slow: don't draw it all at once, somebody will call draw() a few times first.
  constructor(root, art, wrong = 0, slow = false) { this.slow = slow; const p = this.el = document.createElement('div'); p.className = 'pic'; p.innerHTML = '<canvas class="bg"></canvas><canvas class="live"></canvas><canvas class="fg"></canvas>'; root.appendChild(p); const [a, b, c] = p.children; this.stage = new Stage(a, b, c); this.root = root; this.art = art; this.wrong = wrong; this.t = 1; this.wait = 0; this.v = {}; this.fit(); }
  fit() { const w = this.root.clientWidth, h = this.root.clientHeight, s = Math.min(2, window.devicePixelRatio || 1); this.stage.size(Math.round(w * s), Math.round(h * s)); this.stage.set(this.art, this.wrong); if (!this.slow) this.stage.finish(); this.wait = 0; }
  // A few milliseconds of drawing. True while there's more to do.
  draw(ms) { const s = this.stage; if (s.jobs.length) { s.work(ms); return true; } if (s.raw) { s.paint(1, this.v); return true; } return false; }
  frame(dt, fps = 15) { this.t += dt; this.wait -= dt; if (this.wait > 0) return; this.wait = Math.max(0, this.wait + 1 / fps); this.stage.paint(this.t, this.v); }
  end() { this.el.remove(); }
}
// One still picture, small. Returns a canvas.
export function snapshot(art, w, h, v = {}, wrong = 0) {
  const c = [0, 1, 2].map(() => document.createElement('canvas')), s = new Stage(...c), k = Math.min(2.5, window.devicePixelRatio || 1); s.size(Math.round(w * k), Math.round(h * k)); s.set(art, wrong); s.finish(); s.paint(1.3, v);
  const o = document.createElement('canvas'); o.width = s.w; o.height = s.h; const g = o.getContext('2d'); g.drawImage(c[0], 0, 0); g.drawImage(c[1], 0, 0); if (!(v.r > 0)) g.drawImage(c[2], 0, 0); return o;
}
