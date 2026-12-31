// The page of clues: a block of flats at night, with the shutters closed.
// Every secret clue you found is a window with the light on. The rest are still
// shut, and there's somebody behind them.
import { lerp, clamp01, rnd, poly } from '../art/ink.js';
import { card, shift, peer, under } from '../art/paper.js';
import { mo, soup, juno, hand } from '../art/cast.js';
import { you } from '../art/scenes/feed.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Toy } from './toy.js';
const S = Math.sin, WW = 62, WH = 60, X = i => 46.5 + (i % 4) * 82.5, Y = i => i < 4 ? 113 : 236, H = 366, G = H - 10;

export class House extends Toy {
  // list: eight of {name, on, best, who, snap}   floors: what's on the two signs   tapped(i): somebody knocked
  // out: who you saved ('juno' or 'shadow'). They wait outside. The other one's behind the front door.
  constructor(list, floors, { all, out, neat, tapped }) {
    super(340, H, { over: [out && !all ? 58 : 26, 22, 8, 22], cls: 'house', fps: 20, k: 2.5 }); Object.assign(this, { list, floors, all, out: all ? null : out, neat, tapped }); this.ring = 0; this.o = list.map(() => 0); this.v = list.map(() => 0); this.shake = list.map(() => 0); this.peekAt = -1; this.look = [0, 0]; this.todo = list.map((w, i) => i).filter(i => list[i].on); this.pics = []; this.first = true;
    list.forEach((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pane'; Object.assign(b.style, { left: (X(i) - 36) / 3.4 + '%', top: (Y(i) - 40) / H * 100 + '%', width: 72 / 3.4 + '%', height: 96 / H * 100 + '%' }); b.setAttribute('aria-label', w.on ? w.name : 'A clue you missed'); b.onclick = () => this.knock(i); this.box.append(b); });
    if (this.out) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pane'; Object.assign(b.style, { left: 136 / 3.4 + '%', top: (G - 48) / H * 100 + '%', width: 70 / 3.4 + '%', height: 58 / H * 100 + '%' }); b.setAttribute('aria-label', 'Knock on the front door'); b.onclick = () => this.rap(); this.box.append(b); }
    this.box.addEventListener('pointermove', e => { this.look = this.at(e); }); this.box.addEventListener('pointerdown', e => { this.look = this.at(e); });
  }
  knock(i) { sound.unlock(); this.shake[i] = 1; haptics.tick(0.45); if (this.list[i].on) { this.v[i] = 5; sound.page(i); } else { sound.prod(this.list[i].who === 'shadow' ? 'shadow' : 'juno', i); this.peek(i); } this.tapped(i); }
  // Knock, knock. They come to the door. They can't come out.
  rap() { sound.unlock(); this.ring = 2.4; sound.steps(); haptics.tick(0.5); setTimeout(() => { if (this.ring > 0) sound.prod(this.out === 'juno' ? 'shadow' : 'juno', 1); }, 420); }
  peek(i) { this.peekAt = i; this.peekT = 1.7; }
  move(dt) {
    // The pictures get drawn a few milliseconds at a time, and the shutters open when there's one to show.
    if (this.todo.length) { const i = this.todo[0]; this.job = this.job || this.list[i].snap(); const c = this.job && this.job(9); if (!this.job || c) { this.pics[i] = c; this.job = null; this.todo.shift(); } }
    let busy = this.first; this.first = false; this.list.forEach((w, i) => { const to = w.on && this.pics[i] && this.t > 0.45 + i * 0.13 ? 1 : 0; if (to && !this.v[i] && this.o[i] === 0) { sound.page(i); haptics.tick(0.15); } if (this.o[i] !== to || this.v[i]) { busy = true; const d = to - this.o[i]; this.v[i] += (d * 210 - this.v[i] * 15) * Math.min(dt, 0.05); this.o[i] += this.v[i] * Math.min(dt, 0.05); if (Math.abs(to - this.o[i]) < 0.004 && Math.abs(this.v[i]) < 0.05) { this.o[i] = to; this.v[i] = 0; } } if (this.shake[i]) { busy = true; this.shake[i] = Math.max(0, this.shake[i] - dt * 2.2); } });
    if (this.peekT > 0) { this.peekT -= dt; busy = true; } else if (!this.calm && !this.neat) { this.wait = (this.wait === undefined ? 3 : this.wait) - dt; if (this.wait < 0) { this.wait = 5 + rnd(this.t) * 4; const m = this.list.map((w, i) => i).filter(i => !this.list[i].on); if (m.length) this.peek(m[Math.floor(rnd(this.t * 3) * m.length)]); } }
    if (this.ring > 0) { this.ring = Math.max(0, this.ring - dt); busy = true; }
    return busy || !this.calm && !this.neat && Math.floor(this.t * 6) !== Math.floor((this.t - dt) * 6);
  }
  paint(P, t, q) {
    const C = P.C, neat = this.neat, all = this.all, dusk = this.out === 'juno', wall = all ? C.t('pink', 0.12) : dusk ? C.t('gold', -0.2) : C.t('red', -0.24), trim = all ? 'cream' : C.t('cream', -0.12), T = P.still || neat ? 0 : q;
    // chimney, and what's coming out of it
    if (!neat) { for (let i = 0; i < 3; i++) { const u = (T * 0.16 + i / 3) % 1; P.g.save(); P.g.globalAlpha *= Math.min(1, (1 - u) * 1.6) * 0.8; P.oval(268 + S(u * 5 + i) * 5 + u * 12, 6 - u * 30, 5 + u * 6, 4.4 + u * 5, C.t('stone', 0.3), { ink: 1.8 }); P.g.restore(); } P.shape(poly(255, 4, 281, 4, 280, 40, 256, 40), C.t('red', -0.38), { ink: 3 }); P.shape(poly(251, 0, 285, 0, 285, 9, 251, 9), trim, { ink: 2.6 }); }
    // roof, wall
    card(P, [[3, 44, true], [3, G, true], [170, G + 2], [337, G, true], [337, 44, true]], wall, { t: 5, lift: 9, ink: 3.6 });
    if (!neat) { for (const [x, y] of [[14, 182], [306, 60], [12, 62], [300, 184], [66, 318], [290, 322], [114, 330]]) for (let b = 0; b < 3; b++) P.stroke([x + (b % 2) * 6, y + b * 5, x + 12 + (b % 2) * 5, y + b * 5], 1.6, C.t(all ? 'pink' : dusk ? 'gold' : 'red', all ? -0.12 : dusk ? -0.36 : -0.42), { flat: true }); }
    const roof = [[-13, 48, true], [22, 16, true], [318, 15, true], [353, 48, true]]; card(P, roof, all ? 'teal' : dusk ? C.t('red', -0.3) : C.t('navy', -0.3), { t: 4, lift: 5, ink: 3.4 }); P.clip(roof, () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 19; i++) P.pen(P.line([[-14 + i * 20 + r * 10, 18 + r * 14], [-4 + i * 20 + r * 10, 30 + r * 14], [6 + i * 20 + r * 10, 18 + r * 14]], false), 1.7, C.t(all ? 'teal' : dusk ? 'red' : 'navy', all ? -0.25 : dusk ? -0.5 : 0.12), { flat: true }); });
    const nk = this.ring, come = clamp01(Math.min(nk * 4, (2.4 - nk) * 3)); if (this.out) this.waiting(P, t, come);
    // the way out
    const dk = all ? 1 : 0; P.at(0, G - 324, 1, 0, () => { P.shape(poly(148, 325, 148, 280, 192, 280, 192, 325), all ? C.t('gold', 0.3) : 'ink', { ink: 3 }); if (this.out) this.inside(P, t, come); P.at(149, 0, [dk ? 0.36 : this.out ? 0.6 - come * 0.16 + (P.still ? 0 : S(t * 40) * 0.05 * clamp01(nk - 1.9) * 2) : 1, 1], 0, () => { P.shape(poly(0, 325, 0, 281, 42, 281, 42, 325), 'teal', { ink: 2.8, shade: 3 }); P.shape(poly(9, 295, 33, 295, 33, 301, 9, 301), 'gold', { ink: 1.8 }); P.dot(36, 309, 2.2, 'gold'); }); P.shape([[134, 324, true], [206, 324, true], [211, 333, true], [129, 333, true]], C.t('stone', 0.1), { ink: 2.6 }); });
    if (!neat) { P.at(238, G + 6, 0.29, 0, () => soup(P, 0, 0, 1, { t: P.still ? 1 : t, look: all ? [0, 0] : [-4, -6] })); for (const [x, s] of [[36, 1], [306, 1.1]]) P.shape([[x - 32 * s, G + 9, true], [x - 34 * s, G - 4], [x - 20 * s, G - 15], [x - 8 * s, G - 10], [x + 4 * s, G - 22], [x + 18 * s, G - 13], [x + 30 * s, G - 12], [x + 33 * s, G + 9, true]], C.t('teal', all ? 0.1 : -0.3), { ink: 3, shade: 4 }); }
    // whose floor is it?
    this.floors.forEach((f, r) => { const y = 63 + r * 123; P.at(170, y, 1, neat ? 0 : r ? 0.012 : -0.012, () => { const w = f.length * 6.6 + 16; card(P, [[-w, -10, true], [w, -10, true], [w + 6, 0, true], [w, 11, true], [-w, 11, true], [-w - 6, 0, true]], r ? 'gold' : C.t('navy', -0.5), { t: 2, lift: 2, ink: 2.4 }); P.letters(f, 0, 7, 20, r ? 'ink' : 'cream', { weight: 900, track: 1 }); }); });
    this.list.forEach((w, i) => this.window(P, w, i, t, trim));
    // (what it was found on, if that's not the mode you're on now)
    this.list.forEach((w, i) => { if (w.best && this.o[i] > 0.5) P.at(X(i) + 22, Y(i) + 24, 1, 0.2, () => { card(P, poly(-19, -7, 19, -7, 19, 7, -19, 7), { easy: 'teal', medium: 'gold', hard: 'red', death: '#17111c' }[w.best.id], { t: 1.5, lift: 1, ink: 1.8 }); P.letters(w.best.id === 'death' ? 'DEATH' : w.best.id.toUpperCase(), 0, 4.4, w.best.id === 'medium' ? 10.5 : 12, w.best.id === 'medium' ? 'ink' : 'cream'); }); });
  }
  // Somebody's still in there.
  inside(P, t, come) {
    const C = P.C, w = P.still ? 0 : S(t * (2 + come * 7)) * (0.14 + come * 0.2); if (this.out === 'juno') { for (const x of [177, 186]) P.dot(x, 297, 2.4, 'cream', 3.6); P.limb([188, 312, 198 + come * 3, 306 - come * 4, 201 + come * 5, 298 - come * 8], [6.4, 5.4, 4.6], C.t('navy', -0.35), { ink: 2 }); hand(P, 202 + come * 5, 295 - come * 9, -1.4 + w, C.t('navy', -0.35), 'open', 0.34, {}); }
    else { P.clip(poly(149, 281, 191, 281, 191, 324, 149, 324), () => juno(P, 184, 316, 0.23, { t: P.still ? 1 : t, mood: come > 0.3 ? 'o' : 'smile', look: [-5, 1] })); P.limb([190, 314, 199 + come * 3, 308 - come * 4, 202 + come * 5, 299 - come * 8], [7.6, 6.4, 5.4], 'gold', { ink: 2 }); hand(P, 203 + come * 5, 295 - come * 9, -1.4 + w, C.skinJ, 'open', 0.34); }
  }
  // And somebody isn't: up on the roof, feet dangling. They look down when you knock.
  waiting(P, t, come) {
    const C = P.C, T = P.still ? 1 : t, Y = 20, look = come > 0.3 ? [1, 7] : null, sit = (x, r, leg, shoe, fn) => { const k = q => P.still ? 0 : S(T * 2.3 + r + q * 2.2) * 0.2; P.flat([x - 22, Y + 2, x + 24, Y + 1, x + 20, Y + 10, x - 18, Y + 11], '#17111c', 0.35); P.clip([[x - 60, -70, true], [x + 60, -70, true], [x + 60, Y, true], [x + 24, Y, true], [x, Y + 5], [x - 24, Y, true], [x - 60, Y, true]], fn); P.stroke([x - 20, Y, x, Y + 4.6, x + 20, Y], 2.6); for (const q of [-1, 1]) P.at(x + q * 8, Y + 2, 1, k(q), () => { P.limb([0, 0, q, 9, 0, 19], [9, 8, 7], leg, { ink: 2.2 }); P.shape([[-5.4, 18, true], [4.6, 17, true], [5.6 + q * 2, 25], [-5.4 + q * 2, 25.6]], shoe, { ink: 2 }); }); };
    if (this.out === 'juno') { sit(66, 0, C.t('teal', -0.35), 'red', () => you(P, 66, 4, 0.235, T + 2, { look: look || [3, -3], sad: 1 })); sit(118, 1.4, C.t('navy', 0.05), 'red', () => juno(P, 118, 2, 0.29, { t: T, mood: look ? 'o' : 'smile', look: look || [4, -4], tilt: P.still ? 0 : S(T * 0.9) * 0.05 })); }
    // On your own, with a gap where she ought to be.
    else { sit(82, 0, C.t('teal', -0.35), 'red', () => you(P, 82, 4, 0.235, T, { look: look || [3, 6], sad: 1 })); P.at(126, 13, 1, -0.04, () => { P.shape(poly(-11, -13, 10, -14, 11, 4, -10, 5), 'white', { ink: 2.2, shade: 2 }); P.letters('CHIPS', 0, -1, 8.6, 'red', { neat: true, weight: 900 }); for (const [a, b] of [[-7, -0.2], [-2, 0.05], [3, -0.08], [7, 0.24]]) P.at(a, -13, 1, b, () => P.shape(poly(-1.7, -8, 1.7, -8, 1.7, 2, -1.7, 2), 'gold', { ink: 1.6 })); }); }
  }
  window(P, w, i, t, trim) {
    const C = P.C, o = this.o[i], sh = this.shake[i], jig = P.still ? 0 : S(t * 46) * sh * 0.03, a = (rnd(i * 3 + 1) - 0.5) * (this.neat ? 0 : 0.035) + jig, hw = WW / 2, hh = WH / 2, B = poly(-hw, -hh, hw, -hh, hw, hh, -hw, hh); const crack = i === this.peekAt && this.peekT > 0 ? clamp01(Math.min(this.peekT * 5, (1.7 - this.peekT) * 5)) * 0.3 : 0;
    P.at(X(i), Y(i), 1, a, () => {
      P.shape(poly(-hw - 5, -hh - 5, hw + 5, -hh - 5, hw + 5, hh + 5, -hw - 5, hh + 5), trim, { ink: 2.8 }); P.shape(B, w.on ? C.t('gold', 0.35) : '#120e18', { ink: 2.4 });
      if (w.on && this.pics[i]) P.clip(B, () => { const c = this.pics[i], q = 1 + sh * 0.1, H = WW * c.height / c.width, z = Math.max(1, WH / H) * q; P.g.drawImage(c, -WW * z / 2, -H * z / 2, WW * z, H * z); P.flat([[-hw, -hh, true], [hw, -hh, true], [hw, -hh + 5, true], [-hw + 5, -hh + 5, true], [-hw + 5, hh, true], [-hw, hh, true]], '#17111c', 0.35); });
      else if (crack) { if (w.who === 'shadow') for (const x of [-7, 7]) P.dot(x, -4, 3.4, 'cream', 5.2); else peer(P, 0, -4, 5.4, { look: [clamp01((this.look[0] - X(i)) / 200 + 0.5) * 4 - 2, 1] }); }
      P.pen(P.line(B, true), 2.6);
      // shutters: shut, open flat against the wall, or open just a crack
      const k = w.on ? o : crack, col = w.who === 'shadow' ? C.t('navy', 0.06) : 'teal'; for (const s of [-1, 1]) { const u = Math.cos(k * Math.PI * 0.9); P.at(s * hw, 0, [-s * (Math.abs(u) < 0.12 ? 0.12 : u) * (u < 0 ? 0.36 : 1), 1], 0, () => { const d = poly(-1, -hh - 1, hw + 0.5, -hh - 1, hw + 0.5, hh + 1, -1, hh + 1); P.shape(d, u < 0 ? C.t(col, -0.2) : col, { ink: 2.6 }); for (let n = 0; n < 6; n++) P.stroke([5, -hh + 7 + n * 9.2, hw - 5, -hh + 7 + n * 9.2], 1.8, C.t(col, -0.32), { flat: true }); }); }
      if (!w.on && k < 0.12) P.letters('?', 0, 17, 50, 'gold', { weight: 900, edge: 7 });
      // the sill
      P.shape([[-hw - 9, hh + 4, true], [hw + 9, hh + 3, true], [hw + 7, hh + 11, true], [-hw - 7, hh + 11, true]], trim, { ink: 2.4 });
    });
    if (w.on) P.letters(w.name, X(i), Y(i) + 58, 16, this.all || this.out === 'juno' ? 'ink' : 'cream', { neat: true, alpha: clamp01(o) });
  }
}

