// Each distraction changes the pull its own way. How they LOOK is in
// ui/distractview.js; how they FEEL is here.
//   mod.pull = strength of the tug, mod.help = how much an upward finger is
//   exaggerated, mod.add = extra tug on top, mod.slip = how slippery the post
//   gets when the pull beats your grip, mod.dir = -1 to pull down instead of up
import { cfg } from '../config.js';

const kinds = {
  // Hides the post and goes quiet so you think it's over. Then yanks.
  // Answer: keep holding, even though nothing seems to be happening.
  loading: class {
    constructor() { this.bar = 0; this.surge = 0; }
    update(dt, s, mod) {
      const c = cfg.distract, cycle = s.time / 2;           // two lulls, two yanks
      const p = (s.t % cycle) / cycle;
      const target = p < 0.6 ? 0 : 1;
      this.surge += (target - this.surge) * Math.min(1, dt * 7);
      mod.pull *= c.loadingCalm + (c.loadingSurge - c.loadingCalm) * this.surge;
      // The bar races to 99% and then falls back. Of course it does.
      const goal = p < 0.6 ? 0.99 * (1 - Math.pow(1 - p / 0.6, 3)) : Math.max(0.12, 0.99 - (p - 0.6) * 2.6);
      this.bar += (goal - this.bar) * Math.min(1, dt * 9);
      this.lull = p < 0.6;
    }
  },
  // "Nothing to see here, swipe up!" Gentle pull, but it "helps" any upward
  // movement, and touching the prompt makes it louder and stronger.
  // Answer: ignore it. Keep still, don't touch it.
  notice: class {
    constructor() { this.anger = 0; this.pokes = 0; this.t = 0; this.hop = 0; }
    update(dt, s, mod) {
      const c = cfg.distract;
      this.anger = Math.max(0, this.anger - dt / 2.2);
      this.t += dt * (1 + 0.5 * Math.min(1, s.t / s.time));        // hops speed up as it gets desperate
      const beat = (this.t / 0.72) % 1; this.hops = Math.floor(this.t / 0.72);
      this.hop = Math.pow(Math.max(0, Math.sin(beat * Math.PI)), 3); // 0 on the ground, 1 at the top
      this.push = Math.min(1, s.t / s.time);
      mod.add = (mod.add || 0) + c.noticeHop * this.hop * (0.6 + 0.4 * this.push);
      mod.pull *= c.noticePull + (c.noticeTouched - c.noticePull) * Math.min(1, this.anger);
      mod.help = c.noticeHelp;
    }
    poke(what) { if (what !== 'notice') return false; this.anger = Math.min(1.4, this.anger + 1); this.pokes++; return true; }
  },
  // Something adorable peeks up from below while the pull gets too strong to
  // simply hold. Answer: drag down, push it back.
  cute: class {
    constructor() { this.peek = 0; this.sad = 0; }
    update(dt, s, mod) {
      const c = cfg.distract;
      const grow = Math.min(1, s.t / 1.6);
      mod.pull *= 0.75 + (c.cutePull - 0.75) * grow;
      mod.slip = Math.max(mod.slip || 1, 1 + (c.cuteSlip - 1) * grow);
      this.peek += (c.cutePeek * grow - this.peek) * Math.min(1, dt * 4);
      this.sad += ((s.held && s.y < 0.02 ? 1 : 0) - this.sad) * Math.min(1, dt * 5);
    }
  },
  // Two mittens clamp onto your finger and "help". The longer you let them
  // hold on, the harder they pull. Answer: lift off for a moment, grab again.
  hands: class {
    constructor() { this.grip = 0; this.flop = 0; this.grabs = -1; this.shakes = 0; }
    update(dt, s, mod) {
      const c = cfg.distract; if (this.grabs < 0) this.grabs = s.grabs;
      if (s.grabs !== this.grabs) { this.grabs = s.grabs; if (this.grip > 0.25) { this.flop = 1; this.shakes++; } this.grip = 0; }
      this.flop = Math.max(0, this.flop - dt * 1.6);
      if (!s.held) this.grip = Math.max(0, this.grip - dt * 5); else if (s.t > 0.7 && this.flop < 0.3) this.grip = Math.min(1, this.grip + dt / c.handsTime);
      const g = Math.max(0, (this.grip - 0.3) / 0.7); mod.pull *= 0.7 + (c.handsPull - 0.7) * g; mod.slip = Math.max(mod.slip || 1, 1 + (c.handsSlip - 1) * g);
      this.alarm = this.grip;
    }
  },
  // "Did you miss this one?" Drags you BACK, so the post leaves downwards.
  // Answer: everything's upside down. Push up.
  rewind: class {
    constructor() { this.k = 0; }
    update(dt, s, mod) {
      const c = cfg.distract, on = s.t > 0.9 && s.time - s.t > 0.25; this.k += ((on ? 1 : 0) - this.k) * Math.min(1, dt * 3);
      if (on) { mod.dir = -1; mod.pull *= 0.5 + (c.rewindPull - 0.5) * this.k; mod.slip = Math.max(mod.slip || 1, 1 + (c.rewindSlip - 1) * this.k); } else mod.pull *= 0.3;
      this.alarm = on ? 0.6 : 0;
    }
  },
  // A lullaby. The eyelids slide shut and your grip goes soft.
  // Answer: wiggle your finger to stay awake.
  sleepy: class {
    constructor() { this.lids = 0; this.woke = 0; this.wigs = 0; }
    update(dt, s, mod) {
      const c = cfg.distract, was = this.lids; this.lids = Math.min(1, this.lids + dt / c.sleepyTime * (s.held ? 1 : 1.3) * (s.t < 0.4 ? 0.3 : 1));
      if (s.wig > 0.002) { this.lids = Math.max(0, this.lids - Math.min(0.09, s.wig * c.sleepyWake)); this.wigs += s.wig; }
      this.woke += ((was - this.lids > 0.004 ? 1 : 0) - this.woke) * Math.min(1, dt * 8);
      const g = Math.max(0, (this.lids - 0.5) / 0.5); mod.pull *= 0.45 + (c.sleepyPull - 0.45) * g; mod.slip = Math.max(mod.slip || 1, 1 + 4 * g);
      this.alarm = this.lids;
    }
  },
};

// A phase names one distraction, or a list to run them on top of each other.
export function makeDistractions(plan) {
  return [].concat(plan.distraction || []).map((name, i) => {
    const d = new kinds[name]();
    d.name = name; d.text = Array.isArray(plan.distraction) ? (plan.texts || [])[i] : plan.text;
    return d;
  });
}
export const distractionNames = Object.keys(kinds);
