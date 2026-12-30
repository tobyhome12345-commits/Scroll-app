// The shadow runs from post to post with a string trailing back to your thumb.
// Scroll at its speed: too slow and the string snaps, too fast and you run it
// over. (Twist: back UP the feed, with something fluffy coming up behind.)
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, clamp } from './base.js';
import { Sheet } from '../ui/sheet.js';
import { runner, mo } from '../art/cast.js';
import { lerp, ease } from '../art/ink.js';
const S = Math.sin;

export class Chase extends Play {
  constructor(...a) { super(...a); this.up = this.enc.twist === 'up'; this.first = this.c.index; this.goal = this.first + this.enc.through.length; this.at0 = this.first + (this.up ? 0.42 : 0.6);  // (going up, it starts lower, so the words don't sit on its head)
    this.s = this.at0; this.state = 'wait'; this.lost = 0; this.over1 = 0; this.pause = 0; this.leg = 0; this.mo = this.first - 1.08; this.ph = 0; this.slackMax = this.R.slack * (1 + this.help * 2); }
  get here() { return true; }
  get locked() { return false; }
  begin() {
    const G = this.G, sc = G.scroller; for (let i = this.first; i <= this.goal; i++) { G.feed.ensure(i); } this.sheet = new Sheet(G.over, 400, Math.ceil(this.H / this.W * 400), { fps: 40, k: Math.min(1.5, devicePixelRatio || 1) }); this.kids.push({ remove: () => this.sheetOut() }); sc.roll(this.first, this.goal, this.up ? -1 : 1); if (this.up) document.body.classList.add('chased'); G.note('chase', this.enc.id); sound.tug(); haptics.send([30, 60, 60], [.6, 0, .9]);
  }
  again() { this.sweep(); this.begin(); }
  // Where it is on the glass, 0 (top) … 1 (bottom), measured the way you're going.
  get y() { return this.s - this.G.scroller.pos; }
  frame(dt) {
    if (this.done || !this.sheet) return; const G = this.G, sc = G.scroller, pos = sc.pos, y = this.y, R = this.R; this.show(dt);
    if (this.state === 'wait') { this.ph += dt * 8; const off = Math.abs(sc.pos - this.first) > 0.03; if (this.t > (off ? 0.5 : this.isNew || this.easy ? 5 : 2.2) && this.ready()) { this.state = 'run'; this.t0 = this.t; sound.steps(); sound.run = 1; } return; }
    if (this.state === 'home') return;
    // Runs in legs: off it goes, stops to look back, off again a bit faster.
    const legs = this.goal - this.first, k = (this.s - this.at0) / legs, v = cfg.play.runSpeed * R.run * (1 + 0.35 * k) * (1 + 0.3 * S(this.t * 1.7)) * (1 - this.help * 0.5); if (this.pause > 0) this.pause -= dt; else { let d = v * dt; if (this.easy && y > 0.8) d *= Math.max(0, 1 - (y - 0.8) * 8); if (y < 0.22) d *= 1 + (0.22 - y) * 6; this.s += d; this.ph += d * 26; if (Math.floor(this.ph / 3.14) !== this.foot) { this.foot = Math.floor(this.ph / 3.14); sound.footstep(this.foot); } }
    const leg = Math.floor(this.s - this.at0 + 0.02); if (leg > this.leg && leg < legs) { this.leg = leg; this.pause = (this.easy ? 0.9 : 0.55) / R.run; sound.tug(); haptics.tick(0.5); }
    // Too far behind, or gone and run it over?
    const behind = y > 0.98, past = y < 0.05; this.lost = clamp(this.lost + (behind || past ? dt : -dt * 1.6), 0, 9); if (past && !this.was) { this.over1++; G.toast(this.over1 % 2 ? 'too fast! let it lead' : 'you’ve gone past it', 1200); } if (behind && !this.wasB) G.toast(this.up ? 'too slow! go up!' : 'too slow! keep up', 1200); this.was = past; this.wasB = behind;
    if (this.up) { const mv = cfg.play.runSpeed * R.run * [0.62, 0.8, 0.88, 0.94][this.level] * (1 - this.help); this.mo = Math.max(this.mo + mv * dt * (this.pause > 0 ? 0.6 : 1), pos - 1.15); if (this.mo > pos - (this.easy ? 0.2 : 0.05)) { if (this.easy) this.mo = pos - 0.2; else return this.drop('caught'); } if (this.mo > pos - 0.42 && Math.floor(this.t * 2) !== this.pant) { this.pant = Math.floor(this.t * 2); sound.squeak(); haptics.tick(0.6); } }
    if (this.lost > this.slackMax && !this.easy) return this.drop(behind ? 'lost it' : 'ran past');
    if (this.easy && past && this.lost > 1.2) this.s += dt * 0.9;
    if (this.s >= this.goal + 0.42 && pos > this.goal - 0.35) { this.state = 'home'; this.got = true; this.out = 0; sc.unroll(this.goal); }
  }
  // (Wait till the next pictures are drawn. But not for ever.)
  ready() { return this.t > 7 || !this.G.cards.some(c => c.entry && !c.stage.ready && c.index >= this.first && c.index <= this.first + 2); }
  get waiting() { return this.state === 'wait'; }
  // Home: the post it was running to.
  landed(i) { if (this.done || i !== this.goal) return; const e = this.G.feed.entries[i]; this.e = e; this.got = true; this.sheetOut(); this.done = true; setTimeout(() => { if (this.G.entry === e) this.G.won(e, [200, 480]); }, 260); }
  sheetOut() { sound.run = 0; document.body.classList.remove('chased'); if (this.sheet) { this.sheet.end(); this.sheet = null; } }
  drop(how) { this.done = true; this.sheetOut(); sound.snapString(); haptics.send([30, 30, 90], [.6, 0, 1]); this.G.flunk(this.e, how); }
  down() { return false; }
  tip() { if (this.done || this.state === 'home') return ''; return this.state === 'wait' ? this.enc.tip : this.isNew && this.t - this.t0 < 2.6 ? this.enc.tip2 || '' : ''; }
  show(dt) {
    const G = this.G, f = G.touch.lead, U = 400 / this.W, HH = this.H * U, y = this.y; this.sheet.draw(dt, (P, t) => {
      const Y = this.up ? HH * (1 - y) : HH * y, dir = this.up ? -1 : 1, x = 200 + 104 * clamp((this.s - this.at0) / 1.3, 0.24, 1) * S((this.s - this.at0) * 4.4), dx = Math.cos((this.s - this.at0) * 4.4) * (this.pause > 0 || this.state === 'wait' ? 0 : 1), side = x > 230 ? -1 : 1, tx = f ? f.x * U : x + side * 132, ty = f ? f.y * U : clamp(Y, -60, HH + 60) - 30 + S(t * 2.2) * 9;
      // the string
      const yy = clamp(Y, -60, HH + 60), hx = x + 8, hy = yy - 62, tight = clamp(Math.max(this.lost / this.slackMax, Math.abs(Y - ty) / HH * 0.9), 0, 1), sag = (1 - tight) * 64 * clamp(Math.abs(tx - hx) / 130, 0, 1), C = P.C, d = []; for (let i = 0; i <= 10; i++) { const k = i / 10; d.push(lerp(hx, tx, k) + S(k * 9 + t * 5) * 9 * (1 - tight) * S(k * Math.PI), lerp(hy, ty, k) + S(k * Math.PI) * sag + S(t * 40 + i) * tight * 2.4); } P.stroke(d, 8, 'cream', { flat: true }); P.stroke(d, 4.6, tight > 0.8 ? 'red' : 'teal', { flat: true }); if (f) P.oval(tx, ty, 30, 30, null, { ink: 4, line: 'teal' }); else P.oval(tx, ty, 7, 9, 'red', { ink: 2.6 });  // (nobody holding it: it streams out sideways)
      if (this.state === 'home') { this.out += dt; } runner(P, x, yy, 0.72, { t, phase: this.ph, go: this.state === 'wait' ? 0.5 : this.pause > 0 ? 0 : 1, face: dx >= 0 ? 1 : -1, wave: this.state === 'wait' ? 1 : this.pause > 0 ? 0.6 : 0, climb: dir < 0 });
      if (Y > HH + 10 || Y < -10) { const up = Y < 0, by = up ? 96 : HH - 96, b = S(t * 9) * 6; P.oval(x, by + b, 27, 27, 'red', { ink: 3.4 }); P.stroke([x - 11, by + b + (up ? 6 : -6), x, by + b + (up ? -7 : 7), x + 11, by + b + (up ? 6 : -6)], 5, 'cream'); }
      if (this.up) { const m = G.scroller.pos - this.mo, my = HH + 40 - (1 - clamp(m, 0, 1.1)) * HH * 0.62; if (m < 1.08) mo(P, 200 + S(t * 3) * 20, my + 190, 1.9, { t: t * 1.6, want: clamp(1.2 - m, 0.3, 1), look: [S(t * 2) * 4, -9], armL: 1, armR: 1, hands: true, noArms: false }); }
    });
  }
  look() {}
}
