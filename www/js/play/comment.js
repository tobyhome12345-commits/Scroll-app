// The feed writes its own comments. Work out which one from how it talks, and
// hold it. (Twist: they're ALL fake but one. Find the person.)
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, el } from './base.js';

export class Comment extends Play {
  constructor(...a) {
    super(...a); const E = this.enc, set = E.sets[(this.e.v || 0) % E.sets.length], name = ['easy', 'medium', 'hard', 'death'][this.level], n = [2, 3, 4, 4][this.level], pick = s => typeof s === 'function' ? s : Array.isArray(s) ? s : s[name] || s.hard || s.medium || s.easy;
    this.real = E.twist === 'real'; const one = pick(set.one), rest = (Array.isArray(set.rest) ? set.rest : pick(set.rest)).slice(); while (rest.length > n) rest.splice(Math.floor(this.rng.next() * rest.length), 1);
    const at = Math.floor(this.rng.next() * (rest.length + 1)); rest.splice(at, 0, one); this.lines = rest.map(l => ({ u: l[0], t: l[1], why: l[2], one: l === one })); this.n = 0; this.wait = 0.5;
  }
  begin() { const B = this.box = this.add(el('div', 'said')); B.classList.toggle('many', this.lines.length > 4); if (this.enc.top) B.style.top = this.enc.top + '%'; }
  // A long tip pushes the comments down, so it never sits on the first one.
  clear() { const T = this.G.tipEl, s = this.G.hintS; if (this.under === s) return; this.under = s; if (!s || T.classList.contains('low')) return; const y = T.offsetTop + T.offsetHeight + 5; if (y > this.box.offsetTop) this.box.style.setProperty('top', y + 'px', 'important'); }
  frame(dt) {
    if (this.done || !this.box) return; this.clear(); if (this.n < this.lines.length && (this.wait -= dt) <= 0) { const L = this.lines[this.n++], d = L.el = el('div', 'say big'), b = el('b', '', L.u); d.append(b, ' ' + L.t); d.dataset.c = this.n - 1; d.style.setProperty('--r', (((this.n * 37) % 5) - 2) * 0.35 + 'deg'); this.box.append(d); sound.voice(L.u, L.t); this.wait = 0.55 + L.t.length * 0.012; }
    if (this.fin) { this.fin -= dt; if (this.fin <= 0) { this.box.classList.add('gone'); this.win([200, 420]); } }
  }
  line(t) { const d = t && t.closest && t.closest('.say.big'); return d && this.lines[+d.dataset.c]; }
  holds(x, y, t) { return !this.done && !this.fin && !!this.line(t); }
  press(t) { const L = this.line(t); if (L && L.el) L.el.classList.add('held'); this.held = L; }
  unpress() { if (this.held && this.held.el) this.held.el.classList.remove('held'); this.held = null; }
  judge(x, y, t) {
    const L = this.line(t); if (!L || L.out) return { skip: true }; if (!L.one) { L.el.classList.add('no'); setTimeout(() => L.el && L.el.classList.remove('no'), 500); return L.why ? { say: L.why } : { say: this.real ? 'no. that’s the feed again' : `no, that’s really ${L.u}` }; }
    this.got = true; for (const o of this.lines) if (o.el && o !== L) o.el.classList.add('dim'); L.el.classList.add(this.real ? 'true1' : 'busted'); if (!this.real) { L.el.querySelector('b').textContent = 'more.'; sound.angry(); this.G.muse('busted'); } else sound.found(); haptics.thud(0.7, 40); this.fin = 1.25; return { ok: true };
  }
}
