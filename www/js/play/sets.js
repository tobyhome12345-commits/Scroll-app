// The set pieces: one at the end of every act, each like nothing before it.
// They can't be missed. Every time you slip they get a little kinder.
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, clamp } from './base.js';
import { cover } from '../art/covers.js';
import { HANDS } from '../art/scenes/feed.js';
const S = Math.sin, near = (x, y, a, b, r) => Math.hypot(x - a, y - b) < r;

// ── Act 1: the back of the phone, in the mirror ──────────
// Peel the stickers off faster than the feed can slap them on. Then hold on.
export const BACK = [200, 380];   // the lemon
const WORDS = ['LOOK UP!', 'NOT YOURS', 'hi!!', 'NEW!', 'more.', 'swipe!', 'BORING', 'cute!!', 'NOTHING', 'ooh!'], COL = ['gold', 'red', 'teal', 'navy', 'pink', 'gold'];
export class Mirror extends Play {
  constructor(...a) { super(...a); this.bits = []; this.hands = []; this.id = 0; this.off = 0; this.grip = 0; this.phase = 'peel'; this.soft = 0; const n = [5, 6, 7, 8][this.level]; for (let i = 0; i < n; i++) this.slap(true, i); this.next = this.gapTime() + 1.2; this.need = [1.6, 2.1, 2.5, 3][this.level]; }
  gapTime() { return cfg.play.slap / this.R.run * (1 + this.help + this.soft) * [1.5, 1.05, 0.9, 0.78][this.level]; }
  get locked() { return true; }
  get busy() { return true; }
  slap(now, i) { const r = this.rng, mid = now && i < 2 || !now && r.next() < 0.45, a = r.next() * 6.3, d = mid ? 16 : 52 + r.next() * 48, x = BACK[0] + Math.cos(a) * Math.min(d, 62), y = BACK[1] + S(a) * d * 1.35, b = { id: this.id++, kind: 'sticker', at: [x, y], size: [88 + r.next() * 34, 62 + r.next() * 34], color: COL[Math.floor(r.next() * COL.length)], text: WORDS[Math.floor(r.next() * WORDS.length)], tilt: (r.next() - 0.5) * 0.7, x: 0, y: 0, vx: 0, vy: 0, face: r.next() < 0.3, born: now ? 1 : 0, side: x < 200 ? -1 : 1 }; this.bits.push(b); if (!now) this.hands.push({ b, t: 0 }); }
  // Is the lemon showing?
  get clear() { return !this.bits.some(b => !b.off && b.born > 0.3 && Math.abs(BACK[0] - b.at[0] - b.x) < b.size[0] / 2 + 14 && Math.abs(BACK[1] - b.at[1] - b.y) < b.size[1] / 2 + 14); }
  down(f) {
    if (this.done) return true; const p = this.at(f); if (this.clear && near(...p, ...BACK, 62)) { this.f = f; this.pin = true; this.phase = 'hold'; sound.grab(0.5); haptics.thud(0.5, 30); return true; }
    const b = [...this.bits].reverse().find(b => !b.off && b.born > 0.5 && Math.abs(p[0] - b.at[0] - b.x) < b.size[0] / 2 + 12 && Math.abs(p[1] - b.at[1] - b.y) < b.size[1] / 2 + 12); if (b) { b.held = true; b.f = f; this.b = b; this.from = p; this.last = [[...p, this.t]]; sound.stick(0); haptics.tick(0.3); } this.f = f; return true;
  }
  move(f) { const p = this.at(f); if (this.pin) { if (!near(...p, ...BACK, 90)) this.pin = false; return; } const b = this.b; if (!b) return; b.x = p[0] - this.from[0]; b.y = p[1] - this.from[1]; this.last.push([...p, this.t]); if (this.last.length > 5) this.last.shift(); if (Math.hypot(b.x, b.y) > 74) this.fling(); }
  up() { this.f = null; this.pin = false; if (this.b) { if (Math.hypot(this.b.x, this.b.y) > 34) this.fling(); else { this.b.held = false; this.b.x = this.b.y = 0; this.b = null; sound.boing(); } } }
  fling() { const b = this.b, a = this.last[0], z = this.last[this.last.length - 1], dt = Math.max(0.03, z[2] - a[2]); this.b = null; b.held = false; b.off = true; b.gone = 0; b.vx = clamp((z[0] - a[0]) / dt, -1100, 1100); b.vy = clamp((z[1] - a[1]) / dt, -1000, 700); this.off++; sound.whisk(); haptics.tick(0.45); if (this.off === 5) this.G.muse('mirror'); }
  frame(dt) {
    for (const b of this.bits) { if (b.born < 1) b.born = Math.min(1, b.born + dt * 4.5); if (b.off) { b.gone += dt; b.vy += 1700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } } this.bits = this.bits.filter(b => !b.off || b.gone < 0.8); this.hands = this.hands.filter(h => (h.t += dt) < 0.7); if (this.done || !this.here) return;
    const pin = this.pin && this.clear || this.pin && this.grip > 0.05; this.shake = pin ? 1 : 0;
    if (pin) { this.grip = Math.min(1, this.grip + dt / this.need); if (Math.floor(this.grip * 8) !== this.tug) { this.tug = Math.floor(this.grip * 8); sound.yank(0.3 + this.grip * 0.5); haptics.thud(0.3 + 0.5 * this.grip, 40); if (this.tug % 2) this.hands.push({ t: 0, b: { at: [BACK[0] + (this.tug % 4 < 2 ? -70 : 70), BACK[1] + 40], side: this.tug % 4 < 2 ? -1 : 1 }, miss: true }); } if (this.grip >= 1) { this.got = true; this.win(BACK); } return; }
    this.grip = Math.max(0, this.grip - dt * 0.5); this.next -= dt; const max = [6, 7, 8, 9][this.level]; if (this.next <= 0 && this.bits.filter(b => !b.off).length < max) { this.slap(); this.next = this.gapTime() * (0.75 + this.rng.next() * 0.5); sound.slap(); haptics.thud(0.4, 20); } if (this.stuck > 14 + 10 * this.soft) this.soft += 0.35;
  }
  tip() { return this.done ? '' : this.clear || this.grip > 0 ? this.enc.tip2 : this.stuck < 7 || this.easy || this.stuck > 16 ? this.enc.tip : ''; }
  look(v) { v.bits = this.bits; v.hands = this.hands; v.grip = null; v.pin = this.grip; v.shake = this.shake; v.draw = (P, b, t) => cover(P, b, t, { peel: b.held ? 0.7 : b.off ? 1 : 0, dx: b.x, dy: b.y, lift: b.held || b.off ? 1 : 0 }); }
}

