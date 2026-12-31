// Something's been covered up. Drag the covers off. What the feed didn't want
// you to see is under one of them.
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, clamp } from './base.js';
import { cover, gunk, peep, scrap } from '../art/covers.js';
import { lerp, ease } from '../art/ink.js';
const S = Math.sin;

export class Behind extends Play {
  constructor(...a) {
    super(...a); const E = this.enc, sets = E.sets || [E.pieces], all = sets[(this.e.v || 0) % sets.length], n = E.all ? all.length : Math.min(all.length, this.R.covers + (all[0].fixed ? 1 : 0));
    this.bits = all.slice(0, n).map((p, i) => Object.assign({ i, x: 0, y: 0, vx: 0, vy: 0, r: 0, lift: 0, off: false, away: 0, seen: 0 }, p)); this.ask = !this.easy && n > 1 && !E.simple; this.order = this.bits.map(b => b.i);
    this.back = this.level >= 2 && !E.simple ? [0, 0, 7.5, 5][this.level] * (1 + this.help) : 0;
  }
  get locked() { return !!this.wins; }
  get busy() { return this.bits.some(b => b.held || Math.abs(b.x) + Math.abs(b.y) > 0.5 && !b.away || b.away > 0 && b.away < 0.8 || b.slap > 0) || this.pop > 0; }
  // Which cover is that? The one on top wins.
  find(x, y, r = 12) { for (const i of [...this.order].reverse()) { const b = this.bits[i]; if (!b.off && Math.abs(x - b.at[0]) < b.size[0] / 2 + r && Math.abs(y - b.at[1]) < b.size[1] / 2 + r) return b; } return null; }
  down(f) {
    if (this.done || f.target && f.target.closest && f.target.closest('.foot, [data-tap]')) return false; const p = this.at(f), b = this.find(...p); if (!b) return false;
    b.held = true; b.gx = p[0] - b.at[0]; b.gy = p[1] - b.at[1]; this.b = b; this.from = p; this.last = [p]; this.order = this.order.filter(i => i !== b.i).concat(b.i); sound.stick(0); haptics.tick(0.35); return true;
  }
  move(f) { const b = this.b, p = this.at(f); if (!b) return; b.x = p[0] - this.from[0]; b.y = p[1] - this.from[1]; this.last.push([p[0], p[1], this.t]); if (this.last.length > 5) this.last.shift(); const d = this.pulled(b); if (d >= 1 && !b.free) { b.free = true; sound.stick(1); haptics.thud(0.6, 30); } else if (d > (b.tore || 0) + 0.2) { b.tore = d; haptics.tick(0.25); sound.stick(0.4); } }
  pulled(b) { return Math.hypot(b.x, b.y) / Math.min(108, Math.min(b.size[0], b.size[1]) * cfg.play.peel + 26); }
  up(f) {
    const b = this.b; this.b = null; if (!b) return; b.held = false; b.tore = 0; if (!b.free) { b.vx = b.vy = 0; if (Math.hypot(b.x, b.y) > 6) sound.boing(); else b.hop = 1; return; }
    const a = this.last[0], z = this.last[this.last.length - 1], dt = Math.max(0.03, (z[2] || this.t) - (a[2] || this.t - 0.05)); b.vx = clamp((z[0] - a[0]) / dt, -900, 900); b.vy = clamp((z[1] - a[1]) / dt, -900, 500); this.take(b);
  }
  take(b) { b.off = true; b.away = 0.001; b.seen = this.t; sound.whisk(); haptics.tick(0.5); this.off(b); }
  // What was under there?
  off(b) {
    if (b.hides) { this.got = true; this.G.hintNow = 0; if (!this.ask) { this.wins = 0.75; } return; }
    if (b.under !== 'text') { this.pop = 1.3; this.popAt = b; sound.squeak(); } this.G.muse(b.i % 2 ? 'peek' : 'cover');
  }
  frame(dt) {
    for (const b of this.bits) {
      b.lift += ((b.held ? 1 : 0) - b.lift) * Math.min(1, dt * 14); b.hop = Math.max(0, (b.hop || 0) - dt * 3); b.slap = Math.max(0, (b.slap || 0) - dt * 4);
      if (b.off) { b.away += dt; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vx * dt * 0.004; if (this.back && !this.done && !this.wins && this.t - b.seen > this.back) this.stick(b); } else if (!b.held) { const k = Math.min(1, dt * 16); b.x += -b.x * k; b.y += -b.y * k; } }
    this.pop = Math.max(0, (this.pop || 0) - dt); if (this.wins) { this.wins -= dt; if (this.wins <= 0) { this.wins = 0; this.win(this.bits.find(b => b.hides).at); } }
  }
  // On the harder modes the feed sticks them back on.
  stick(b) { b.off = false; b.free = false; b.x = b.y = b.vx = b.vy = b.r = b.away = 0; b.slap = 1; this.stuckBack = true; sound.slap(); haptics.thud(0.7, 30); }
  holds(x, y) { return this.ask && !this.done && !this.find(x, y, 0); }
  judge(x, y) {
    const near = b => b.off && Math.abs(x - b.at[0]) < b.size[0] / 2 + 8 && Math.abs(y - b.at[1]) < b.size[1] / 2 + 8, b = this.bits.find(near); if (b && b.hides) { this.win([x, y]); return { ok: true }; }
    return b && b.say ? { say: b.say } : {};
  }
  tip() { if (this.ask && this.got && !this.done) return this.enc.ask || 'That’s it! Hold what the feed was hiding.'; return super.tip(); }
  look(v) {
    v.bits = this.bits; v.paint = (P, t) => { if (this.done && this.G.stay.state === 'turn') return; for (const b of this.bits) { if (b.under === 'text') scrap(P, b, t); if (b.off && b.kind === 'sticker') gunk(P, b); } if (this.pop > 0) peep(P, this.popAt.at[0], this.popAt.at[1] + 30, t, Math.min(1, (1.3 - this.pop) * 5, this.pop * 5)); for (const i of this.order) this.piece(P, this.bits[i], t); };
  }
  piece(P, b, t) { if (b.off && b.away > 0.9) return; const d = Math.min(1.4, this.pulled(b)), k = b.slap ? 1 + 0.25 * b.slap : 1 + 0.05 * b.lift + 0.06 * S(b.hop * 12) * b.hop, nag = !b.held && !b.off && this.isNew && this.t > 2.5 && !this.got ? S(Math.max(0, S(this.t * 1.1 + b.i)) * 9) * 0.02 : 0; P.at(b.at[0] + b.x, b.at[1] + b.y, k, (b.tilt || 0) + b.r + nag + (b.held ? clamp((b.x * b.gy * -1 + b.y * b.gx) * 0.00006, -0.25, 0.25) : 0), () => cover(P, b, t, { peel: b.off ? 1 : b.held ? d : 0, dx: b.x, dy: b.y, lift: b.off ? 1 : b.lift })); }
}

