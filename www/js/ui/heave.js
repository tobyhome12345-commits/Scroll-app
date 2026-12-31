// Out of strikes. Two folded-up arms reach in, get hold of the post and haul it
// away, hand over hand. (Death wish: they come from underneath, and drag you back.)
import { Sheet } from './sheet.js';
import { arm, mitten } from './distractview.js';
import { splitpin } from '../art/folds.js';
import { lerp, ease, clamp01 } from '../art/ink.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
const S = Math.sin;

export class Heave {
  constructor(game, down) { this.G = game; this.down = down; const o = game.over; this.H = o.clientHeight / (o.clientWidth / 400); this.s = new Sheet(o, 400, this.H, { fps: 30, k: 1.1, cls: 'heave' }); this.t = 0; this.go = 0; this.y = this.rest = down ? this.H + 90 : -90; this.at = this.H * (down ? 0.42 : 0.64); this.shut = 0; this.from = null; }
  frame(dt) {
    const G = this.G, H = G.haul, sc = G.scroller, sg = this.down ? 1 : -1, moving = this.down ? H && H.go : sc.moving && Math.abs(sc.pos - Math.round(sc.pos)) > 0.03 && (this.from === null || Math.abs(sc.pos - this.from) < 0.96); // (the last little bit of a swipe takes ages. They're already reaching for the next one.)
    this.t += dt;
    if (!H) { this.go += dt * 3.6; this.shut = 0; if (this.go >= 1) return this.end(); this.y = lerp(this.last, this.rest, ease(this.go)); }
    else if (moving && this.t > 0.3) { if (this.from === null) { this.from = sc.pos; this.y0 = this.y; } this.shut = 1; this.y = this.y0 + sg * Math.abs(sc.pos - this.from) * this.H; if (!this.down) this.y = Math.max(-70, this.y); this.last = this.y; }
    else { this.from = null; const reach = this.at + sg * 26 * (this.shut && !this.down ? 1 : 0); this.y += (reach - this.y) * Math.min(1, dt * (this.t < 0.75 ? 9 : 21)); const near = Math.abs(reach - this.y) < 26; if (near && !this.shut) { this.shut = 1; sound.clap(); haptics.thud(0.7, 40); } else if (!near) this.shut = 0; this.last = this.y; }
    this.s.draw(dt, (P, t) => {
      P.pose = Math.floor(t * 8); P.still = !!G.calm; const y0 = this.down ? this.H + 46 : -46, sh = this.shut; for (const s of [-1, 1]) { const x = 200 + s * (sh ? 138 : 148) + (sh || P.still ? 0 : S(t * 22 + s) * 4), y = this.y + (sh ? 0 : S(t * 9 + s * 2) * 8); arm(P, 200 + s * 168, y0, 200 + s * 214, (y0 + y) / 2, x + s * 9, y + sg * 20, s * sg * -1, 18); mitten(P, x, y, [s * -1, this.down ? -1 : 1], sh ? 0 : 0.3, !!sh); splitpin(P, x + s * 7, y + sg * 17, 6.5); }
    });
  }
  end() { this.s.end(); if (this.G.heave === this) this.G.heave = null; }
}
