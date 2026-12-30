// Two posts that can't both be true. Flick sideways between them and hold the
// thing that gives it away. (Twist: a few pairs, one after another, quickly.)
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, el, clamp } from './base.js';
import { Scene } from '../ui/scene.js';
import { Stage } from '../art/stage.js';
import { hit } from '../core/hunt.js';

export class Compare extends Play {
  constructor(...a) { super(...a); const E = this.enc, all = E.sets[(this.e.v || 0) % E.sets.length], m = ['easy', 'medium', 'hard', 'death'][this.level]; this.pairs = (Array.isArray(all) ? all : all[m] || all.medium).slice(0, E.twist ? [2, 2, 2, 3][this.level] : 1); if (E.twist && this.F.run) this.pairs.push(this.pairs.shift()); this.n = 0; this.x = 0; this.side = 0; this.v = 0; this.flicks = 0; this.clock = 0; }
  get pair() { return this.pairs[this.n]; }
  get art() { return this.dress(this.pairs[0].a); }
  dress(a) { return Object.assign({ style: this.enc.style }, a); }
  get caption() { return this.pairs[0].capA; }
  begin() {
    this.pic = this.c.el.querySelector('.pic'); this.two = el('div', 'two'); this.pic.after(this.two); this.kids.push(this.two); this.dots = this.add(el('div', 'dots')); this.dots.innerHTML = '<i class="on"></i><i></i>'; this.arrow = this.add(el('div', 'flick')); this.load();
  }
  // Pair number i, being drawn a little at a time behind the scenes.
  ahead(i) {
    const p = this.pairs[i], q = { b: new Scene(this.two, p.b, 0, true), a: null }; q.b.v = { side: 1 }; q.b.el.style.visibility = 'hidden';
    if (i) { const S = this.c.stage; q.a = new Stage(...[0, 1, 2].map(() => document.createElement('canvas'))); q.a.size(S.w, S.h); q.a.set(this.dress(p.a), 0); } return q;
  }
  load() {
    const p = this.pair, q = this.next || this.ahead(this.n); if (this.scene) this.scene.end(); if (q.a) { this.c.stage.set(this.dress(p.a), 0); this.c.stage.take(q.a); this.c.art = this.dress(p.a); this.c.dirty = true; }
    this.scene = q.b; q.b.el.style.visibility = ''; this.next = this.n + 1 < this.pairs.length ? this.ahead(this.n + 1) : null; this.side = 0; this.x = 0; this.clock = 0; this.write(); this.place();
  }
  write() { const p = this.pair; this.c.cap.textContent = (this.side ? p.capB : p.capA) || this.c.cap.textContent; if (this.dots) [...this.dots.children].forEach((d, i) => d.classList.toggle('on', i === this.side)); }
  place() { const X = -this.x * this.W; this.pic.style.transform = `translate3d(${X.toFixed(1)}px,0,0)`; const s = this.x < 0 ? -1 : 1; this.two.style.transform = `translate3d(${(X + s * this.W).toFixed(1)}px,0,0)`; }
  get busy() { return !!this.f; }
  down(f) { if (this.done || this.fin || f.target && f.target.closest && f.target.closest('[data-tap]')) return false; this.f = f; this.axis = null; this.x0 = this.x; return 'maybe'; }
  move(f) {
    if (this.f !== f) return; const dx = f.x - f.x0, dy = f.y - f.y0; if (!this.axis) { if (Math.hypot(dx, dy) < cfg.play.slop) return; this.axis = Math.abs(dx) > Math.abs(dy) * 0.8 ? 'x' : 'y'; if (this.axis === 'y') { this.f = null; return; } this.G.keep(f); this.dir = -Math.sign(dx); }
    let x = this.x0 - dx / this.W; if (this.side === 0) x = clamp(x, -1, 1); else x = this.x0 > 0 ? clamp(x, 0, 1.18) : clamp(x, -1.18, 0); this.x = x; this.place();
  }
  up(f) {
    if (this.f !== f) return; this.f = null; if (this.axis !== 'x') return; const d = this.x - this.x0; let to = this.x0; if (Math.abs(d) > 0.14) { if (this.side === 0) to = Math.sign(this.x); else if (Math.sign(d) !== Math.sign(this.x0) || Math.abs(this.x) > 1.05) to = Math.abs(this.x) > 1.05 ? this.x0 : 0; }
    if (this.side && Math.abs(this.x) > 1.05) { to = 0; this.x -= Math.sign(this.x) * 2; }   // (keep flicking the same way: round it goes)
    if ((to !== 0) !== (this.side === 1)) { this.side = to ? 1 : 0; this.flicks++; this.write(); sound.swipe(0.6, 1); haptics.tick(0.35); } this.to = to;
  }
  frame(dt) {
    if (!this.scene) return; if (!this.scene.draw(cfg.look.bite) && this.next) { const a = this.next.a; if (!this.next.b.draw(cfg.look.bite) && a.jobs.length) a.work(cfg.look.bite); }
    if (!this.f && this.to !== undefined && this.x !== this.to) { this.x += (this.to - this.x) * Math.min(1, dt * 17); if (Math.abs(this.x - this.to) < 0.002) this.x = this.to; this.place(); }
    if (Math.abs(this.x) > 0.01) this.scene.frame(dt, 12); this.clock += dt; if (this.arrow) this.arrow.classList.toggle('on', !this.flicks && this.t > 1.2 && !this.done);
    if (this.fin) { this.fin -= dt; if (this.fin <= 0) { this.fin = 0; if (this.n + 1 < this.pairs.length) { this.n++; this.load(); sound.page(this.n); this.G.toast(`${this.pairs.length - this.n} to go`); } else { this.close(); this.win(this.spot); } } }
  }
  close() { this.x = this.to = 0; this.side = 0; this.place(); this.dots.style.display = 'none'; }
  holds(x, y, t) { return !this.done && !this.fin && this.flicks > 0 && Math.abs(this.x - Math.round(this.x)) < 0.05; }
  judge(x, y) {
    const p = this.pair, fl = this.side && p.b.flip ? 400 - x : x; if (hit(this.side ? p.spotsB || p.spots : p.spots, fl, y)) { this.got = true; this.spot = [x, y]; this.fin = 0.55; if (p.why) this.G.toast(p.why, 1500); return { ok: true }; }
    const o = (p.odd || []).find(o => hit([o.at], fl, y)); return o ? { say: o.say, free: o.free } : {};
  }
  tip() { if (this.flicks && !this.got && this.isNew && this.stuck < cfg.play.hintOne) return this.enc.tip2 || this.enc.tip; return super.tip(); }
  look(v) { v.side = 0; }
  end() { if (this.pic) this.pic.style.transform = ''; if (this.scene) this.scene.end(); if (this.next) { this.next.b.end(); this.next = null; } super.end(); }
}
