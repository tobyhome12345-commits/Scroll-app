// Before the phone: ten minutes on the pier with Juno. Under a minute to play.
// Everything she does here comes back later.
import { fx, fy } from './frame.js';
import { Scene } from './ui/scene.js';
import { sound } from './audio.js';
import { music } from './music/index.js';
import { haptics } from './haptics.js';
import { cfg } from './config.js';
import { words } from './ui/card.js';
const $ = s => document.querySelector(s), clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

// Each step: what Juno says (one bubble at a time), then what you do about it.
//   do: tap [x, y, r] | drag {from, to} | clap (two taps in time) | none
const STEPS = [
  { id: 'chip', say: ['Oi, Lemon! Last chip. It’s yours.'], tip: 'Tap the chip', tap: [262, 484, 66], after: [] },
  { id: 'snap', say: ['Quick, take my picture!'], tip: 'Tap to take it', tap: [206, 420, 170], after: ['Ha! Best one EVER. I’m calling it “ME, by L.”'] },
  { id: 'gull', say: ['Don’t move. There’s a GULL.', 'Is it looking at me? GET IT AWAY!'], tip: 'Tap the gull to shoo it', tap: [62, 306, 84], times: 2, after: ['I’m not scared. I just HATE them.'] },
  { id: 'string', say: ['Ha! Your hoodie string’s gone all long.', 'Leave it. It suits you.'], after: [] },
  { id: 'sticker', say: ['Here. A lemon for a Lemon.'], tip: 'Drag the sticker on to your phone', drag: { from: [264, 490], to: [140, 662] }, after: ['Now nobody can nick it.'] },
  { id: 'shake', say: ['Handshake! HIGH…'], tip: 'Tap her hand', clap: [['high', [326, 342]], ['low', [292, 588]]], after: ['Too slow! I ALWAYS get you.'] },
  { id: 'bye', say: ['Got to go! Next {day}? Ten past four!', 'Bye!', '…Bye again!'], after: [] },
  { id: 'phone', say: [], me: ['What’s that buzzing?', 'Somebody’s left their phone on the bench.', 'Not mine. Mine’s in my pocket.'], tip: 'Pick it up', tap: [214, 600, 110], after: [] },
];

// Things on the stage that aren't part of the story. Poke them anyway. [x, y, how close]
const TOYS = { sun: [326, 150, 62], puff: [92, 128, 62], wisp: [238, 200, 42], lamp: [366, 330, 46], boat: [296, 408, 40] };

