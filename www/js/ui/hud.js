// Little things that sit on top of the feed: what day it is today, and the
// feed itself, when it can't help popping up to say something.
import { Sheet } from './sheet.js';
import { feedling } from '../art/creature.js';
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

// The feed in person. It leans in from the side of the page, holding up a board
// with something to say, and it watches your finger while it says it.
// (Its boards get worse as the week goes on, and so does it.)
const BAD = [0, 0, 0.16, 0.36, 0.62], at = [200, 500]; for (const n of ['pointerdown', 'pointermove']) window.addEventListener(n, e => { at[0] = e.clientX; at[1] = e.clientY; }, { passive: true });
export class Pop {
  constructor(root) { this.root = root; this.left = 0; }
  get on() { return this.left > 0; }
  say(s, secs, act = 0) {
    this.hide(); const R = this.root; this.act = act; R.dataset.act = act; this.left = this.all = secs || 2.4 + s.length * 0.045; const w = el('div', 'face'); R.append(el('p', '', s), w); this.sheet = new Sheet(w, 122, 116, { fps: 14, k: 2 }); this.sheet.u = 1; this.sheet.k = 2; const c = this.sheet.c; c.width = 244; c.height = 232; c.style.width = '122px'; c.style.height = '116px'; this.loud = /!/.test(s) ? 1 : 0; this.sad = /\?$|…$/.test(s) && !this.loud; R.classList.add('on'); sound.voice('mo', s); haptics.tick(0.3);
    this.look = [0, 0]; const r = R.getBoundingClientRect(); this.eye = [r.left + 50, r.top + 34]; this.fit = innerWidth / (R.offsetParent ? R.offsetParent.clientWidth : innerWidth) || 1;
  }
  frame(dt) {
    if (this.left <= 0) return; this.left -= dt; if (this.left <= 0) return this.hide(true); const L = this.look; for (const i of [0, 1]) { const d = at[i] - this.eye[i], to = Math.max(-7, Math.min(7, d / 26)); L[i] += (to - L[i]) * Math.min(1, dt * 7); }
    const calm = document.body.classList.contains('calm'), bad = BAD[this.act] || 0; this.sheet.draw(dt, (P, t) => {
      P.still = calm; P.pose = Math.floor(t * 8); const T = calm ? 0 : t, talk = this.left > 0.9, hop = calm || !talk ? 0 : Math.abs(Math.sin(T * (this.loud ? 9 : 5))) * (this.loud ? 4 : 2), C = P.C;
      feedling(P, 45, 112 - hop, 0.49, { t: T, bad: bad * (this.loud ? 1.2 : 1), mood: this.sad ? 'sad' : 'happy', noArms: true, look: L.map(v => v * 1.25), tilt: 0.09 + (calm ? 0 : Math.sin(T * 2.3) * 0.03) });
      // One paw on the board.
      const px = 87, py = 77 + (calm ? 0 : Math.sin(T * 5) * 0.8); P.limb([60, 94, 76, 96, px, py + 5], [11, 10, 10], C.t('gold', -0.08), { ink: 2.6 }); P.oval(px, py, 11.5, 10.5, C.t('gold', -0.08), { ink: 2.6, shade: 2 }); for (const k of [-1, 0, 1]) P.stroke([px + 4 + Math.abs(k) * -1.5, py + k * 5.4, px + 10 - Math.abs(k) * 1.5, py + k * 5.6], 1.8); if (bad > 0.3) for (const k of [-1, 0, 1]) P.flat([[px + 8, py + k * 5.6 - 2, true], [px + 15, py + k * 6.4, true], [px + 8, py + k * 5.6 + 2, true]], 'ink');
    });
  }
  hide(soft) { this.left = 0; const R = this.root; R.classList.remove('on'); if (!soft) { if (this.sheet) this.sheet.end(); this.sheet = null; R.textContent = ''; } else setTimeout(() => { if (!this.left) { if (this.sheet) this.sheet.end(); this.sheet = null; R.textContent = ''; } }, 300); }
}
