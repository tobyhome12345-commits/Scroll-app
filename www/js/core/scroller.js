// Where the feed is, as one number: pos 3.0 = post 3 fills the screen,
// 3.5 = halfway to post 4. One gesture can move at most one post.
import { cfg } from '../config.js';
import { releaseVelocity } from './touch.js';

// Pure decision: which way does this gesture go? (-1 back, 0 stay, +1 next)
// travel and speed are in screens, positive = towards the next post.
export function decide(travel, speed, c = cfg.scroll) {
  if (Math.abs(speed) >= c.flickVelocity) {
    if (Math.sign(speed) !== Math.sign(travel)) return 0;         // changed their mind
    if (Math.abs(travel) >= c.flickMinTravel) return Math.sign(travel);
  }
  return Math.abs(travel) >= c.dragCommit ? Math.sign(travel) : 0;
}

export class Scroller {
  constructor(hooks) {
    this.hooks = hooks;           // canGo(i), target(i, from), land(i), dragStart()
    this.pos = 0; this.index = 0; this.vel = 0;
    this.mode = 'idle';           // idle | drag | snap | held (someone else is driving)
    this.height = 800;
    this.grab = null; this.snap = null; this.landed = true; this.locked = false;
  }
  get offset() { return this.pos - this.index; }
  get moving() { return this.mode === 'drag' || this.mode === 'snap' || this.mode === 'free' && (!!this.grab && this.grab.moved || Math.abs(this.free.v) > 0.04); }

  jump(i) { this.free = null; this.index = i; this.pos = i; this.vel = 0; this.mode = 'idle'; this.grab = null; this.landed = true; }

  // Rolling: no snapping, the feed just turns under the thumb like a wheel.
  // Between two posts only. flip = -1: the next post is above, not below.
  roll(lo, hi, flip = 1) { this.free = { lo, hi, flip, v: 0 }; this.mode = 'free'; this.grab = null; this.snap = null; this.locked = false; }
  unroll(i) { const v = this.free ? this.free.v : 0; if (this.free) this.free.done = true; this.grab = null; this.index = i; this.mode = 'idle'; this.go(i, v); this.landed = false; }
  get flip() { return this.free ? this.free.flip : 1; }

  // ── finger ───────────────────────────────────────────
  down(f) {
    const g = this.grab = { f, y: f.y, x: f.x, moved: false, base: 0 };
    // Catch it while it's still sliding and it stops right there, under your thumb.
    if (this.mode === 'snap' && !this.locked && Math.abs(this.pos - this.index) > 0.03) { g.moved = true; g.base = this.pos; this.mode = 'drag'; this.snap = null; this.hooks.dragStart(); }
  }

  // Should this other finger take over? Only if the first one is just resting.
  wants(f) {
    const dy = Math.abs(f.y - f.y0);
    return this.mode !== 'held' && !this.locked && !(this.grab && this.grab.moved) && dy > cfg.scroll.touchSlop && dy > Math.abs(f.x - f.x0) * 0.6;
  }
  // It has already moved, so it starts dragging right away. (If it had to
  // begin again, two fingers swiping together would swap forever.)
  take(f) { this.down(f); this.grab.y = f.y - Math.sign(f.y - f.y0) * (cfg.scroll.touchSlop + 1); this.move(f); }

  // Whoever is still touching starts a fresh gesture from here.
  regrab(f) { this.grab = f ? { f, y: f.y, x: f.x, moved: false, base: 0 } : null; }