// ── Act 2: a handshake in the dark ───────────────────────
// Its hands go where Juno's went. Copy them. When the torch comes round: hands off.
const SPOT = HANDS;
export class Shake extends Play {
  constructor(...a) { super(...a); const light = ['light'], s = [['high', 'low', 'light', 'high', 'low', 'slow'], ['high', 'low', 'light', 'high', 'low', 'slow', 'light'], ['high', 'low', 'light', 'low', 'high', 'low', 'slow', 'light', 'high', 'low', 'slow'], ['high', 'low', 'light', 'low', 'high', 'slow', 'light', 'high', 'low', 'high', 'low', 'slow', 'light']][this.level]; this.plan = [...s, 'palm']; this.n = -1; this.p = 'wait'; this.s = 0; this.k = 0; this.grip = 0; this.torch = 0; this.shown = null; this.beat = cfg.play.beat / this.R.run * (1 + this.help) * [1.7, 1.1, 0.95, 0.85][this.level]; }
  get locked() { return true; }
  get busy() { return true; }
  get step() { return this.plan[this.n]; }
  get spot() { return SPOT[this.step]; }
  go(p) { this.p = p; this.s = 0; }
  nextStep() { this.n++; this.hit = 0; if (this.step === 'light') { this.go('dark'); sound.creakOnce(); return; } this.go('come'); sound.whisk(0.4); }
  down(f) {
    this.f = f; if (this.done) return true; const p = this.at(f); if (this.p === 'light') { this.caught(f); return true; }
    if (this.p === 'show' || this.p === 'come' && this.s > 0.12) { const w = SPOT[this.step]; if (this.step === 'palm') { this.on = near(...p, ...w, 120); return true; } if (this.step === 'slow') { this.miss('too slow!', f); return true; } if (near(...p, ...w, 96)) { this.hit = 1; this.go('clap'); sound.highfive(this.step === 'high'); this.band('shake'); haptics.thud(0.9, 40); this.wins = (this.wins || 0) + 1; } }
    return true;
  }
  up() { this.f = null; this.on = false; }
  move(f) { if (this.step === 'palm') this.on = near(...this.at(f), ...SPOT.palm, 130); }
  miss(say) { this.G.toast(say, 1100); this.go('no'); sound.boing(); haptics.tick(0.6); this.misses = (this.misses || 0) + 1; this.beat *= 1.12; }
  caught(f) { this.go('lit'); this.got0 = true; sound.gotcha(); haptics.send([60, 40, 100], [1, 0, 0.8]); this.G.shout(this.enc.caught[(this.nth = (this.nth || 0) + 1) % this.enc.caught.length], 1.2); this.slip(f.x, f.y, 'hands off when the light comes'); }
  frame(dt) {
    this.s += dt; const light = this.p === 'light' || this.p === 'lit' ? 1 : this.p === 'dark' ? 0.25 : 0; this.torch += (light - this.torch) * Math.min(1, dt * 7); if (this.done || !this.here) return; const W = this.R.warn * (1 + this.help) * 1.15;
    switch (this.p) {
      case 'wait': if (this.s > 1.4) this.nextStep(); break;
      case 'come': this.k = Math.min(1, this.s / 0.24); if (this.k >= 1) this.go('show'); break;
      case 'show': this.k = 1; if (this.step === 'palm') { if (this.on) { const was = this.grip; this.grip = Math.min(1, this.grip + dt / 2.4); if (Math.floor(this.grip * 6) !== Math.floor(was * 6)) { sound.heart(0.5 + this.grip * 0.5); haptics.beat(0.4 + this.grip * 0.6); } if (this.grip >= 1) { this.got = true; this.win(SPOT.palm); } } else this.grip = Math.max(0, this.grip - dt * 0.6); break; }
        if (this.step === 'slow') { if (this.s > 0.7) { this.G.toast('too slow!', 900); sound.whisk(); this.go('back'); } } else if (this.s > this.beat) this.miss('it’s waiting'); break;
      case 'clap': case 'back': if (this.s > (this.p === 'back' ? 0.5 : 0.36)) { this.k = 0; this.nextStep(); } break;
      case 'no': if (this.s > 0.7) { this.n--; this.nextStep(); } break;
      case 'dark': if (this.s > W) { this.go('light'); sound.stare(); if (this.G.touch.lead) this.caught(this.G.touch.lead); } break;
      case 'light': if (this.s > [1.2, 1.5, 1.9, 2.3][this.level]) this.nextStep(); break;
      case 'lit': if (this.s > 1.4) { this.n = Math.max(-1, this.n - 2); this.nextStep(); } break;
    }
  }
  tip() { if (this.done) return ''; const E = this.enc; return this.p === 'dark' ? 'The light’s coming. Hands off!' : this.p === 'light' ? '' : this.step === 'palm' ? E.tip2 : this.n < 0 ? '' : this.n < 1 || this.p === 'no' ? E.tip : ''; }
  look(v) { v.step = this.step || 'none'; v.p = this.p; v.k = this.p === 'no' || this.p === 'back' ? Math.max(0, 1 - this.s * 5) : this.k; v.s = this.s; v.torch = this.torch; v.grip = null; v.palm = this.grip; v.me = this.f ? this.at(this.f) : null; }
}

