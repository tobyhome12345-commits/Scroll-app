// What happens while you look at one post:
//   calm → settle → tension → warn → panic → turn → revealed
// Harder modes wait in "search" instead of settle: nothing at all happens
// until somebody accuses the right detail.
// Normal posts never leave "calm". Drives the Struggle and the distractions,
// and shouts events; the UI listens. Never touches the screen itself.
import { cfg } from '../config.js';
import { Struggle } from './struggle.js';
import { makeDistractions } from '../distractions/index.js';

export class Stay {
  constructor(hooks) {
    this.on = hooks;     // tension(), warn(), panic(), distractions([list]), survived(), revealed(), lost(how, v), reset()
    this.clear();
  }
  clear() {
    this.quiet();
    this.state = 'calm'; this.t = 0; this.tension = 0;
    this.entry = null; this.plan = null; this.fight = null; this.done = 0; this.phase = -1; this.r = 0;
  }
  // A post has come to rest.
  arrive(entry, plan, opts) {
    this.clear();
    this.entry = entry;
    if (!entry.live || !plan) return;
    this.plan = plan; this.opts = opts;
    this.state = opts.hunt ? 'search' : 'settle';
  }
  // 0..1, how close this panic is to breaking
  get progress() { return this.state === 'panic' ? Math.min(1, this.done / this.length) : 0; }
  get gripping() { return this.state === 'panic'; }
  get locked() { return this.state === 'warn' || this.state === 'panic' || this.state === 'turn'; }

  // Beaten some other way (an encounter with no fight in it): straight to the reveal.
  solve(entry, time) { this.clear(); this.entry = entry; this.opts = { time }; this.plan = []; this.to('turn'); this.tension = 1; }
  // Which way along the finger is this fight? (y, or x for a sideways one)
  along(f) { return this.opts && this.opts.axis === 'x' ? f.x : f.y; }

  // Found it. The finger that found it is the finger that holds on.
  accuse() { if (this.state !== 'search' && !(this.state === 'settle' || this.state === 'tension')) return false; if (this.state === 'tension') { this.linear = Math.max(this.linear, 0.75); return true; } this.to('tension'); this.on.tension(); return true; }
  // Nothing is going on, as far as anyone can tell.
  get still() { return this.state === 'calm' || this.state === 'search'; }

  // finger: {down, y} y in screens. moving: the player is dragging the feed.
  update(dt, finger, moving) {
    if (this.state === 'calm' || this.state === 'search') return;
    this.t += dt;
    const s = cfg.stay;
    switch (this.state) {
      case 'settle':
        if (moving) this.t = 0;
        else if (this.t >= s.settleTime) { this.to('tension'); this.on.tension(); }
        break;
      case 'tension': {
        const full = this.opts.hunt ? cfg.search.tension : s.tensionTime + (this.opts.first ? s.firstPostBonus : 0);
        if (moving && !this.opts.hunt) this.linear = Math.max(0, this.linear - dt / full * 1.5);
        else this.linear = Math.min(1, this.linear + dt / full);
        this.tension = Math.pow(this.linear, s.tensionEase);
        if (this.linear >= 1) { this.to('warn'); this.on.warn(); }
        break;
      }
      case 'warn':
        if (moving) this.t = 0;                              // leaving right now? go on then
        else if (this.t >= s.warnTime) this.startPanic(finger);
        break;
      case 'panic': this.updatePanic(dt, finger); break;
      case 'turn':
        this.r = Math.min(1, this.t / (this.opts.time || cfg.reveal.time)); this.tension = Math.max(0, 1 - this.r * 1.6);
        if (this.r >= 1) { this.to('revealed'); this.on.revealed(); }
        break;
      case 'revealed':
        this.r = 1; this.tension = Math.max(0, this.tension - dt * 1.4);
        break;
    }
  }
  to(state) { this.state = state; this.t = 0; if (state === 'tension') this.linear = 0; }