  move(f) {
    const g = this.grab;
    if (!g || g.f !== f || this.mode === 'held') return;
    if (this.locked) { g.y = f.y; g.x = f.x; g.moved = false; return; }
    if (this.mode === 'free') {
      const F = this.free; if (!g.moved) { if (Math.abs(f.y - g.y) <= 4) return; g.moved = true; g.base = this.pos; g.y = f.y; }
      let p = g.base - (f.y - g.y) / this.height * F.flip; if (p < F.lo) p = F.lo - soft(F.lo - p, 0.3); if (p > F.hi) p = F.hi + soft(p - F.hi, 0.3); this.pos = p; this.pass(); return;
    }
    if (!g.moved) {
      const dy = f.y - g.y, dx = f.x - g.x, slop = cfg.scroll.touchSlop;
      if (Math.abs(dy) <= slop || Math.abs(dy) < Math.abs(dx) * 0.6) return;
      // Take over from wherever the post is right now, minus the slop, so
      // nothing jumps under the finger.
      g.moved = true;
      g.y += Math.sign(dy) * slop;
      g.base = this.pos;
      this.mode = 'drag'; this.snap = null;
      this.hooks.dragStart();
    }
    let p = g.base - (f.y - g.y) / this.height;
    const lo = this.hooks.canGo(this.index - 1) ? this.index - 1 : this.index;
    const hi = this.hooks.canGo(this.index + 1) ? this.index + 1 : this.index;
    const r = cfg.scroll.edgeRubber;
    if (p < lo) p = lo === this.index ? lo - soft(lo - p, r) : lo;
    if (p > hi) p = hi === this.index ? hi + soft(p - hi, r) : hi;
    this.pos = p;
  }

  pass() { const i = Math.max(this.free.lo, Math.min(this.free.hi, Math.round(this.pos))); if (i !== this.index) { this.index = i; if (this.hooks.pass) this.hooks.pass(i); } }

  up(f, cancelled) {
    const g = this.grab;
    if (!g || g.f !== f) return 0;
    this.grab = null;
    if (this.mode === 'free') { if (g.moved && !cancelled) this.free.v = Math.max(-3.5, Math.min(3.5, -releaseVelocity(f) / this.height * this.free.flip)); return 0; }
    if (!g.moved || this.mode === 'held') return 0;
    const speed = cancelled ? 0 : -releaseVelocity(f) / this.height;
    // Direction comes from what the finger did, not from where the post is,
    // so grabbing a post mid-snap can't throw you backwards.
    const travel = (g.y - f.y) / this.height;
    let dir = cancelled ? 0 : decide(travel, speed);
    if (dir && !this.hooks.canGo(this.index + dir)) dir = 0;
    this.go(this.index + dir, speed);
    return dir;
  }

  // ── snapping ─────────────────────────────────────────
  go(i, speed = 0) {
    const from = this.index;
    this.index = i;
    const w = cfg.scroll.snapSpeed, x = this.pos - i;
    // Never faster than the spring can absorb: no bounce past the post.
    let v = speed;
    if (x < 0) v = Math.max(-1, Math.min(v, -w * x)); else v = Math.min(1, Math.max(v, -w * x));
    this.snap = { t: 0, x, b: v + w * x, w };
    this.mode = 'snap'; this.landed = false;
    if (i !== from) this.hooks.target(i, from);
  }

  update(dt) {
    if (this.mode === 'free') {
      const F = this.free; if (this.grab && this.grab.moved) { F.v = 0; return; } this.pos += F.v * dt; F.v *= Math.exp(-cfg.play.glide * dt);
      if (this.pos < F.lo) { this.pos += (F.lo - this.pos) * Math.min(1, dt * 14); F.v = 0; } if (this.pos > F.hi) { this.pos += (F.hi - this.pos) * Math.min(1, dt * 14); F.v = 0; } this.pass(); return;
    }
    if (this.mode !== 'snap') return;
    const s = this.snap; s.t += dt;
    // Critically damped spring, solved exactly: same path at any frame rate.
    const e = Math.exp(-s.w * s.t), x = (s.x + s.b * s.t) * e;
    this.pos = this.index + x;
    if (!this.landed && Math.abs(x) < 0.02) { this.landed = true; this.hooks.land(this.index); }
    if (Math.abs(x) < 0.0006) { this.pos = this.index; this.mode = 'idle'; this.snap = null; if (this.free && this.free.done) this.free = null; }
  }
}

function soft(d, r) { return (d * r) / (1 + d * 2.2); }