export class Intro {
  constructor(done) {
    this.done = done; this.born = Date.now(); const R = this.root = $('#cut'); R.innerHTML = ''; R.className = 'native on pier'; this.scene = new Scene(R, { scene: 'pier' }); this.v = this.scene.v = { step: 'chip', k: 0, say: 0, born: this.born, toy: {}, lean: [0, 0] }; this.lean = [0, 0];
    this.bub = el('div', 'speech'); this.tipE = el('div', 'dothis'); this.skip = el('button', 'quiet skip', 'Skip'); R.append(this.bub, this.tipE, this.skip); this.skip.onclick = e => { e.stopPropagation(); sound.tap(); this.end1(); };
    this.i = -1; this.t = 0; this.log = []; const at = e => { const s = this.scene.stage, k = s.w / R.clientWidth; return [(fx(e.clientX) * k - s.f.dx) / s.f.k, (fy(e.clientY) * k - s.f.dy) / s.f.k]; };
    R.onpointerdown = e => { if (e.target === this.skip) return; sound.unlock(); const p = at(e); this.look(p); this.down(p); }; R.onpointermove = e => { const p = at(e); this.look(p); if (this.held) this.move(p); }; R.onpointerup = R.onpointercancel = () => this.up(); this.next(); sound.play('sea'); music.go('title', { grow: 0, n: 'pier' });
  }
  get step() { return STEPS[this.i]; }
  next() { this.i++; if (this.i >= STEPS.length) return this.end1(); const s = this.step; Object.assign(this.v, { step: s.id, k: 0, hit: 0, done: 0 }); this.t = 0; this.did = 0; this.lines = [...(s.say || []).map(l => [l, 'juno']), ...(s.me || []).map(l => [l, 'me'])]; this.ready = false; this.fin = false; this.talk(); if (s.id === 'phone') sound.buzz(); }
  // A line, then a breath, then the next one. Tapping hurries her along.
  talk() { const L = this.lines.shift(); if (!L) { this.speaking = 0; if (this.fin) return this.next(); if (!this.can) return this.finish(); this.ready = true; this.tip(this.step.tip); return; } const s = words(L[0], this.born); this.bub.textContent = s; this.bub.className = 'speech on ' + L[1]; this.bub.dataset.who = L[1] === 'juno' ? 'JUNO' : 'ME'; this.v.say = L[1] === 'juno' ? 1 : 0; this.v.line = s; this.speaking = 0.9 + s.length * 0.042; this.log.push(s); L[1] === 'juno' ? sound.voice('juno', s) : sound.buzz(); }
  get can() { const s = this.step || {}; return s.tap || s.drag || s.clap; }
  tip(s) { this.tipE.textContent = s || ''; this.tipE.classList.toggle('on', !!s); if (s) this.log.push('[' + s + ']'); }
  finish() { this.ready = false; this.fin = true; this.v.done = 1; this.v.doneT = 0; this.tip(''); this.lines = (this.step.after || []).map(l => [l, 'juno']); this.wait = this.step.id === 'bye' ? 1.2 : this.step.id === 'string' ? 0.3 : 0.55; this.speaking = 0; }
  look(p) { this.lean = [clamp((p[0] - 200) / 200, -1, 1), clamp((p[1] - 440) / 440, -1, 1)]; }
  // Did you just poke the scenery?
  poke(p) {
    const T = this.v.toy, late = this.step.id === 'phone', n = Object.keys(TOYS).find(n => { const [x, y, r] = TOYS[n]; return Math.hypot(p[0] - x, p[1] - (n === 'sun' && late ? 322 : y)) < r; }) || (p[1] > 372 && p[1] < 500 && Math.abs(p[0] - 206) > 84 ? 'fish' : ''); if (!n) return false; if (T[n] < 0.5) return true;
    T[n] = 0; if (n === 'fish') this.v.fishAt = p[0]; haptics.tick(0.5); ({ sun: () => sound.ding(), puff: () => sound.whisk(0.8), wisp: () => sound.whisk(0.6), lamp: () => { sound.click(true); sound.ding(); }, boat: () => sound.bip(true), fish: () => sound.flop() })[n](); return true;
  }
  down(p) {
    const s = this.step; if (!s || this.over) return; if (!this.ready) { this.poke(p); if (this.speaking > 0 && this.speaking < 90) this.speaking = Math.min(this.speaking, 0.12); return; } const near = (q, r) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r;
    if (s.tap && near(s.tap, s.tap[2] + 26)) { this.did++; this.v.hit = 1; haptics.tick(0.6); if (s.id === 'chip') sound.crunch(); else if (s.id === 'snap') sound.snap(); else if (s.id === 'gull') sound.gull(); else sound.pick(); if (this.did >= (s.times || 1)) this.finish(); return; }
    if (s.drag && near(s.drag.from, 90)) { this.held = true; this.v.at = p; sound.stick(0); haptics.tick(0.4); return; }
    if (s.clap) { const [, q] = s.clap[this.did]; if (near(q, 100)) { this.did++; this.v.clap = this.did; this.v.hit = 1; sound.highfive(this.did === 1); haptics.thud(0.9, 40); if (this.did === 1) { this.tip(''); this.ready = false; this.lines = [['…LOW…', 'juno']]; this.talk(); } else this.finish(); return; } }
    if (this.poke(p)) return;
    // Prod the real Juno and she giggles. Remember that.
    const f = this.scene.stage.f; this.v.prod = { x: p[0] * f.k + f.dx, y: p[1] * f.k + f.dy, t: 0, who: null, real: true };
  }
  move(p) { this.v.at = p; }
  up() { if (!this.held) return; this.held = false; const s = this.step, p = this.v.at; if (s.drag && Math.hypot(p[0] - s.drag.to[0], p[1] - s.drag.to[1]) < 96) { this.v.at = null; this.v.stuck = 1; sound.stick(1); haptics.thud(0.7, 40); this.finish(); } else { this.v.at = null; sound.boing(); } }
  frame(dt) {
    if (this.over) return this.scene.frame(dt, 15); this.t += dt; const v = this.v; for (const n in v.toy) v.toy[n] += dt; if (!v.calm) for (const i of [0, 1]) v.lean[i] += (this.lean[i] - v.lean[i]) * Math.min(1, dt * 5); if (v.prod) { const q = v.prod; q.t += dt; if (q.who === 'juno' && !q.said) { q.said = true; const s = ['Oi! Hee hee!', 'Stop it! Ha ha!', 'That TICKLES!'][this.prods = ((this.prods || 0) + 1) % 3]; this.bub.textContent = s; sound.voice('juno', s); haptics.tick(0.4); } if (q.t > 0.85) v.prod = null; } v.k = this.t; v.hit = Math.max(0, (v.hit || 0) - dt * 2.4); if (v.done) v.doneT += dt; if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.talk(); } else if (this.speaking > 0) { this.speaking -= dt; if (this.speaking <= 0) { this.v.say = 0; this.talk(); } }
    if (this.ready && this.step.id === 'phone' && Math.floor(this.t / 1.4) !== this.bz) { this.bz = Math.floor(this.t / 1.4); sound.buzz(); haptics.send([200, 120, 200], [.5, 0, .5]); }
    if (!this.can && !this.lines.length && !this.speaking && !this.fin && !this.ready) this.finish(); this.scene.frame(dt, this.held || v.prod ? 30 : 15);
  }
  end1() { if (this.over) return; this.over = true; this.done(); }
  end() { this.scene.end(); this.root.onpointerdown = this.root.onpointermove = this.root.onpointerup = this.root.onpointercancel = null; this.root.className = 'native'; this.root.innerHTML = ''; }
}
