// The last post. It throws everything at you, and holding on only makes it
// stronger. The one thing it can't stand: ten seconds of nobody touching it.
//   calm → panic (the storm) → beg → over
// Letting go never loses here: the post slides a little, then just hangs
// there, because there is nothing underneath it.
import { cfg } from '../config.js';
import { Stay } from './stay.js';
import { Struggle } from './struggle.js';

export class Finale extends Stay {
  // hooks as for Stay, plus beg(on), over(), again(n)
  arrive(entry, def, opts) {
    this.clear(); this.entry = entry; this.def = def; this.opts = opts; this.state = 'calm'; this.want = 0.35; this.small = 0; this.begs = opts.begs || 0; this.free = 0; this.quietT = 0; this.wild = 0;
  }
  clear() { super.clear(); this.beg = 0; this.small = 0; this.free = 0; }
  get gripping() { return this.state === 'panic'; }
  get locked() { return this.state === 'panic' || this.state === 'beg' || this.state === 'over'; }
  get progress() { return 0; }
  update(dt, finger, moving) {
    if (!this.entry) return; this.t += dt;
    if (this.state === 'calm') {
      this.tension = Math.min(0.85, this.t / this.def.calm);
      if (moving) this.t = Math.min(this.t, 1); else if (this.t > this.def.calm) this.storm(finger);
    } else if (this.state === 'panic') this.updateStorm(dt, finger);
    else if (this.state === 'beg') this.updateBeg(dt, finger);
    else if (this.state === 'over') { this.small = Math.min(1, this.small + dt * 0.4); this.tension = Math.max(0, this.tension - dt); }
  }
  storm(finger, back) {
    this.to('panic'); this.tension = 1; this.plan = this.def.storm; this.phase = back ? Math.min(this.plan.length - 2, this.begs - 1 + this.opts.loop) : Math.min(this.plan.length - 2, this.opts.loop) - 1;
    this.fight = new Struggle(this.opts.rng, 0, 1); this.wild = back ? 5 : 0; this.free = 0; if (finger.down) this.fight.grab(finger.y);
    this.on.panic(back); this.nextPhase();
  }
  updateStorm(dt, finger) {
    const p = this.plan[this.phase], f = this.fight, mod = this.fuss(dt, finger, p, this.phaseT); this.phaseT += dt;
    if (f.held) { this.wild += dt; this.free = 0; } else this.free += dt;
    // The harder you hold, the harder it holds.
    const k = 1 + this.wild * cfg.finale.grow; mod.pull *= k; mod.slip = Math.max(mod.slip || 1, 1 + this.wild * 0.32); this.want = Math.min(1, 0.45 + this.wild * 0.035);
    if (!f.held && f.y > cfg.finale.hang * 0.6) { mod.pull = 0; mod.add = 0; }
    const lost = f.update(dt, finger.y, mod);
    if (!f.held) { const top = cfg.finale.hang; if (f.y > top) { f.y = top; f.v = Math.min(0, f.v * -0.25); } if (this.free > cfg.finale.letGo) return this.startBeg(); }
    else if (lost) return this.lose('slipped', f.v);
    if (this.phaseT >= p.time) { if (this.phase >= this.plan.length - 1) this.phase = 1; this.nextPhase(); }
  }
  startBeg() { this.quiet(); this.to('beg'); this.tension = 1; this.begs++; this.beg = 0; this.fight.held = false; this.from = this.fight.shown; this.on.beg(true); }
  updateBeg(dt, finger) {
    const total = this.def.begTime; this.free += dt; this.beg = Math.min(1, this.free / total);
    this.fight.y = this.fight.dir * this.from * Math.max(0, 1 - this.t / 2.4) ** 2; this.want = 0.5 + 0.35 * Math.abs(Math.sin(this.t * 1.3)) * (1 - this.beg); this.small = Math.max(0, (this.beg - 0.12) / 0.88) ** 1.5 * 0.82;
    if (finger.down) { this.small = 0; this.on.beg(false); return this.storm(finger, true); }
    if (this.beg >= 1) { this.to('over'); this.on.over(); }
  }
  press(y) { if (this.state === 'panic') this.fight.grab(y); }
  lift() { if (this.state === 'panic') this.fight.release(); }  // no flicking your way out of this one
  interrupt() { if (!this.entry || this.state === 'over') return; const e = this.entry; this.arrive(e, this.def, Object.assign({}, this.opts, { begs: this.begs })); this.on.reset(); }
}
