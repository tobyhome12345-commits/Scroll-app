// Each distraction changes the pull its own way. How they LOOK is in
// ui/distractview.js; how they FEEL is here.
//   mod.pull = strength of the tug, mod.help = how much an upward finger is
//   exaggerated, mod.add = extra tug on top, mod.slip = how slippery the post gets when the pull beats your grip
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
      mod.add = c.noticeHop * this.hop * (0.6 + 0.4 * this.push);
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
      mod.slip = 1 + (c.cuteSlip - 1) * grow;
      this.peek += (c.cutePeek * grow - this.peek) * Math.min(1, dt * 4);
      this.sad += ((s.held && s.y < 0.02 ? 1 : 0) - this.sad) * Math.min(1, dt * 5);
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
