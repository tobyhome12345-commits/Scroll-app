// One encounter that isn't a tug of war. The game hands it fingers, frames and
// presses; it says when you've won, slipped up or got away.
//
//   begin()          the post has come to rest
//   again()          …you had a look at something else, and came back. It's all still there
//   frame(dt)        every frame
//   down/move/up(f)  a finger. Return true from down() to keep that finger;
//                    otherwise the feed scrolls with it as usual
//   look(v)          tell the picture what's going on (v.paint = draw on top)
//   show(dt)         you scrolled past it once, and the story needs it: do it for them, bit by bit
//   holds(x, y, el)  may you press and hold here?   judge(x, y, el)  …and was that it?
import { cfg, rank } from '../config.js';
import { Rng } from '../core/rng.js';
import { save } from '../save.js';
import { music } from '../music/index.js';

export const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

export class Play {
  constructor(G, e, enc, c) {
    this.G = G; this.e = e; this.enc = enc; this.c = c; this.F = G.feed; this.R = cfg[e.mode]; this.easy = e.mode === 'easy'; this.level = rank(e.mode);
    const st = this.F.state[enc.id]; this.tries = st.tries; this.help = Math.min(0.6, st.tries * cfg.play.help); this.t = 0; this.stuck = 0; this.done = false; this.kids = [];
    let h = this.F.run * 31 + st.turn * 7 + this.F.falls * 13; for (const ch of enc.id) h = (h * 33 + ch.charCodeAt(0)) % 99991; this.rng = new Rng(h + 1); this.isNew = !save.progress().learned[enc.twist || enc.type];
  }
  get W() { return this.G.W; }
  get H() { return this.G.H; }
  get here() { return this.G.scroller.index === this.c.index && !this.G.scroller.moving; }
  // A second go is shorter than the first: you've done some of it already.
  less(n, least = 1) { return Math.max(least, n - this.tries); }
  // You've got hold of it: now the band joins in. (Never before. That would give it away.)
  band(kind) { if (this.mus) return; this.mus = kind; music.panic(kind); }
  begin() {}
  again() {}
  frame() {}
  look() {}
  show() {}
  down() { return false; }
  move() {}
  up() {}
  holds() { return false; }
  judge() { return null; }
  // true = you can't scroll away. (Something you've been past once, being shown to you: a few seconds, that's all.)
  get locked() { return !!this.e.told && !this.e.practice && !this.done && this.here && this.t < 8; }
  get busy() { return false; }       // true = redraw the picture often
  // Where a finger is on the picture (400 wide), and back again.
  at(f) { return this.G.spotAt(f.x, f.y); }
  tick(dt) { this.t += dt; if (!this.done && this.here) this.stuck += dt; this.frame(dt);
    // Watch this! (But if you want a go yourself, it's yours.)
    if (this.e.told && !this.done && this.here) { this.own = this.G.mine ? (this.own || 0) + dt : 0; if (this.own > 0.3) this.mine = 5; else if (this.mine > 0) this.mine -= dt; else this.show(dt); } }
  // Say what to do, on every difficulty, and leave it up. While you're still looking only
  // easy gets nudged. But if it's got away once, everybody gets the better clue.
  get nudge() { return this.enc.hint1; }
  get nudge2() { return this.enc.hint2; }
  tip() {
    const e = this.enc, P = cfg.play; if (this.done) return ''; if (this.e.told && !(this.mine > 0)) return e.show; if (this.nudge2 && (this.easy || this.isNew && this.level < 2) && this.stuck > P.hintTwo) return this.nudge2; const n = this.got ? '' : this.nudge; if (n && (this.tries || (this.easy || this.isNew && this.level < 2) && this.stuck > P.hintOne)) return n;
    return this.got ? '' : e.tip || '';
  }
  add(node, to = this.c.slot) { to.append(node); this.kids.push(node); return node; }
  win(grip) { if (this.done) return; this.done = true; this.G.won(this.e, grip); }
  // A slip. Costs a strike (nothing on easy). Returns false if that was the last one.
  slip(x, y, say) { return this.G.wrong({ x, y }, this.e, say ? { say } : null); }
  // It got away.
  lose(how) { if (this.done) return; this.done = true; this.G.flunk(this.e, how); }
  sweep() { for (const k of this.kids) k.remove(); this.kids = []; }
  end() { this.sweep(); }
}
