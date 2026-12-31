// A post that loops. Touch it and it stops; drag sideways and it winds back and
// forth; keep still on the moment that can't be right and the ring closes.
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, clamp } from './base.js';
import { winder } from './winders.js';
const S = Math.sin, KIND = { bench: 'sea', prints: 'sand', machine: 'thread' };

const gap = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };

export class Rewind extends Play {
  constructor(...a) {
    super(...a); const E = this.enc, v = E.when[(this.e.v || 0) % E.when.length]; this.u = 0; this.when = v; this.len = E.loop || 6; this.wide = this.R.moment * (1 + this.help) / this.len / 2; this.y = E.bar || 640; this.v = 0; this.still = 0; this.k = 0; this.shown = 0; this.odd = E.odd || [];
    this.fight = E.twist === 'pull' ? cfg.play.tapeFight * [0.45, 0.8, 1.1, 1.5][this.level] * (1 - this.help) : 0;
  }
  begin() {
    this.u = (this.when + 0.35) % 1; const T = this.c.el.querySelector('.tags'), b = T && T.getBoundingClientRect(), o = this.c.el.getBoundingClientRect();   // (on a short phone, keep clear of the date)
    if (b && b.height) this.y = Math.min(this.y, this.G.spotAt(this.W / 2, (b.top - o.top) * this.H / o.height)[1] - 29);
  }
  get busy() { return !!this.f || this.moved > 0; }
  // Is this the wrong moment? (If you can SEE it, it counts, however mean the mode is: that's what `seen` is for.)
  get right() { const s = this.enc.seen; return gap(this.u, this.when) < this.wide || !!s && this.u >= s[0] && this.u <= s[1]; }
  down(f) { if (this.done || f.y < this.H * 0.08 || f.target && f.target.closest && f.target.closest('.foot, [data-tap]')) return false; this.f = f; this.x = f.x; this.was = 0; this.still = 0; this.side = null; this.drag = false; sound.wind(0); return true; }
  move(f) {
    const dx = f.x - f.x0, dy = f.y - f.y0; if (!this.side) { if (Math.hypot(dx, dy) < cfg.play.slop) return; this.side = Math.abs(dy) > Math.abs(dx) * 1.25 && !this.got0 ? 'y' : 'x'; if (this.side === 'y') { this.f = null; this.G.release(f); return; } this.x = f.x - Math.sign(dx) * 2; }
    const d = (f.x - this.x) / this.W / cfg.play.tape; this.x = f.x; this.wind(d); this.drag = true; this.still *= Math.max(0, 1 - Math.abs(d) * 90);
  }
  wind(d) { this.u = (this.u + d + 1) % 1; this.v += Math.abs(d); if (this.v > 0.02) { this.v = 0; sound.wind(d > 0 ? 1 : -1); haptics.tick(0.16); } }
  up() { this.f = null; this.still = 0; this.moved = 0.7; }
  frame(dt) {
    if (this.done) return; this.moved = Math.max(0, (this.moved || 0) - dt);
    if (!this.f) { if (this.moved <= 0) this.u = (this.u + dt / this.len * cfg.play.tapeSpeed) % 1; this.k = 0; return; }
    // The feed wants you to miss it: it keeps winding the tape on.
    if (this.fight) { this.push = (this.push || 0) + dt; const w = 0.55 + 0.45 * S(this.push * 2.1); this.wind(this.fight * w * dt * 0.16); }
    const need = this.fight ? 0.95 : this.drag ? 1.05 : cfg.search.holdTime * 1.2; if (this.fight && !this.right) this.still = Math.max(0, this.still - dt * 2.5); else this.still += dt; this.k = clamp((this.still - 0.18) / (need - 0.18), 0, 1); if (this.k < 1) return;
    this.still = -99; this.k = 0; if (this.right) { this.got = true; return this.win(this.at(this.f)); }
    const o = this.odd.find(o => gap(this.u, o.when) < o.wide), f = this.f; this.got0 = true; o && o.free ? this.G.wrong({ x: f.x, y: f.y }, this.e, o) : this.slip(f.x, f.y, o ? o.say : null);
  }
  // It winds itself, slower and slower, and stops where you should have.
  show(dt) {
    const d = (this.when - this.u + 1.5) % 1 - 0.5; if (this.t < 0.9) return; this.moved = 0.5; if (Math.abs(d) > 0.004) { this.wind(Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.05, Math.min(0.24, Math.abs(d) * 1.1)))); return; }
    this.rest = (this.rest || 0) + dt; if (this.rest > 1) { this.got = true; this.win([200, 420]); }
  }
  // The ring that closes while you keep still.
  get ring() { return this.f && this.k > 0 ? { x: this.f.x, y: this.f.y, k: this.k } : null; }
  look(v) { v.u = this.u; v.v0 = this.when; v.touch = !!this.f; v.paint = (P, t) => this.bar(P, t); }
  // What you wind it with: where you are in the loop.
  bar(P, t) {
    if (this.done) return; const on = !!this.f, now = this.seenAt === undefined ? t : this.seenAt, dt = Math.min(0.1, Math.max(0, t - now)); this.seenAt = t; if (this.drag) this.had = true;
    this.tugK = clamp((this.tugK || 0) + (this.fight && on ? dt * 5 : -dt * 4), 0, 1); this.freshK = clamp((this.freshK === undefined ? 1 : this.freshK) - (on || this.had ? dt * 6 : -dt * 3 * (this.had ? 0 : 1)), 0, 1);
    winder(P, KIND[this.enc.id] || 'thread', this.y, { u: this.u, on, t, tug: this.tugK, fresh: this.freshK });
  }
}