  startPanic(finger) {
    this.to('panic');
    this.fight = new Struggle(this.opts.rng, Math.min(0.45, this.opts.tries * cfg.hold.helpAfterFail), this.opts.ease, this.opts.rough || 0, this.opts.rhythm);
    this.length = this.plan.reduce((a, p) => a + p.time, 0);
    this.done = 0; this.phase = -1;
    if (finger.down) this.fight.grab(this.along(finger));
    this.on.panic();
    this.nextPhase();
  }
  nextPhase() {
    const p = this.plan[++this.phase];
    this.quiet();
    if (!p) return false;
    this.phaseT = 0;
    if (p.distraction) { this.dis = makeDistractions(p); this.on.distraction(this.dis); } if (p.lull && this.on.lull) this.on.lull(p.lull);
    return true;
  }
  updatePanic(dt, finger) {
    const p = this.plan[this.phase], f = this.fight;
    const mod = this.fuss(dt, finger, p, this.phaseT);
    // The last tug is the biggest, and winning lands right on top of it.
    const left = p.time - this.phaseT;
    if (this.phase === this.plan.length - 1) {
      const end = this.opts.end || 'tug';
      if (end === 'tug' && !f.last && left <= cfg.hold.lastTug) f.lastTug(left);
      if (end === 'snap' && !f.last && left <= 0.8) f.lastTug(left);                                     // no warning, half the length
      if (end === 'fade' && !f.fading && left <= 2.6) { f.fade(2.2); this.quiet(); if (this.on.fade) this.on.fade(); }   // it just… gives up
    }
    // The clock only runs while you're holding on.
    if (f.held) { this.phaseT += dt; this.done += dt; }
    if (f.update(dt, this.along(finger), mod)) return this.lose(f.held ? 'slipped' : 'let go', f.v);
    if (this.phaseT >= p.time && !this.nextPhase()) {
      this.tension = 1; this.to('turn'); this.on.survived();
    }
  }
  // Let the distractions meddle with the pull.
  fuss(dt, finger, p, t) {
    const f = this.fight, twisty = this.dis && this.dis.some(d => d.name === 'rewind' || d.name === 'cute'), extra = ((this.opts.pull || 1) - 1) * (twisty ? cfg.search.twist : 1), mod = { pull: (p.pull === undefined ? 1 : p.pull) * (1 + extra), help: 1, dir: p.dir || 1 }, x = finger.x || 0;
    this.wig = f.held && this.lastX !== null && this.lastX !== undefined ? Math.abs(x - this.lastX) : 0; this.lastX = f.held ? x : null;
    // Two at once: the strongest tug counts, not both stacked, or it stops being fair.
    let hard = 1, soft = 1; if (this.dis) for (const d of this.dis) {
      const m = { pull: 1, help: 1, dir: 1 }; d.update(dt, { held: f.held, y: f.y, t, time: p.time, grabs: f.grabs, wig: this.wig }, m);
      hard = Math.max(hard, m.pull); soft = Math.min(soft, m.pull); mod.help = Math.max(mod.help, m.help); mod.slip = Math.max(mod.slip || 1, m.slip || 1); mod.add = (mod.add || 0) + (m.add || 0); if (m.dir < 0) mod.dir = -mod.dir;
    } mod.pull *= hard * soft;
    f.turn(mod.dir); return mod;
  }
  press(y, x) { if (this.state === 'panic') this.fight.grab(this.along({ x, y })); }
  // speed: screens/s upward, travel: screens upward for that finger.
  lift(speed, travel) {
    if (this.state !== 'panic') return;
    this.fight.release();
    const d = this.fight.dir; if (speed * d > cfg.scroll.flickVelocity && travel * d > 0.03) this.lose('swiped', speed * d);
  }
  poke(what) { return !!this.dis && this.dis.some(d => d.poke && d.poke(what)); }
  quiet() { if (this.dis) { this.dis = null; this.on.distraction([]); } }
  lose(how, v) {
    this.way = this.fight.dir; this.quiet();
    this.state = 'lost'; this.t = 0;
    this.on.lost(how, v);
  }
  // Phone went to sleep, app was backgrounded: take a breath, start over.
  interrupt() {
    if (!this.entry || !this.entry.live) return;
    const e = this.entry, p = this.plan, o = this.opts;
    this.arrive(e, p, o); this.on.reset();
  }
}
