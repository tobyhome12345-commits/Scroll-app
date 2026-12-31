// The feed, turning up where nobody asked it to. Only now and then, only where
// there's nothing to read, and it always gets out of the way.
import { lerp, clamp01, rnd } from '../art/ink.js';
import { feedling, hooks } from '../art/creature.js';
import { Sheet } from './sheet.js';
import { Toy } from './toy.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
const S = Math.sin, BAD = [0, 0, 0.35, 0.72, 1], lim = (v, m) => Math.max(-m, Math.min(m, v));
const paws = (P, x, y, a, s = 0.4) => { for (const d of [-1, 1]) P.at(x + d * a, y, s, d * -0.2, () => { P.oval(0, 0, 25, 19, P.C.t('gold', -0.1), { ink: 3.4, shade: 3 }); for (const b of [-9, 0, 9]) P.stroke([b, 2, b, 15], 2.8); }); };

// Hold a post half way up and don't move. There's something hanging on behind it, upside down.
export class Dangle {
  constructor(game) { this.G = game; this.rest = 14; this.held = 0; this.up = 0; this.n = 0; }
  gone() { if (this.s) { this.s.end(); this.s = null; } this.up = 0; this.out = 0; }
  frame(dt) {
    const G = this.G, sc = G.scroller, f = sc.grab && sc.grab.f, lo = Math.floor(sc.pos), d = sc.pos - lo, v = Math.abs(sc.pos - (this.was || 0)) / Math.max(dt, 0.001), act = (G.entry && G.entry.act) || 0, fine = sc.mode === 'drag' && sc.flip === 1 && !!f && d > 0.12 && d < 0.66 && act > 0; this.was = sc.pos; this.rest -= dt;
    this.held = fine && v < 0.22 ? this.held + dt : fine && this.s && v < 1.3 ? this.held : 0;
    if (!this.s) { if (this.held < 0.5 || this.rest > 0) return; const c = G.cardFor(lo); this.s = new Sheet(c.el, 170, 118, { fps: 14, k: 2, cls: 'dangle' }); this.x = f.x < G.W * 0.5 ? 292 : 108; this.s.move(this.x - 85, 0); this.act = act; this.card = c; this.t = 0; this.n++; sound.squeak(false); haptics.tick(0.3); }
    this.t += dt; const stay = this.held > 0; this.up += ((stay ? 1 : 0) - this.up) * Math.min(1, dt * (stay ? 9 : 22)); if (!stay && (this.up < 0.06 || sc.mode === 'idle')) { this.gone(); this.rest = 24 + rnd(this.n * 7) * 26; return; }
    if (f) this.look = [lim((f.x / G.W * 400 - this.x) / 18, 9), lim((f.y - (1 - d) * G.H) / 24, 8)]; const L = this.look, a = this.act, sulk = this.t > 4.2; this.turn = lerp(this.turn || 0, sulk ? 1 : 0, Math.min(1, dt * 7));
    this.s.draw(dt, (P, t) => {
      P.still = G.calm; const k = Math.round(this.up * 6) / 6, w = Math.cos(this.turn * Math.PI), s = 0.7, sw = G.calm ? 0 : S(Math.floor(t * 8) / 8 * 2.2) * 0.05; if (a > 3) P.dark([20, 0, 150, 0, 120, 60 * k, 50, 60 * k], 0.35);
      P.at(85, lerp(-112, -21, k), [s * Math.max(0.14, Math.abs(w)), -s], sw, () => feedling(P, 0, 0, 1, { t: G.calm ? 1 : t, bad: BAD[a], dead: a > 3 ? 1 : 0, look: [L[0], -L[1]], eyes: S(t * 1.7) > 0.96 ? 0 : 1, noArms: true, back: w < 0 }));
      if (a > 2) for (const e of [-1, 1]) P.at(85 + e * 62, 9, 0.62, 0, () => hooks(P, 0, e, k, t)); else paws(P, 85, lerp(-16, 14, k), 62);
    });
  }
}

// Looking over the top of a menu, to see what you're picking.
export class Snoop extends Toy {
  constructor(act = 0) {
    super(120, 74, { over: [14, 8, 0, 8], fps: 16, k: 2.6, cls: 'snoop' }); this.act = act; this.up = 0; this.wait = 2.6; this.quiet = 0; this.look = [0, 6]; this.turn = 0; this.n = 0; this.c.style.pointerEvents = 'none';
    const see = e => { if (this.seen && !this.box.isConnected) { for (const t of ['pointerdown', 'pointermove']) window.removeEventListener(t, see, true); return; } const [x, y] = this.at(e); this.look = [lim((x - 60) / 20, 9), lim((y - 30) / 30, 8)]; this.quiet = 0; if (this.sulk && this.up > 0.5) { this.sulk = false; } if (e.type === 'pointerdown' && y < 80 && Math.abs(x - 60) < 70 && this.up > 0.4) { this.wait = 1.8 + ++this.n; sound.prod('mo', this.n); haptics.tick(0.4); } }; for (const t of ['pointerdown', 'pointermove']) window.addEventListener(t, see, true);
  }
  move(dt) {
    this.wait -= dt; const on = this.wait <= 0; if (on) this.quiet += dt; if (this.quiet > 7) this.sulk = true; if (this.quiet > 11.5) { this.quiet = 0; this.sulk = false; this.wait = 16; if (!this.calm) sound.squeak(true); }
    const was = this.up; this.up += ((on ? 1 : 0) - this.up) * Math.min(1, dt * (on ? 6 : 18)); if (this.calm) this.up = on ? 1 : 0; this.turn += ((this.sulk ? 1 : 0) - this.turn) * Math.min(1, dt * 7); return this.up > 0.01 || was > 0.01;
  }
  paint(P, t, q) {
    const k = Math.round(this.up * 7) / 7, a = this.act, w = Math.cos(this.turn * Math.PI); if (k <= 0) return;
    P.at(60, lerp(190, 112, k), [0.74 * Math.max(0.14, Math.abs(w)), 0.74], P.still ? 0 : S(q * 1.5) * 0.04, () => feedling(P, 0, 0, 1, { t: P.still ? 1 : t, bad: BAD[a], dead: a > 3 ? 1 : 0, look: this.look, eyes: S(t * 1.3) > 0.97 ? 0 : 1, noArms: true, back: w < 0 }));
  }
}
