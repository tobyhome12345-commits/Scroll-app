// One post on screen: a canvas for the picture, a paper label and a like button.
import { paint } from '../art/painter.js';
import { cfg } from '../config.js';

export const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20.6C5.6 15.9 2.7 12.6 2.7 8.9 2.7 6.1 4.8 4 7.4 4c1.8 0 3.5.9 4.6 2.6C13.1 4.9 14.8 4 16.6 4c2.6 0 4.7 2.1 4.7 4.9 0 3.7-2.9 7-9.3 11.7z"/></svg>';
export const nice = n => n < 1000 ? String(n) : n < 100000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : n < 999500 ? Math.round(n / 1000) + 'k' : (n / 1e6).toFixed(1).replace('.0', '') + 'm';

export class Card {
  constructor(root) {
    const el = this.el = document.createElement('div'); el.className = 'card';
    el.innerHTML = `<canvas></canvas><div class="foot"><div class="why"></div><div class="label"><div class="user"></div><div class="cap"></div></div><div class="like" data-tap="like"><div class="btn">${HEART}</div><div class="n"></div></div></div><div class="dark"></div><div class="slot"></div>`;
    root.appendChild(el);
    this.canvas = el.querySelector('canvas'); this.user = el.querySelector('.user'); this.cap = el.querySelector('.cap'); this.n = el.querySelector('.n'); this.why = el.querySelector('.why'); this.slot = el.querySelector('.slot'); this.dark = el.querySelector('.dark'); this.darkO = 0;
    this.entry = null; this.y = null; this.next = 0; this.t = 0; this.st = 0;
  }
  size(w, h, scale) {
    const cw = Math.round(w * scale), ch = Math.round(h * scale);
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; this.dirty = true; }
  }
  bind(entry, post, text) {
    this.entry = entry; this.post = post; this.t = Math.random() * 2 + 0.5; this.st = this.t; this.dirty = true;
    this.text = text || post;
    this.el.className = 'card' + (entry.liked ? ' liked' : '') + (entry.revealed ? ' true' : '') + (entry.kind === 'ending' ? ' ending' : '');
    this.write(entry.revealed ? 1 : 0); this.count();
    this.slot.textContent = '';
    if (entry.why && !entry.revealed) { const w = WHY[(entry.whyN || 0) % WHY.length]; this.why.innerHTML = w[0] + '<b></b>' + w[1]; this.why.querySelector('b').textContent = entry.why; this.why.style.display = 'block'; } else this.why.style.display = 'none';
  }
  count() { this.n.textContent = nice(this.post.likes + (this.entry.liked ? 1 : 0)); }
  // k: 0 = what the feed says, 1 = the truth, between = scrambled
  write(k, seed = 0) {
    const a = this.text, b = this.post.truth || a;
    this.user.textContent = mix(a.user, b.user, k, seed); this.cap.textContent = mix(a.caption, b.caption, k, seed + 9);
  }
  dim(v) { v = v < 0.004 ? 0 : v; if (v !== this.darkO) { this.darkO = v; this.dark.style.opacity = v.toFixed(3); } }
  move(y) { if (y !== this.y) { this.y = y; this.el.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`; } }
  paint(v) {
    v.t = this.t; v.st = this.st; v.shadow = this.entry.live || this.entry.revealed || this.entry.kind === 'ending';
    if (this.entry.revealed && v.step === undefined) { v.truth = 1; v.step = 1; v.write = 1; v.wake = 1; }
    paint(this.canvas, this.post, v); this.dirty = false;
  }
}
// It starts out helpful. It doesn't stay that way.
const WHY = [['because you like ', ''], ['more ', ' for you'], ['you stopped for ', ''], ['you can’t resist ', ''], ['', ' again. we know'], ['we saw you looking at ', '']];
const JUNK = '#%&?/=+*<>_-!';
function mix(a, b, k, seed) {
  if (k <= 0) return a; if (k >= 1) return b;
  const n = Math.round(a.length + (b.length - a.length) * k); let s = '';
  for (let i = 0; i < n; i++) { const r = Math.abs(Math.sin((i + 1) * 12.9 + seed * 78.2) * 43758) % 1; const c = (r < k ? b : a)[i] || ' '; s += c !== ' ' && r > 0.35 && Math.abs(k - r) < 0.42 ? JUNK[Math.floor(r * 997 + seed) % JUNK.length] : c; }
  return s;
}
