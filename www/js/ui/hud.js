// Little things that sit on top of the feed: what day it is today, and the
// feed itself, when it can't help popping up to say something.
import { Sheet } from './sheet.js';
import { mo } from '../art/cast.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const page = d => { const p = el('div', 'page'), f = o => d.toLocaleDateString('en-GB', o); p.append(el('i', '', f({ weekday: 'short' }).toUpperCase()), el('b', '', f({ day: 'numeric' })), el('u', '', f({ month: 'short' }).toUpperCase())); return p; };

// A tear-off calendar. When days go by, you see them go.
export class Calendar {
  constructor(root) { this.root = root; }
  clear() { this.key = null; this.root.textContent = ''; this.root.classList.remove('on'); }
  set(d, quiet) {
    const key = d.toDateString(); if (this.key === key) return; const was = this.day; this.day = d; const first = !this.key; this.key = key; const R = this.root;
    if (first || quiet) { R.textContent = ''; R.append(el('small', '', 'TODAY'), page(d)); R.classList.add('on'); return; }
    // Rip, rip, rip: one page for every day the feed ate.
    const n = Math.max(1, Math.round((d - was) / 864e5)), old = R.querySelector('.page'); if (old) old.remove(); R.append(page(d)); for (let i = 1; i <= n; i++) { const p = page(new Date(d - i * 864e5)); p.classList.add('off'); p.style.animationDelay = 0.5 + (n - i) * 0.42 + 's'; p.style.zIndex = 9 - (n - i); R.append(p); setTimeout(() => { if (this.key === key) { sound.rip(); haptics.tick(0.6); } }, 500 + (n - i) * 420); setTimeout(() => p.remove(), 1300 + (n - i) * 420); }
  }
}

// The feed in person: a round window, a face and a speech bubble.
export class Pop {
  constructor(root) { this.root = root; this.left = 0; }
  get on() { return this.left > 0; }
  say(s, secs) {
    this.hide(); const R = this.root; this.left = secs || 2.4 + s.length * 0.045; const w = el('div', 'face'); R.append(w, el('p', '', s)); this.sheet = new Sheet(w, 74, 74, { fps: 14, k: 2 }); this.sheet.u = 1; this.sheet.k = 2; const c = this.sheet.c; c.width = c.height = 148; c.style.width = c.style.height = '74px'; this.loud = /!/.test(s) ? 1 : 0; this.sad = /\?$|…$/.test(s) && !this.loud; R.classList.add('on'); sound.voice('mo', s); haptics.tick(0.3);
  }
  frame(dt) { if (this.left <= 0) return; this.left -= dt; if (this.left <= 0) return this.hide(true); this.sheet.draw(dt, (P, t) => { P.fill('pink'); mo(P, 37, 74 + Math.sin(t * (this.loud ? 9 : 3)) * 2, 0.36, { t, mood: this.sad ? 'sad' : 'happy', talk: this.left > 0.9 ? 1 : 0, noArms: true }); }); }
  hide(soft) { this.left = 0; const R = this.root; R.classList.remove('on'); if (this.sheet) { this.sheet.end(); this.sheet = null; } if (!soft) R.textContent = ''; else setTimeout(() => { if (!this.left) R.textContent = ''; }, 300); }
}
