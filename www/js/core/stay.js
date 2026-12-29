// What happens while you look at one post:
//   calm → settle → tension → warn → panic → glitch → revealed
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
    this.entry = null; this.plan = null; this.fight = null; this.done = 0; this.phase = -1; this.word = 0;
  }
  // A post has come to rest.
  arrive(entry, plan, opts) {
    this.clear();
    this.entry = entry;
    if (!entry.live) return;
    this.plan = plan; this.opts = opts;
    this.state = 'settle';
  }
  // 0..1, how close this panic is to breaking
  get progress() { return this.state === 'panic' ? Math.min(1, this.done / this.length) : 0; }
  get gripping() { return this.state === 'panic'; }
  get locked() { return this.state === 'warn' || this.state === 'panic' || this.state === 'glitch'; }

  // finger: {down, y} y in screens. moving: the player is dragging the feed.
  update(dt, finger, moving) {
    if (this.state === 'calm') return;
    this.t += dt;
    const s = cfg.stay;
    switch (this.state) {
      case 'settle':
        if (moving) this.t = 0;
        else if (this.t >= s.settleTime) { this.to('tension'); this.on.tension(); }
        break;
      case 'tension': {
        const full = s.tensionTime + (this.opts.first ? s.firstPostBonus : 0);
        if (moving) this.linear = Math.max(0, this.linear - dt / full * 1.5);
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
      case 'glitch':
        if (this.t >= cfg.reveal.glitchTime) { this.to('revealed'); this.on.revealed(); }
        break;
      case 'revealed':
        this.word = Math.min(1, this.t / cfg.reveal.wordTime);
        this.tension = Math.max(0, this.tension - dt * 1.4);
        break;
    }
  }
  to(state) { this.state = state; this.t = 0; if (state === 'tension') this.linear = 0; }

  startPanic(finger) {
    this.to('panic');
    this.fight = new Struggle(this.opts.rng, Math.min(0.45, this.opts.tries * cfg.hold.helpAfterFail), this.opts.ease);
    this.length = this.plan.reduce((a, p) => a + p.time, 0);
    this.done = 0; this.phase = -1;
    if (finger.down) this.fight.grab(finger.y);
    this.on.panic();
    this.nextPhase();
  }
  nextPhase() {
    const p = this.plan[++this.phase];
    this.quiet();
    if (!p) return false;
    this.phaseT = 0;
    if (p.distraction) { this.dis = makeDistractions(p); this.on.distraction(this.dis); }
    return true;
  }
  updatePanic(dt, finger) {
    const p = this.plan[this.phase], f = this.fight;
    const mod = { pull: p.pull === undefined ? 1 : p.pull, help: 1 };
    if (this.dis) for (const d of this.dis) d.update(dt, { held: f.held, y: f.y, t: this.phaseT, time: p.time }, mod);
    // The last tug is the biggest, and winning lands right on top of it.
    const left = p.time - this.phaseT;
    if (this.phase === this.plan.length - 1 && !f.last && left <= cfg.hold.lastTug) f.lastTug(left);
    // The clock only runs while you're holding on.
    if (f.held) { this.phaseT += dt; this.done += dt; }
    if (f.update(dt, finger.y, mod)) return this.lose(f.held ? 'slipped' : 'let go', f.v);
    if (this.phaseT >= p.time && !this.nextPhase()) {
      this.tension = 1; this.to('glitch'); this.on.survived();
    }
  }
  press(y) { if (this.state === 'panic') this.fight.grab(y); }
  // speed: screens/s upward, travel: screens upward for that finger.
  lift(speed, travel) {
    if (this.state !== 'panic') return;
    this.fight.release();
    if (speed > cfg.scroll.flickVelocity && travel > 0.03) this.lose('swiped', speed);
  }
  poke(what) { return !!this.dis && this.dis.some(d => d.poke && d.poke(what)); }
  quiet() { if (this.dis) { this.dis = null; this.on.distraction([]); } }
  lose(how, v) {
    this.quiet();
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
