// The feed writes its own comments. Work out which one from how it talks, and
// hold it. (Twist: they're ALL fake but one. Find the person, and drag them out
// through the hole in the wall.)
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { cfg } from '../config.js';
import { Play, el } from './base.js';
import { scrapFor } from '../ui/papers.js';

export class Comment extends Play {
  // The tip goes underneath the comments if there's room, and above them if there isn't. Messages take its place.
  get low() { return this.G.H >= 790 || this.lines.length < 4; }
  get swap() { return true; }
  constructor(...a) {
    super(...a); const E = this.enc, set = E.sets[(this.e.v || 0) % E.sets.length], name = ['easy', 'medium', 'hard', 'death'][this.level], n = [2, 3, 4, 4][this.level], pick = s => typeof s === 'function' ? s : Array.isArray(s) ? s : s[name] || s.hard || s.medium || s.easy;
    this.real = E.twist === 'real'; const one = pick(set.one), rest = (Array.isArray(set.rest) ? set.rest : pick(set.rest)).slice(); while (rest.length > n) rest.splice(Math.floor(this.rng.next() * rest.length), 1);
    const at = Math.floor(this.rng.next() * (rest.length + 1)); rest.splice(at, 0, one); this.lines = rest.map(l => ({ u: l[0], t: l[1], why: l[2], one: l === one })); this.n = 0; this.wait = 0.5;
  }
  begin() { const B = this.box = this.add(el('div', 'said')); B.classList.toggle('many', this.lines.length > 4); if (this.real) B.classList.add(this.way > 0 ? 'gapR' : 'gapL'); if (this.enc.top) B.style.top = this.enc.top + '%'; }
  // A long tip pushes the comments down, so it never sits on the first one.
  clear() { const T = this.G.tipEl, s = this.G.hintS; if (this.under === s) return; this.under = s; if (!s || T.classList.contains('low')) return; const y = T.offsetTop + T.offsetHeight + 5; if (y > this.box.offsetTop) this.box.style.setProperty('top', y + 'px', 'important'); }
  frame(dt) {
    if (this.done || !this.box) return; this.clear(); if (this.n < this.lines.length && (this.wait -= dt) <= 0) { const L = this.lines[this.n++], d = L.el = el('div', 'say big'), b = el('b', '', L.u); d.append(b, ' ' + L.t.replace(/Nana Bo/g, 'Nana\u00a0Bo')); d.dataset.c = this.n - 1; scrapFor(d, L.u); d.style.setProperty('--r', (((this.n * 37) % 5) - 2) * 0.35 + 'deg'); this.box.append(d); sound.voice(L.u, L.t); this.wait = 0.55 + L.t.length * 0.012; }
    if (this.fin) { this.fin -= dt; if (this.fin <= 0) { this.box.classList.add('gone'); this.win([200, 420]); } }
  }
  line(t) { const d = t && t.closest && t.closest('.say.big'); return d && this.lines[+d.dataset.c]; }
  // Which way out? (The hole's on the right, unless the picture's back to front.)
  get way() { return this.c.art && this.c.art.flip ? -1 : 1; }
  down(f) { if (!this.real || this.done || this.fin) return false; const L = this.line(f.target); if (!L) return false; this.d = { f, L, x: 0 }; return 'maybe'; }
  move(f) {
    const D = this.d; if (!D || D.f !== f) return; const dx = f.x - f.x0, dy = f.y - f.y0;
    if (!D.on) { if (Math.hypot(dx, dy) < cfg.play.slop) return; if (Math.abs(dx) < Math.abs(dy)) { this.d = null; return; } D.on = true; this.G.keep(f); D.L.el.classList.add('held', 'drag'); sound.stick(0); haptics.tick(0.4); }
    D.x = dx * this.way < 0 ? dx * 0.4 : dx; D.L.el.style.translate = `${D.x.toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
  }
  up(f) {
    const D = this.d; this.d = null; if (!D || !D.on || D.f !== f) return; const e = D.L.el; e.classList.remove('held', 'drag');
    if (D.x * this.way < this.W * 0.2) { e.style.translate = ''; sound.boing(); if (D.x * this.way < -20) this.G.toast('the hole’s over THERE!', 1500); return; }
    if (D.L.one) { e.style.translate = `${this.way * this.W * 0.86}px 90px`; e.style.scale = '.24'; sound.whisk(); this.judge(0, 0, e); } else { e.style.translate = ''; this.judge(0, 0, e); this.slip(f.x, f.y, D.L.why || 'no. that’s the feed again'); }
  }
  holds(x, y, t) { return !this.done && !this.fin && !this.d?.on && !!this.line(t); }
  press(t) { const L = this.line(t); if (L && L.el) L.el.classList.add('held'); this.held = L; }
  unpress() { if (this.held && this.held.el) this.held.el.classList.remove('held'); this.held = null; }
  judge(x, y, t) {
    if (this.real && this.d) return { say: 'don’t just hold them. drag them OUT!', free: true };
    const L = this.line(t); if (!L || L.out) return { skip: true }; if (!L.one) { L.el.classList.add('no'); setTimeout(() => L.el && L.el.classList.remove('no'), 500); return L.why ? { say: L.why } : { say: this.real ? 'no. that’s the feed again' : `no, that’s really ${L.u}` }; }
    this.got = true; for (const o of this.lines) if (o.el && o !== L) o.el.classList.add('dim'); L.el.classList.add(this.real ? 'true1' : 'busted'); if (!this.real) { L.el.querySelector('b').textContent = 'more.'; sound.angry(); this.G.muse('busted'); } else sound.found(); haptics.thud(0.7, 40); this.fin = 1.25; return { ok: true };
  }
}