// ── Act 3: which one's afraid of gulls? ──────────────────
export const JUNOS = Array.from({ length: 9 }, (_, i) => [72 + (i % 3) * 128, 262 + Math.floor(i / 3) * 158]);
export class Gulls extends Play {
  get high() { return true; }   // (its shouts go above the wall, not over it)
  get low() { return this.g[1] < 350; }   // (and what to do gets out of the way of the top row)
  constructor(...a) { super(...a); this.rounds = [1, 2, 2, 3][this.level]; this.round = 0; this.g = [200, 660]; this.to = [200, 660]; this.fallen = []; this.scare = 0; this.over = -1; this.on = 0; this.deal(); this.p = 'find'; this.s = 0; }
  deal() { let n; if (this.round === this.rounds - 1) n = 4; else do n = Math.floor(this.rng.next() * 9); while (n === this.real || n === 7 || n === 4); this.real = n; this.fallen = []; this.shuf = 1; }
  get locked() { return true; }
  get busy() { return true; }
  down(f) { this.f = f; if (this.p === 'find') { this.band('gulls'); this.to = this.at(f); this.to[1] -= 40; } return this.p !== 'bye'; }
  move(f) { if (this.p === 'find') { this.to = this.at(f); this.to[1] -= 40; } }
  up() { this.f = null; }
  frame(dt) {
    this.s += dt; this.shuf = Math.max(0, this.shuf - dt * 1.6); if (this.done || !this.here) return; const k = Math.min(1, dt * cfg.play.gull * (this.f ? 1 : 0.3)); if (!this.f && this.p === 'find') this.to = [200 + S(this.t * 0.8) * 30, 664]; const vx = (this.to[0] - this.g[0]) * k; this.g[0] += vx; this.g[1] += (this.to[1] - this.g[1]) * k; this.vx = vx; if (this.f && Math.floor(this.t * 3.2) !== this.flap) { this.flap = Math.floor(this.t * 3.2); sound.flap(); }
    if (this.p === 'find') {
      let best = -1, bd = 96; JUNOS.forEach(([x, y], i) => { const d = Math.hypot(this.g[0] - x, this.g[1] + 6 - y); if (d < bd && !this.fallen.includes(i)) { bd = d; best = i; } }); if (best !== this.over) { this.over = best; this.on = 0; }
      const R = JUNOS[this.real], d = Math.hypot(this.g[0] - R[0], this.g[1] - R[1]), reach = [190, 150, 120, 105][this.level] * (1 + this.help); const want = clamp(1 - (d - 40) / (reach - 40), 0, 1); this.scare += (want - this.scare) * Math.min(1, dt * 8); if (this.scare > 0.6 && !this.eek && this.level < 2) { this.eek = 1; sound.eek(); } if (this.scare < 0.2) this.eek = 0;
      if (best >= 0 && this.f && bd < 62) { this.on += dt; if (this.on > 0.95) { this.on = -9; if (best === this.real) { this.p = 'got'; this.s = 0; sound.eek(1); haptics.send([40, 30, 40, 30, 90], [.8, 0, .8, 0, 1]); this.round++; } else { this.fallen.push(best); sound.flop(); haptics.thud(0.6, 40); const f = this.f; this.got0 = true; this.slip(f.x, f.y, ['cardboard!', 'that one’s flat', 'didn’t even blink'][this.fallen.length % 3]); if (this.fallen.length > 5) this.fallen = [JUNOS.findIndex((_, i) => i !== this.real)]; } } } else if (this.on > 0) this.on = Math.max(0, this.on - dt * 2); return;
    }
    if (this.p === 'got' && this.s > 1.5) { if (this.round < this.rounds) { this.G.shout('SHE MOVED!', 1.3); this.deal(); this.p = 'find'; this.s = 0; this.over = -1; this.on = 0; sound.slap(); } else { this.p = 'bye'; this.s = 0; this.left = this.rng.next() < 0.5; this.bn = -1; sound.whisk(); } return; }
    if (this.p === 'bye') { const n = Math.floor(this.s / 1.3); if (n !== this.bn && n < 3) { this.bn = n; sound.comment(); } if (this.fin) { this.fin -= dt; if (this.fin <= 0) this.win(this.left ? [120, 400] : [280, 400]); } }
  }
  holds(x, y) { return this.p === 'bye' && this.s > 2 && !this.done && !this.fin && y > 170 && y < 640; }
  judge(x) { if ((x < 200) === this.left) { this.got = true; this.fin = 0.6; return { ok: true }; } this.s = 0; this.bn = -1; return { say: 'she only said bye once' }; }
  tip() { if (this.done || this.got) return ''; const E = this.enc; return this.p === 'bye' ? (this.s > 2.6 ? E.tip3 : '') : this.p === 'find' && this.round === 0 ? (this.scare > 0.5 || this.on > 0.1 ? E.tip2 : E.tip) : ''; }
  look(v) { Object.assign(v, { gull: this.g, gx: this.vx || 0, real: this.real, scare: this.scare, fallen: this.fallen, over: this.over, on: Math.max(0, this.on), p: this.p, s: this.s, left: this.left, lv: this.level, shuf: this.shuf, grip: null }); }
}
