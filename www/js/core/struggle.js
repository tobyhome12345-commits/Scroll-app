// The tug of war. y is how far the post has been dragged off screen
// (0 = home, 1 = gone, positive = up and away).
import { cfg } from '../config.js';

export class Struggle {
  constructor(rng, help = 0, ease = 1, rough = 0) {
    this.rough = rough;          // 0..1, how unpredictable the tugs are
    this.ease = ease; this.touched = false;   // softer until you first grab it (for lesson one)
    this.age = 0; this.dir = 1; this.grabs = 0;   // dir: 1 = the feed pulls up, -1 = it pulls down
    this.rng = rng;
    this.y = 0; this.v = 0;
    this.anchor = 0;             // where the finger is asking the post to be
    this.held = false;
    this.lastFinger = 0;
    this.help = help;            // 0..1, softer pull after failed tries
    this.waveT = 0; this.waveLen = 1.4; this.wavePeak = 0.75; this.waves = 0;
    this.pull = 0;               // current pull, for sound/vibration/visuals
    this.freeTime = 0; this.heldTime = 0;
  }
  // Turn the pull upside down. Everything below thinks "positive = away".
  turn(dir) { if (dir === this.dir) return; this.dir = dir; this.y = -this.y; this.v = -this.v; this.anchor = -this.anchor; this.lastFinger = 1 - this.lastFinger; this.caught = 0; }
  side(fingerY) { return this.dir > 0 ? fingerY : 1 - fingerY; }
  grab(fingerY) {
    fingerY = this.side(fingerY); this.grabs++;
    // Catch the post where it is; a good catch kills most of its speed.
    this.caught = this.y;                    // how deep the catch was, for sound and buzz
    this.anchor = Math.max(0, this.y - cfg.hold.catchBack); this.v *= 0.2;
    this.touched = true;
    this.held = true; this.lastFinger = fingerY; this.freeTime = 0;
  }
  release() { this.held = false; }

  // One long lean that peaks exactly when the time runs out.
  lastTug(secs) { this.last = true; this.waveT = 0; this.waveLen = secs / 0.55 + 0.05; this.wavePeak = cfg.hold.lastPeak; }

  // One breath in, one tug. Returns 0..~1.1
  wave(dt) {
    const h = cfg.hold;
    this.waveT += dt;
    if (this.waveT >= this.waveLen) {
      this.waveT = 0; this.waves++;
      this.waveLen = this.rng.range(h.waveMin, h.waveMax);
      this.wavePeak = this.waves % 3 === 2 ? 1.08 : this.rng.range(0.72, 0.95); // every third one is mean
      if (this.rough) this.surprise(h);
    }
    const p = this.waveT / this.waveLen;
    // Slow lean, sharp yank, quick let-go.
    const shape = p < 0.55 ? Math.pow(p / 0.55, 2.4) : Math.pow(1 - (p - 0.55) / 0.45, 1.5);
    return h.waveRest + (this.wavePeak - h.waveRest) * shape;
  }

  // Harder modes: no rhythm to learn. Long waits, sudden doubles, big ones out of turn.
  surprise(h) {
    const r = this.rough, q = this.rng.next(); if (q > r) return;
    if (q < r * 0.34) { this.waveLen = h.waveMin * 0.62; this.wavePeak = this.rng.range(0.9, 1.12); }
    else if (q < r * 0.67) { this.waveLen = h.waveMax * this.rng.range(1.05, 1.3); this.wavePeak = this.rng.range(1.0, 1.16); }
    else this.wavePeak = this.rng.range(0.5, 1.14);
  }

  // fingerY in screens (0 top .. 1 bottom), mod = what the distraction does.
  update(dt, fingerY, mod) {
    const h = cfg.hold; fingerY = this.side(fingerY);
    this.age += dt;
    // The first tug of every panic leans in rather than snapping.
    const lean = Math.min(1, 0.45 + this.age / Math.max(0.01, h.leanIn));
    const wave = this.wave(dt) * h.pullStrength * (1 - this.help) * lean;
    this.pull = wave * mod.pull + (mod.add || 0) * h.pullStrength * (1 - this.help) * lean;
    const steps = Math.max(1, Math.ceil(dt / 0.008)), d = dt / steps;
    if (this.held) {
      this.heldTime += dt;
      const up = this.lastFinger - fingerY;       // finger moved up by this much
      this.lastFinger = fingerY;
      this.anchor += up > 0 ? up * mod.help : up;
      this.anchor += h.slipSpeed * (mod.slip || 1) * Math.min(h.slipCap, Math.max(0, this.pull - h.gripLimit)) * dt;
      this.anchor = Math.max(-0.14, this.anchor);
      const goal = this.anchor + h.strain * this.pull, w = h.gripStiffness;
      for (let i = 0; i < steps; i++) {
        this.v += (w * w * (goal - this.y) - 2 * h.gripDamping * w * this.v) * d;
        this.y += this.v * d;
      }
    } else {
      this.freeTime += dt;
      const a = (this.touched ? 1 : this.ease * h.untouched * lean) * (1 - this.help) * h.freeFall * Math.max(this.pull, 0.6 * h.pullStrength);
      for (let i = 0; i < steps; i++) {
        // The last stretch turns to treacle: just enough for a clutch save.
        const edge = Math.max(0, Math.min(1, (this.y / h.loseAt - 0.45) / 0.45)), drag = 0.8 + 9 * h.mercy * edge;
        this.v += (a - drag * this.v) * d; this.y += this.v * d;
      }
    }
    return this.y >= h.loseAt;
  }
  // 0..1, how close to losing it you are
  get danger() { return Math.max(0, Math.min(1, (this.y / cfg.hold.loseAt - 0.45) / 0.45)); }
  // What the screen shows: pushing below home is rubbery.
  get shown() { return this.dir * (this.y < 0 ? this.y * cfg.hold.pushRubber : this.y); }
}