// The moon, on a bit of thread. It's got two sides.
export class Moon extends Toy {
  constructor() { super(84, 104, { over: [60, 10, 4, 10], cls: 'moon0', tag: 'button', fps: 18 }); this.box.type = 'button'; this.box.setAttribute('aria-label', 'The moon'); this.a = 0; this.to = 0; this.sw = 0.5; this.vs = 0; this.box.onclick = () => { this.to += Math.PI; this.vs += 1.6; sound.unlock(); sound.page(2); haptics.tick(0.35); if (Math.round(this.to / Math.PI) % 2) sound.prod('mo', 1); }; }
  move(dt) { this.a += (this.to - this.a) * Math.min(1, dt * 6); this.vs += (-this.sw * 14 - this.vs * 1.1) * dt; this.sw += this.vs * dt; return Math.abs(this.vs) > 0.004 || Math.abs(this.to - this.a) > 0.01 || Math.floor(this.t * 5) !== Math.floor((this.t - dt) * 5); }
  paint(P, t) { const C = P.C, u = Math.cos(this.a); P.at(42, -60, 1, P.still ? 0 : this.sw * 0.14, () => { P.stroke([0, 0, 0, 82], 2, C.t('stone', 0.2), { flat: true }); P.at(0, 116, [Math.abs(u) < 0.08 ? 0.08 : Math.abs(u), 1], 0, () => { const d = Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * 6.283) * 34, S(i / 14 * 6.283) * 34 * (1 + rnd(i) * 0.03)]); card(P, d, u > 0 ? 'cream' : C.t('navy', -0.4), { t: 3, lift: 5, ink: 3 }); if (u > 0) { P.clip(d, () => { for (const [x, y, r] of [[-16, -14, 7], [16, 16, 8], [18, -14, 4], [-12, 20, 4]]) P.oval(x, y, r, r * 0.86, C.t('cream', -0.12), { ink: 0 }); }); P.stroke([-13, 0, -8, 3, -3, 0], 2.2); P.stroke([4, 0, 9, 3, 14, 0], 2.2); P.stroke([-3, 11, 2, 13, 7, 11], 2); } else P.clip(d, () => mo(P, 0, 40, 0.34, { t: P.still ? 1 : t, look: [-4, 6], eyes: 1, noArms: true, still: P.still })); }); }); }
}
// A star for every clue, hung across the sky. Lit if you found it, and just a
// dotted line where one ought to be if you didn't. They jingle.
export class Stars extends Toy {
  constructor(got) { super(208, 84, { over: [70, 6, 6, 6], cls: 'stars0', fps: 20 }); this.got = got; this.sw = got.map((_, i) => [0.5 - rnd(i) * 0.9, 0, 0]); this.c.setAttribute('role', 'img'); this.c.setAttribute('aria-label', `${got.filter(Boolean).length} of ${got.length} stars lit`); let last = -1; const hit = e => { const [x, y] = this.at(e); let b = -1, bd = 26; got.forEach((_, i) => { const [X, Y] = this.spot(i), d = Math.hypot(x - X, y - Y); if (d < bd) { bd = d; b = i; } }); if (b < 0) { last = -1; return; } if (b === last) return; last = b; this.sw[b][1] += (x < this.spot(b)[0] ? 1 : -1) * 5; this.sw[b][2] = 1; sound.unlock(); got[b] ? sound.star(b) : sound.scribble(); haptics.tick(got[b] ? 0.4 : 0.2); }; this.c.addEventListener('pointerdown', hit); this.c.addEventListener('pointermove', hit); this.c.addEventListener('pointerleave', () => { last = -1; }); this.c.style.touchAction = 'pan-y'; }
  spot(i) { const n = this.got.length; return [14 + (i + 0.5) * (180 / n), [30, 58, 38, 66, 26, 52, 34, 62][i % 8]]; }
  move(dt) { let go = false; for (const s of this.sw) { s[1] += (-s[0] * 26 - s[1] * 1.5) * dt; s[0] += s[1] * dt; s[2] = Math.max(0, s[2] - dt * 1.6); if (Math.abs(s[1]) > 0.02 || s[2]) go = true; } return go || Math.floor(this.t * 4) !== Math.floor((this.t - dt) * 4); }
  paint(P) {
    const C = P.C; this.got.forEach((on, i) => { const [x, y] = this.spot(i), [a, , f] = this.sw[i], r = on ? 13 + (P.still ? 0 : (P.pose + i * 3) % 7 === 0 ? 1.2 : 0) + f * 3 : 10.5; P.at(x, -70, 1, P.still ? 0 : a * 0.09, () => { const Y = y + 70, d = Array.from({ length: 10 }, (_, j) => { const q = j / 10 * 6.283 - 1.571 + (rnd(i) - 0.5) * 0.5, R = j % 2 ? r * 0.5 : r; return [Math.cos(q) * R, Y + S(q) * R, true]; }); P.stroke([0, 0, 0, Y - r * 0.8], 1.6, C.t('stone', on ? 0.2 : -0.1), { flat: true });
      if (on) { card(P, d, f > 0.3 ? C.t('gold', 0.35) : 'gold', { t: 2.4, lift: 4, ink: 2.6 }); if (f > 0.2 && !P.still) for (let j = 0; j < 5; j++) { const q = j / 5 * 6.283 - 1.571 + 0.63, l = r + 5 + (1 - f) * 8; P.stroke([Math.cos(q) * l, Y + S(q) * l, Math.cos(q) * (l + 5 * f), Y + S(q) * (l + 5 * f)], 2.2, 'cream', { flat: true }); } } else { const q = [...d, d[0]]; for (let j = 0; j < 10; j++) { const [X1, Y1] = q[j], [X2, Y2] = q[j + 1]; P.stroke([X1, Y1, X1 + (X2 - X1) * 0.55, Y1 + (Y2 - Y1) * 0.55], 1.8, C.t('stone', 0.1), { flat: true }); } } }); });
  }
}
// Everybody's out, and the sun's come up. Poke it and it spins.
export class Sun extends Moon {
  constructor() { super(); this.box.setAttribute('aria-label', 'The sun'); this.box.classList.add('sun0'); }
  paint(P, t) { const C = P.C, a = this.a; P.at(42, -60, 1, P.still ? 0 : this.sw * 0.14, () => { P.stroke([0, 0, 0, 78], 2, C.t('gold', 0.4), { flat: true }); P.at(0, 108, 0.84, 0, () => {
    P.at(0, 0, 1, a + (P.still ? 0 : (P.pose % 4 < 2 ? 1 : -1) * 0.03), () => { const d = Array.from({ length: 24 }, (_, i) => { const q = i / 24 * 6.283, r = i % 2 ? 31 : 45 + rnd(i) * 5; return [Math.cos(q) * r, S(q) * r, true]; }); card(P, d, 'red', { t: 3, lift: 5, ink: 3 }); });
    const f = Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * 6.283) * 29, S(i / 16 * 6.283) * 29]); P.shape(f, 'gold', { ink: 3, shade: 4 }); const wide = Math.abs(this.to - a) > 0.4; for (const s of [-1, 1]) { if (wide) P.dot(s * 9, -3, 3.4, 'ink'); else P.stroke([s * 9 - 5, -4, s * 9, 0, s * 9 + 5, -4], 2.6); P.oval(s * 18, 7, 4.4, 3, C.t('red', 0.25), { ink: 0 }); } P.stroke([-8, 9, 0, 15, 8, 9], 2.8);
  }); }); }
}
