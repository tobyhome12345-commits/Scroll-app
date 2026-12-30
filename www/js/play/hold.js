// Something in the picture can't be true. Press it, hold it, and hang on.
// (The tug of war itself lives in core/stay.js; this is just the finding.)
import { cfg } from '../config.js';
import { hit } from '../core/hunt.js';
import { Play } from './base.js';

export class Hold extends Play {
  get st() { return this.G.stay; }
  begin() { this.post = this.F.post(this.e); }
  holds(x, y, t) { return !(t && t.closest && t.closest('.label, .date, .why')); }
  judge(x, y) {
    const p = this.post; if (hit(p.spots, x, y) && this.st.accuse()) { this.got = true; return { ok: true, why: p.why }; }
    return (p.odd || []).find(o => hit([o.at], x, y)) || {};
  }
  frame() {
    // Easy: stare at it for long enough and it gives itself away.
    if (this.easy && !this.got && this.stuck > cfg.play.hintTwo * 1.7 && this.st.accuse()) { this.got = true; this.G.toast(this.post.why || 'there!', 2000); }
  }
  get nudge() { return (this.post || {}).hint || this.enc.hint1; }
  // In a fight, the tip goes at the bottom, out of the way.
  get low() { return this.st.state === 'panic'; }
  tip() {
    // (The very first one teaches you how, so nobody's left staring at it on any difficulty.)
    const s = this.st; if (s.state === 'search') return this.enc.first && this.stuck > cfg.play.hintOne * 1.6 ? this.nudge : super.tip();
    if (!this.enc.first || this.F.run) return s.state === 'panic' && this.enc.fight.axis === 'x' && this.easy && !s.fight.held ? 'Put your finger back!' : ''; const f = s.fight;
    if (s.state === 'tension') return 'Got it! Don’t let go…'; if (s.state === 'warn') return 'Here it comes…';
    if (s.state === 'panic') return !f.held ? 'Finger back on! Quick!' : f.y > 0.15 ? 'It’s slipping! Push it back down!' : s.phase > 0 ? 'Don’t believe it. Keep holding!' : 'It wants to scroll away. Hold it still!'; return '';
  }
}

// The very first one: there's only one thing to press.
export class Tag extends Play {
  constructor(...a) { super(...a); }
  begin() { this.c.date.classList.add('big'); }
  holds() { return !this.done; }
  judge(x, y, t) { if (t && t.closest && t.closest('.date')) { this.got = true; this.fin = 0.35; return { ok: true }; } return { say: 'that’s fine. look at the date', free: true }; }
  frame(dt) { if (this.fin) { this.fin -= dt; if (this.fin <= 0) { this.fin = 0; this.win([90, 700]); } } }
  end() { this.c.date.classList.remove('big'); super.end(); }
}
