// The feed can only feel you when you touch it. So don't.
//   Freeze: take your finger off and keep still while it looks for you.
//   Creep:  pull something out from under it, but only while it isn't looking.
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, clamp } from './base.js';

export class Freeze extends Play {
  constructor(...a) { super(...a); this.need = this.R.still * (1 - this.help * 0.5); this.off = 0; this.see = 0; this.calm = 0; this.say = -1; this.began = false; this.caught = 0; this.lines = this.enc.lines; }
  get locked() { return this.off > 0.6 && !this.done; }
  begin() { this.began = true; }
  down(f) {
    if (this.done) return false; if (this.off > 0.7) { this.caught = 1.6; this.off = 0; this.say = -1; this.got0 = true; sound.gotcha(); haptics.send([60, 40, 100], [1, 0, 0.8]); this.G.shout(this.enc.caught[(this.nth = (this.nth || 0) + 1) % this.enc.caught.length], 1.3); this.slip(f.x, f.y, 'it felt that'); return true; } return false;
  }
  frame(dt) {
    if (!this.began || this.done) return; this.caught = Math.max(0, this.caught - dt); const on = !!this.G.touch.lead || this.G.scroller.moving || this.caught > 0.5; if (on) { sound.still = 0; this.off = Math.max(0, this.off - dt * 3); this.calm += (1 - this.calm) * Math.min(1, dt * 6); return; }
    this.off += dt; if (this.off > 0.5) { sound.still = 1; if ((this.hb = (this.hb || 0) - dt) <= 0) { this.hb = 0.95; sound.heart(0.45); } } this.calm += (0 - this.calm) * Math.min(1, dt * 1.4); const k = this.k = clamp((this.off - 0.7) / this.need, 0, 1), n = Math.min(this.lines.length - 1, Math.floor(k * this.lines.length)); if (this.off > 0.7 && n !== this.say) { this.say = n; this.G.shout(this.lines[n], 99); sound.plead(n + 2, this.lines.length + 3); }
    if (k >= 1) { this.got = true; this.G.shout('', 0); this.win([200, 480]); }
  }
  tip() { return this.done ? '' : this.off > 0.7 ? '' : this.enc.tip; }
  look(v) { const k = this.k || 0, t = this.G.time; v.k = this.off > 0.7 ? k : 0; v.near = this.caught > 0 ? 1 : 0.35 + 0.5 * Math.sin(Math.min(1, this.off / 2)) - 0.55 * Math.max(0, (k - 0.7) / 0.3); v.lost = this.off > 0.7 ? 1 : 0; v.caught = this.caught > 0.3; v.eye = this.caught > 0 ? [0, 0] : [Math.sin(t * 1.3) * 13, Math.sin(t * 0.9 + 1) * 7]; }
  win(at) { sound.still = 0; super.win(at); }
  end() { sound.still = 0; this.G.shout('', 0); super.end(); }
}

export class Creep extends Play {
  constructor(...a) { super(...a); this.p = 0; this.state = 'away'; this.s = 0; this.next = 2.2; this.looks = 0; this.turn = 0; this.jolt = 0; }
  get busy() { return !!this.f || this.turn > 0.01 && this.turn < 0.99 || this.jolt > 0; }
  get locked() { return !!this.wins || !!this.f && this.p > 0.02 && !this.done; }
  down(f) { const E = this.enc, [x, y] = this.at(f); if (this.done) return false; if (this.state === 'look') { this.see(f); this.away = f; return true; } if (Math.abs(x - E.pull[0]) < 110 && y > this.y - 70 && y < this.y + 90) { this.f = f; this.fy = f.y; this.p0 = this.p; sound.stick(0); haptics.tick(0.3); return true; } return false; }
  get y() { return this.enc.pull[1] + this.p * this.enc.pull[2]; }
  // (Swiping up always takes you away, even from here. Nobody gets stuck on a post.)
  move(f) { if ((this.f === f || this.away === f) && !this.wins && f.y0 - f.y > cfg.play.slop * 2.4 && f.y0 - f.y > Math.abs(f.x - f.x0)) { this.f = this.away = null; this.wasLocked = this.G.scroller.locked = false; this.G.release(f); return; } if (this.f !== f) return; const q = clamp(this.p0 + (f.y - this.fy) / this.H / 0.46 * (1 + this.help), this.p, 1), d = q - this.p; if (d <= 0) return; this.p = Math.min(q, this.p + 0.045); if (this.p > 0.12) this.band('creep'); this.rub = (this.rub || 0) + d; if (this.rub > 0.03) { this.rub = 0; sound.stick(0.4); haptics.tick(0.2); } this.loud = (this.loud || 0) + d; }
  up() { this.f = null; }
  see(f) { this.f = null; this.p = Math.max(0, this.p - [0.12, 0.25, 0.35, 0.5][this.level]); this.jolt = 1; this.got0 = true; sound.gotcha(); haptics.send([60, 40, 100], [1, 0, 0.8]); this.G.shout(this.enc.caught[(this.nth = (this.nth || 0) + 1) % this.enc.caught.length], 1.2); this.s = Math.max(this.s, 0); this.slip(f.x, f.y, 'it felt that'); }
  frame(dt) {
    if (this.done) return; this.s += dt; this.jolt = Math.max(0, this.jolt - dt * 1.5); const W = this.R.warn * (1 + this.help); this.turn += ((this.state === 'look' ? 1 : this.state === 'warn' ? 0.3 : 0) - this.turn) * Math.min(1, dt * 9);
    if (this.state === 'away' && this.s > this.next && this.here) { this.state = 'warn'; this.s = 0; sound.creakOnce(); haptics.tick(0.6); } else if (this.state === 'warn' && this.s > W) { this.state = 'look'; this.s = 0; this.looks++; sound.stare(); if (this.f) this.see(this.f); } else if (this.state === 'look' && this.s > [1.3, 1.6, 2, 2.4][this.level]) { this.state = 'away'; this.s = 0; this.next = this.rng.range(1.5, 3.1) / this.R.run + (this.easy ? 0.8 : 0); sound.whisk(0.4); }
    if (this.p >= 0.995 && !this.wins) { this.got = true; this.wins = 0.5; sound.found(); } if (this.wins) { this.wins -= dt; if (this.wins <= 0) this.win([this.enc.pull[0], this.y]); }
  }
  tip() { return this.done || this.got ? '' : this.state === 'look' ? 'FINGER OFF!' : this.enc.tip; }
  look(v) { v.p = this.p; v.turn = this.turn; v.warn = this.state === 'warn' ? 1 : 0; v.jolt = this.jolt; v.grab = !!this.f; v.stare = this.state === 'look'; }
}
