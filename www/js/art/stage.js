// Puts a post on screen. Each post is three sheets, like cut paper:
//   bg   (still, drawn once)   live (moves, redrawn on twos)   fg (still, drawn once)
// Suspicious posts also have a reveal: their own animation, drawn on the live
// sheet using pictures of the other two.
import { Ink, W, H, bite } from './ink.js';
import { scenes } from './scenes/index.js';
import { styles } from './styles.js';
import { quirks } from './quirks.js';
import { sketch } from './ink.js';
import { rain } from './props.js';

export const OVER = 1.1; // the front sheet is a little taller, so it can slide
// Short phones lose a bit off the top and bottom. If this picture has something
// that must be seen (art.top … art.low), slide it clear of the words.
const fit = (g, w, h, art = {}) => {
  const k = Math.max(w / W, h / H), dx = (w - W * k) / 2, spare = h - H * k; let dy = spare * (h / k < H ? 0.42 : 0);
  if (spare < -1 && art.low !== undefined) { dy = Math.min(dy, h - w * 0.43 - art.low * k); dy = Math.max(dy, w * 0.17 - art.top * k); dy = Math.max(spare, Math.min(0, dy)); }
  g.setTransform(k, 0, 0, k, dx, dy); return { k, dx, dy }; };
const LATE = { rain: ['#34505c', 0.3], dusk: ['#b4552e', 0.24], night: ['#1b2540', 0.46] };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export class Stage {
  constructor(bg, live, fg) { this.bg = bg; this.live = live; this.fg = fg; this.under = null; this.jobs = []; this.ready = false; this.wrong = 0; }
  size(w, h) { for (const [c, k] of [[this.bg, 1], [this.live, 1], [this.fg, OVER]]) { const H2 = Math.round(h * k); if (c.width !== w || c.height !== H2) { c.width = w; c.height = H2; this.done = 0; } } this.under = null; this.w = w; this.h = h; }
  // art: {scene, …options}. Drawing happens bit by bit, see work().
  set(art, wrong = 0) {
    this.art = art || {}; this.wrong = wrong; this.def = scenes[this.art.scene]; if (!this.def) throw new Error('no scene ' + this.art.scene); this.ready = false; this.under = null; this.memo = {}; this.done = 0; this.raw = true;
    this.style = !this.def.reveal && styles[this.art.style]; this.jobs = ['bg', 'fg']; if (this.def.under || this.style && this.style.under) this.jobs.push('under');
  }
  ink(c, h) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const P = new Ink(g, this.wrong); this.f = fit(g, c.width, h || c.height, this.art); P.top = -this.f.dy / this.f.k; P.low = (this.h - this.f.dy) / this.f.k; if (this.art.flip) { g.translate(W, 0); g.scale(-1, 1); P.flip = -1; } return P; }
  // One sheet, for up to `ms`. Returns true when it's finished.
  bake(what, ms = Infinity) {
    const o = this.art, D = this.def, done = this.done, first = !done; let k = -1;
    if (what === 'bg') k = bite(this.ink(this.bg), P => { P.fill('cream'); D.bg(P, o, this); this.quirk('bg', P, o); P.grain(); }, done, ms);
    if (what === 'fg') { if (first) { const g = this.fg.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.fg.width, this.fg.height); } const q = o.quirk && quirks[o.quirk]; if (D.fg || q && q.fg) k = bite(this.ink(this.fg, this.h), P => { if (D.fg) D.fg(P, o, this); this.quirk('fg', P, o); P.grain(); }, done, ms); }
    if (what === 'under') { if (first) this.under = canvas(this.w, this.h); k = bite(this.ink(this.under), P => { P.fill('ink'); if (this.style && this.style.under) this.style.under(P, o, this); else D.under(P, o, this); P.grain(); }, done, ms); }
    if (k < 0) this.late(this[what]);
    this.done = k < 0 ? 0 : k; return k < 0;
  }
  // A post that comes round again isn't at the same time of day: see LATE.
  late(c) { const l = LATE[this.art.late]; if (!l) return; const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = l[1]; g.globalCompositeOperation = 'source-atop'; g.fillStyle = l[0]; g.fillRect(0, 0, c.width, c.height); g.restore(); }
  quirk(where, P, o, t) { const q = o.quirk && quirks[o.quirk]; if (q && q[where]) q[where](P, t); }
  // Do one piece of the still drawing. Returns true while there's more to do.
  work(ms) { const j = this.jobs[0]; if (!j) return false; if (!this.bake(j, ms)) return true; this.jobs.shift(); if (j === 'fg') this.ready = true; return this.jobs.length > 0; }
  finish() { while (this.work()); }
  // Somebody already drew this one, off to the side. Copy it across.
  take(o) { o.finish(); for (const w of ['bg', 'fg']) { const g = this[w].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this[w].width, this[w].height); g.drawImage(o[w], 0, 0, this[w].width, this[w].height); } this.f = o.f; this.done = 0; this.jobs = this.jobs.filter(j => j === 'under'); this.ready = true; }
  // v: {wake, reach, r (reveal 0..1), grip:[x,y]}
  paint(t, v = {}) {
    this.raw = false; while (!this.ready) this.work(); if ((v.r > 0 || this.def.deep) && this.jobs.length) this.finish();
    const g = this.live.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, this.w, this.h);
    const P = this.ink(this.live), D = this.def; P.still = !!(v.still || v.calm); P.boil = P.still ? 0 : Math.floor(t * 5) % 3; P.pose = Math.floor(t * 8); P.K = this.f.k; P.prod = v.prod;
    const reveal = v.r > 0 && (D.reveal || this.style && this.style.draw); this.fg.style.visibility = reveal ? 'hidden' : '';
    if (reveal) {
      // Reduced flashing: nothing swoops. The answer just soaks through the post, slowly.
      const soft = v.calm && v.r < 1; (D.reveal ? D : this.style)[D.reveal ? 'reveal' : 'draw'](P, t, soft ? 1 : v.r, v, this.art, this);
      if (soft) { const was = this.keep('was', Q => this.whole(Q, t, { ...v, r: 0 })), a = 1 - Math.min(1, Math.max(0, (v.r - 0.1) / 0.6)); if (a > 0) { P.g.save(); P.g.globalAlpha = a * a * (3 - 2 * a); this.put(P, was); P.g.restore(); } }
    } else { if (D.live) D.live(P, t, v, this.art, this); this.quirk('live', P, this.art, t); if (this.art.late) { this.late(this.live); if (this.art.late === 'rain') rain(P, t, { n: 54, a: 0.6, w: 2.2, len: 30 }); } }
    P.prod = null; if (v.paint) v.paint(P, t, v, this);   // whatever an encounter puts on top
  }
  // Everything as it normally looks, in one go.
  whole(P, t, v = {}) { this.pic(P, 'bg'); if (this.def.live) this.def.live(P, t, v, this.art, this); this.pic(P, 'fg'); }
  // A picture of anything, drawn once and kept while this post is up. put() draws it in scene coordinates.
  keep(name, fn) { const m = this.memo.kept || (this.memo.kept = {}); if (!m[name] || m[name].width !== this.w || m[name].height !== this.h) { const c = m[name] = canvas(this.w, this.h), f = this.f; fn(this.ink(c)); this.f = f; } return m[name]; }
  put(P, c, dx = 0, dy = 0) { const g = P.g, f = this.f, fl = this.art.flip; g.save(); if (fl) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(c, -f.dx / f.k + (fl ? -dx : dx), -f.dy / f.k + dy, c.width / f.k, c.height / f.k); g.restore(); }
  top(P) { return Math.floor(P.top); }
  // One thin strip of a kept picture, where it belongs.
  strip(P, c, y0, y1) { const g = P.g, f = this.f, fl = this.art.flip, a = Math.max(0, y0 * f.k + f.dy), b = Math.min(c.height, y1 * f.k + f.dy); if (b - a < 0.5) return; g.save(); if (fl) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(c, 0, a, c.width, b - a, -f.dx / f.k, (a - f.dy) / f.k, c.width / f.k, (b - a) / f.k); g.restore(); }
  // Pictures of the finished sheets, for reveals. Drawn in scene coordinates.
  pic(P, which, dx = 0, dy = 0) { const c = this[which], g = P.g, f = this.f; if (!c) return; const fl = this.art.flip; g.save(); if (fl) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(c, -f.dx / f.k + (fl ? -dx : dx), -f.dy / f.k + dy, c.width / f.k, c.height / f.k); g.restore(); }
}