// The cup trick: it shows you, it covers it, it shuffles.
export class Cups extends Play {
  constructor(...a) { super(...a); const E = this.enc, n = this.level === 3 ? 4 : 3; this.bits = Array.from({ length: n }, (_, i) => ({ i, slot: i, size: E.size, text: E.words[i % E.words.length], color: ['red', 'teal', 'gold', 'navy'][i], x: 0, y: 0, lift: 0, hides: false })); this.n = n; this.good = this.rng.int ? this.rng.int(0, n - 1) : Math.floor(this.rng.next() * n); this.bits[this.good].hides = true; this.swaps = Math.max(2, [3, 5, 7, 8][this.level] - this.tries); this.speed = cfg.play.shuffle / this.R.run * (1 + this.help) * [1.25, 1, 0.82, 0.72][this.level]; this.mode = 'show'; this.m = 0; }
  spot(slot) { const E = this.enc, w = this.n > 3 ? 92 : 122; return [200 + (slot - (this.n - 1) / 2) * w, E.y]; }
  get busy() { return this.mode !== 'pick' || this.bits.some(b => b.held || b.off); }
  get locked() { return !!this.wins || this.mode === 'shuffle' || this.mode === 'show' && this.m > 0.4; }
  tip() { return this.done ? '' : this.mode === 'show' ? this.enc.tip : this.mode === 'shuffle' ? 'Keep your eyes on it…' : this.enc.pick; }
  frame(dt) {
    this.m += dt; for (const b of this.bits) { b.lift += ((b.held ? 1 : 0) - b.lift) * Math.min(1, dt * 12); if (b.off) { b.away += dt; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } }
    if (this.wins) { this.wins -= dt; if (this.wins <= 0) { this.wins = 0; this.win(this.spot(this.bits[this.good].slot)); } return; }
    if (this.mode === 'show') { if (this.m < 0.7) this.open = ease(this.m / 0.7); else if (this.m > 1.9) { this.open = 1 - ease((this.m - 1.9) / 0.35); if (this.m > 2.4) { this.open = 0; this.to('shuffle'); this.left = this.swaps; this.swap(); sound.slap(); } } else this.open = 1; }
    else if (this.mode === 'shuffle' && this.m >= this.speed) { [this.p.slot, this.q.slot] = [this.q.slot, this.p.slot]; if (--this.left > 0) this.swap(); else this.to('pick'); }
    else if (this.mode === 'oops') { this.open = 1; if (this.m > 1.5) { for (const b of this.bits) { b.off = false; b.x = b.y = 0; b.away = 0; } this.swaps = Math.max(2, this.swaps - 1); this.to('show'); } }
  }
  to(m) { this.mode = m; this.m = 0; }
  swap() { this.m = 0; const r = () => Math.floor(this.rng.next() * this.n); let a = r(), b = r(); while (b === a) b = r(); this.p = this.bits.find(x => x.slot === a); this.q = this.bits.find(x => x.slot === b); sound.whisk(0.5); haptics.tick(0.3); }
  place(b) { let [x, y] = this.spot(b.slot); if (this.mode === 'shuffle' && (b === this.p || b === this.q)) { const o = this.spot((b === this.p ? this.q : this.p).slot), k = ease(this.m / this.speed), up = b === this.p ? -1 : 1; x = lerp(x, o[0], k); y += S(k * Math.PI) * 74 * up; } return [x, y]; }
  down(f) { if (this.done || this.wins || this.mode !== 'pick') return this.mode === 'shuffle'; const p = this.at(f), b = this.bits.find(b => { const [x, y] = this.spot(b.slot); return Math.abs(p[0] - x) < 56 && Math.abs(p[1] - y) < b.size[1] / 2 + 14; }); if (!b) return false; this.b = b; b.held = true; this.from = p; sound.stick(0); haptics.tick(0.35); return true; }
  move(f) { const b = this.b, p = this.at(f); if (!b) return; b.x = p[0] - this.from[0]; b.y = p[1] - this.from[1]; if (Math.hypot(b.x, b.y) > 46 && !b.free) { b.free = true; sound.stick(1); haptics.thud(0.6, 30); } }
  up(f) {
    const b = this.b; this.b = null; if (!b) return; b.held = false; const tap = Math.hypot(b.x, b.y) < 12; if (!b.free && !tap) { b.x = b.y = 0; sound.boing(); return; } b.free = false; b.off = true; b.away = 0; b.vx = b.x * 6 || 200; b.vy = b.y * 5 - 300; sound.whisk(); this.got0 = true;
    if (b.hides) { this.got = true; this.wins = 0.8; return; } this.to('oops'); this.G.muse('cups'); const [x, y] = this.spot(b.slot), c = this.G.glassAt(x, y); this.slip(c[0], c[1], 'not that one!');
  }
  look(v) {
    v.paint = (P, t) => { if (this.done) return; const g = this.bits[this.good], [gx, gy] = this.place(g), show = this.mode === 'show' ? this.open : this.mode === 'oops' ? 1 : g.off ? 1 : 0; if (show > 0.02) scrap(P, { at: [gx, gy], size: [g.size[0] - 16, g.size[1] - 14], lines: this.enc.note, k: 1 }, t);
      for (const b of this.bits.slice().sort((a, c) => (a.held ? 1 : 0) - (c.held ? 1 : 0))) { if (b.off && b.away > 0.9) continue; const [x, y] = this.place(b), up = b === g && !b.off ? show : 0; P.at(x + b.x, y + b.y - up * 104, 1 + b.lift * 0.05, up * -0.12 + (b.off ? b.away : 0), () => cover(P, Object.assign({ kind: 'sticker' }, b), t, { peel: b.off ? 1 : up * 0.6, dx: b.x, dy: b.y, lift: up || b.lift })); } };
  }
}
