// Two posts that can't both be true. Flick sideways between them and hold the
// thing that gives it away. (Twist: a few pairs, one after another, quickly. And
// don't hold it this time: put it down.)
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, el, clamp } from './base.js';
import { Scene } from '../ui/scene.js';
import { Stage } from '../art/stage.js';
import { hit } from '../core/hunt.js';
import { phone } from '../art/quirks.js';

export class Compare extends Play {
  constructor(...a) { super(...a); const E = this.enc, all = E.sets[(this.e.v || 0) % E.sets.length], m = ['easy', 'medium', 'hard', 'death'][this.level]; this.pairs = (Array.isArray(all) ? all : all[m] || all.medium).slice(0, E.twist ? this.less([2, 2, 2, 3][this.level]) : 1); if (E.twist && this.F.run + this.tries & 1) this.pairs.push(this.pairs.shift()); this.n = 0; this.x = 0; this.side = 0; this.v = 0; this.flicks = 0; this.clock = 0; }
  get pair() { return this.pairs[this.n]; }
  get art() { return this.dress(this.pairs[0].a); }
  dress(a) { return Object.assign({ style: this.enc.style }, a); }
  get caption() { return this.pairs[0].capA; }
  begin() {
    this.pic = this.c.el.querySelector('.pic'); this.two = el('div', 'two'); this.pic.after(this.two); this.kids.push(this.two); this.dots = this.add(el('div', 'dots')); this.tabs = (this.enc.tabs || ['1', '2']).map((w, i) => el('i', i ? '' : 'on', w)); this.dots.classList.toggle('wide', !!this.enc.tabs); this.dots.append(...this.tabs); this.arrow = this.add(el('div', 'flick')); this.load();
  }
  // Pair number i, being drawn a little at a time behind the scenes.
  ahead(i) {
    const p = this.pairs[i], wrong = this.c.stage.wrong || 0, q = { b: new Scene(this.two, p.b, wrong, true), a: null };   // (the same paint for both, so the ONLY difference is the one to find)
    q.b.v = { side: 1 }; q.b.el.style.visibility = 'hidden';
    if (i) { const S = this.c.stage; q.a = new Stage(...[0, 1, 2].map(() => document.createElement('canvas'))); q.a.size(S.w, S.h); q.a.set(this.dress(p.a), wrong); } return q;
  }
  load() {
    const p = this.pair, q = this.next || this.ahead(this.n); if (this.scene) this.scene.end(); if (q.a) { this.c.stage.set(this.dress(p.a), this.c.stage.wrong || 0); this.c.stage.take(q.a); this.c.art = this.dress(p.a); this.c.dirty = true; }
    this.scene = q.b; q.b.el.style.visibility = ''; this.next = this.n + 1 < this.pairs.length ? this.ahead(this.n + 1) : null; this.side = 0; this.x = 0; this.clock = 0; this.write(); this.place();
  }
  write() { const p = this.pair; this.c.cap.textContent = (this.side ? p.capB : p.capA) || this.c.cap.textContent; if (this.dots) this.tabs.forEach((d, i) => d.classList.toggle('on', i === this.side)); }
  place() { const X = -this.x * this.W; this.pic.style.transform = `translate3d(${X.toFixed(1)}px,0,0)`; if (this.dots) { this.dots.style.setProperty('--x', clamp(Math.abs(this.x), 0, 1).toFixed(3)); this.dots.classList.toggle('b', Math.abs(this.x) > 0.5); } const s = this.x < 0 ? -1 : 1; this.two.style.transform = `translate3d(${(X + s * this.W).toFixed(1)}px,0,0)`; }
  get busy() { return !!this.f; }
  // Their phone, to pull down on to the table.
  get grab() { return this.enc.put && !this.side && Math.abs(this.x) < 0.05; }
  down(f) { if (this.done || this.fin || f.target && f.target.closest && f.target.closest('[data-tap]')) return false; this.tab = !!(f.target && f.target.closest && f.target.closest('.dots')); if (this.tab) this.dots.classList.add('held'); this.f = f; this.axis = null; this.x0 = this.x; this.on = this.grab && hit(this.pair.spots, ...this.at(f)); return 'maybe'; }
  move(f) {
    if (this.f !== f) return; const dx = f.x - f.x0, dy = f.y - f.y0; if (!this.axis) { if (Math.hypot(dx, dy) < cfg.play.slop) return; this.axis = Math.abs(dx) > Math.abs(dy) * 0.8 ? 'x' : 'y'; if (this.axis === 'y') { if (this.on && dy > 0) { this.axis = 'put'; this.G.keep(f); sound.pick(); haptics.tick(0.4); return; } this.f = null; return; } this.G.keep(f); this.dir = -Math.sign(dx); }
    if (this.axis === 'put') { this.put = clamp(dy / (this.W * 0.3), 0, 1); return; }
    let x = this.x0 - dx / this.W; if (this.side === 0) x = clamp(x, -1, 1); else x = this.x0 > 0 ? clamp(x, 0, 1.18) : clamp(x, -1.18, 0); this.x = x; this.place();
  }
  up(f) {
    if (this.f !== f) return; this.f = null; this.dots.classList.remove('held'); if (this.tab && !this.axis) return this.flip();   // (it looks like a switch, so it is one)
    if (this.axis === 'put') { if (this.put > 0.6) this.laid(); else sound.boing(); return; } if (this.axis !== 'x') return; const d = this.x - this.x0; let to = this.x0; if (Math.abs(d) > 0.14) { if (this.side === 0) to = Math.sign(this.x); else if (Math.sign(d) !== Math.sign(this.x0) || Math.abs(this.x) > 1.05) to = Math.abs(this.x) > 1.05 ? this.x0 : 0; }
    if (this.side && Math.abs(this.x) > 1.05) { to = 0; this.x -= Math.sign(this.x) * 2; }   // (keep flicking the same way: round it goes)
    if ((to !== 0) !== (this.side === 1)) { this.side = to ? 1 : 0; this.flicks++; this.write(); sound.swipe(0.6, 1); haptics.tick(0.35); } this.to = to;
  }
  flip() { this.side = this.side ? 0 : 1; this.to = this.side; this.flicks++; this.write(); sound.swipe(0.6, 1); haptics.tick(0.35); }
  frame(dt) {
    if (!this.scene) return; if (!this.scene.draw(cfg.look.bite) && this.next) { const a = this.next.a; if (!this.next.b.draw(cfg.look.bite) && a.jobs.length) a.work(cfg.look.bite); }
    if (!this.f && this.to !== undefined && this.x !== this.to) { this.x += (this.to - this.x) * Math.min(1, dt * 17); if (Math.abs(this.x - this.to) < 0.002) this.x = this.to; this.place(); }
    if (Math.abs(this.x) > 0.01) this.scene.frame(dt, 12); this.clock += dt; if (this.arrow) this.arrow.classList.toggle('on', !this.flicks && this.t > 1.2 && !this.done);
    if (this.enc.put) { const to = this.fin ? 1.4 : this.axis === 'put' && this.f ? this.put : 0; this.lay = (this.lay || 0) + (to - (this.lay || 0)) * Math.min(1, dt * (this.fin ? 12 : 22)); }
    if (this.fin) { this.fin -= dt; if (this.fin <= 0) { this.fin = 0; if (this.n + 1 < this.pairs.length) { this.n++; this.lay = this.put = 0; this.load(); sound.page(this.n); this.G.toast(`${this.pairs.length - this.n} to go`); } else { this.close(); this.win(this.spot); } } }
  }
  // Before… after… and back, to see how it was done.
  show(dt) {
    if (this.fin || this.got) return; const s = this.sh = (this.sh || 0) + dt, turn = (to, k) => { if (this.shot !== k) { this.shot = k; this.side = to; this.to = to; this.flicks++; this.write(); sound.swipe(0.6, 1); } };
    if (s > 4.1) this.laid(); else if (s > 2.9) turn(0, 'b'); else if (s > 1.2) turn(1, 'a');
  }
  laid() { const p = this.pair; this.got = true; this.spot = [p.spots[0][0], p.spots[0][1] + 110]; this.fin = 0.9; this.G.toast(p.why, 1500); sound.land(); sound.slap(); haptics.thud(0.8, 40); }
  close() { this.x = this.to = 0; this.side = 0; this.place(); this.dots.style.display = 'none'; }
  holds(x, y, t) { return !this.done && !this.fin && this.flicks > 0 && Math.abs(this.x - Math.round(this.x)) < 0.05; }
  judge(x, y) {
    const p = this.pair, fl = this.side && p.b.flip ? 400 - x : x; if (this.enc.put && hit(p.spots, fl, y)) return { say: this.side ? 'yes! it’s gone! flick back, and put it down for them' : 'that’s it! now drag it DOWN, on to the table', free: true }; if (hit(this.side ? p.spotsB || p.spots : p.spots, fl, y)) { this.got = true; this.spot = [x, y]; this.fin = 0.55; if (p.why) this.G.toast(p.why, 1500); return { ok: true }; }
    const o = (p.odd || []).find(o => hit([o.at], fl, y)); return o ? { say: o.say, free: o.free } : {};
  }
  get nudge() { return this.pair && this.pair.hint || this.enc.hint1; }
  get nudge2() { return this.pair && this.pair.hint || this.enc.hint2; }
  // First how to look, then what for. The better clue only makes sense once you've seen both.
  tip() { const e = this.enc, n = super.tip(); if (!n || this.e.told && !(this.mine > 0)) return n; return !this.flicks ? e.tip : n === e.tip ? e.tip2 || e.tip : n; }
  look(v) { v.side = 0; const who = this.enc.put && this.pair && this.pair.a.held; if (who) v.paint = (P, t, _, St) => this.hand(St, who); }
  // The phone gets its own sheet, in front of the table.
  hand(St, who) {
    if (!this.top) { this.top = el('canvas'); this.top.width = St.w; this.top.height = St.h; St.fg.after(this.top); this.kids.push(this.top); } const key = who + (this.lay || 0).toFixed(3); if (key === this.drawn) return; this.drawn = key;
    const g = this.top.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, St.w, St.h); phone(St.ink(this.top), who, this.lay || 0);
  }
  end() { if (this.pic) this.pic.style.transform = ''; if (this.scene) this.scene.end(); if (this.next) { this.next.b.end(); this.next = null; } super.end(); }
}
