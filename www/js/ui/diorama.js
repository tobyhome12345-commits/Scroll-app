// The title screen's paper theatre: sheets of card, one behind the other, that
// slide past each other when you tilt the phone or drag. Each sheet's its own
// canvas, and only the ones with something going on get redrawn.
import { Ink, lerp, clamp01, ease, rnd, poly, mix, TAU } from '../art/ink.js';
import { card, tape, stitches, hole, peer, curl, sheetPts, jag, under, cutout, shift, step, pencil } from '../art/paper.js';
import { juno, soup, shadow, mo, hand } from '../art/cast.js';
import { feedling, hooks } from '../art/creature.js';
import { endcard, ORDER } from '../art/endcards.js';
import { phone, mug } from '../art/props.js';
import { calm, poses } from './motion.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
const S = Math.sin, R = [30, 292, 218, 190], HOLE = [[30, 292, true], [138, 289], [247, 293, true], [249, 390], [246, 482, true], [140, 485], [31, 481, true], [28, 390]];
const DEEP = { sky: 0.12, town: 0.3, wall: 0.5, line: 0.74, desk: 0.68, folk: 0.86, back: 1, phone: 1.18, front: 1.3, logo: 1.08, frame: 0.86 };

export class Diorama {
  // o: {time, mode, who, mate, stuck, cards:{kind:true}, been, hurt 0..4, healed, found:[ids], tiny}
  constructor(root, o) {
    this.root = root; this.o = o; this.t = 0; this.x = this.y = 0; this.to = [0, 0]; this.look = [0, 0]; this.idle = 0; this.lit = true; this.pop = 0; this.duck = 0; this.away = 0; this.rock = 0; this.eyeO = 0; this.neat = document.body.classList.contains('tidy'); this.fit();
    this.tilt = e => { if (e.gamma === null || this.drag) return; const g = e.gamma, b = e.beta; if (!this.rest) this.rest = [g, b]; this.rest[0] += (g - this.rest[0]) * 0.004; this.rest[1] += (b - this.rest[1]) * 0.004; this.to = [clamp01((g - this.rest[0]) / 44 + 0.5) * 2 - 1, clamp01((b - this.rest[1]) / 44 + 0.5) * 2 - 1]; }; window.addEventListener('deviceorientation', this.tilt);
  }
  end() { window.removeEventListener('deviceorientation', this.tilt); for (const l of this.L) l.c.remove(); this.L = []; }

  // ── the sheets ───────────────────────────────────────
  fit() {
    for (const l of this.L || []) l.c.remove(); this.L = []; const w = this.root.clientWidth, h = this.root.clientHeight, u = this.u = w / 400, dpr = Math.min(2, window.devicePixelRatio || 1); this.px = u * dpr; this.shots = this.snaps = null; this.h = h / u; this.dy = this.h - 888; this.top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) / u || 0; const o = this.o, N = this.neat, dy = this.dy;
    const add = (id, z, box, fps, fn, still) => { const c = document.createElement('canvas'), k = u * dpr, [x, y, W, H] = box; c.className = 'lay'; c.width = Math.round(W * k); c.height = Math.round(H * k); Object.assign(c.style, { left: x * u + 'px', top: y * u + 'px', width: W * u + 'px', height: H * u + 'px' }); this.root.append(c); const l = { id, z: DEEP[z], c, k, box, fps, fn, wait: 0, still }; this.L.push(l); return l; };
    // (The room hangs off the bottom of the screen; the letters hang from the top.)
    add('sky', 'sky', [14, 274 + dy, 250, 226], 6, this.sky); add('town', 'town', [14, 274 + dy, 250, 226], 5, this.town);
    add('wall', 'wall', [-16, -16, 432, this.h + 32], 0, this.wall); if (!N && !o.healed) add('eyes', 'wall', [20, 250 + dy, 380, 330], 6, this.eyes);
    if (!N) add('drapes', 'line', [-20, 258 + dy, 300, 270], 5, this.drapes);
    add('desk', 'desk', [190, 280 + dy, 230, 360], 0, this.desk); if (o.been && Object.keys(o.cards).length) { this.lineY = Math.max(266 + dy, 266 + this.top * 0.5); add('line', 'line', [-20, this.lineY - 14, 440, 118], 0, this.washing); }
    if (o.who || o.mate || o.tiny) add('folk', 'folk', [-20, 380 + dy, 440, 300], 5, this.folk);
    add('back', 'back', [-24, 520 + dy, 448, 384], 0, this.back); add('phone', 'phone', [70, 452 + dy, 300, 300], 12, this.phone); add('front', 'front', [-28, 664 + dy, 456, 250], 0, this.front);
    add('logo', 'logo', [-10, -12, 420, 292 + this.top], 0, this.logo); if (!N) add('frame', 'frame', [-24, -24, 448, this.h + 48], 0, this.frameArt);
    this.hang(); for (const l of this.L) this.paint(l); this.slide();
  }
  paint(l) { const g = l.c.getContext('2d'), [x, y] = l.box, k = l.k, T = calm() ? 1 : this.t; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, l.c.width, l.c.height); g.setTransform(k, 0, 0, k, -x * k, -y * k); const P = new Ink(g, 0); P.still = calm(); P.pose = Math.floor(T * 8); P.boil = P.still || !l.fps ? 0 : Math.floor(T * 4) % 3; if (l.id === 'logo' || l.id === 'line' || l.id === 'frame') l.fn.call(this, P, T, step(T)); else { g.translate(0, this.dy); l.fn.call(this, P, T, step(T)); } l.dirty = false; }
  get(id) { return this.L.find(l => l.id === id); }
  redo(...ids) { for (const l of this.L) if (ids.includes(l.id)) l.dirty = true; }
  // Everything slides by how close it is. This part's smooth; the drawings aren't.
  slide() { const a = 22 * this.u; for (const l of this.L) { const d = l.z - 0.5, X = d * a * this.x, Y = d * a * 0.62 * this.y; if (!this.gone) l.c.style.transform = `translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0)`; } }

  frame(dt) {
    if (this.gone || !this.L.length) return; const C = calm(); this.t += dt; this.idle += dt; const sway = C || this.drag ? 0 : 0.16; if (C) this.to = [0, 0]; const tx = this.to[0] + S(this.t * 0.5) * sway, ty = this.to[1] + S(this.t * 0.37 + 1) * sway * 0.6, f = Math.min(1, dt * 7); this.x += (tx - this.x) * f; this.y += (ty - this.y) * f; if (!C) this.slide();
    if (!this.drag && !this.tilting) { this.to[0] *= 1 - Math.min(1, dt * 1.4); this.to[1] *= 1 - Math.min(1, dt * 1.4); }
    this.pop = Math.max(0, this.pop - dt); this.duck = Math.max(0, this.duck - dt); this.rock = Math.max(0, this.rock - dt * 1.3); this.sulk = this.idle > 11 && this.idle < 26 ? Math.min(1, (this.sulk || 0) + dt * 3) : Math.max(0, (this.sulk || 0) - dt * 4); this.up = lerp(this.up === undefined ? 0 : this.up, this.duck > 0 ? 0 : 1, Math.min(1, dt * (this.duck > 0 ? 20 : 7)));
    // Leave it alone for a bit, and the O opens its eye.
    const want = this.shut > 0 || this.neat ? 0 : this.o.mode === 'death' || this.o.mode === 'hard' ? 1 : this.idle > 5 ? 1 : 0; this.shut = Math.max(0, (this.shut || 0) - dt); const was = this.eyeO; this.eyeO += Math.sign(want - this.eyeO) * Math.min(Math.abs(want - this.eyeO), dt * 3.4); if (was !== this.eyeO || this.eyeO > 0 && (this.lookT = (this.lookT || 0) + dt) > 0.12 && !C) { this.lookT = 0; this.redo('logo'); }
    if (this.swing(dt)) this.redo('logo'); if (this.sway(dt)) this.redo('line');
    for (const l of this.L) { l.wait -= dt; if (l.dirty && l.wait <= 0) { this.paint(l); l.wait = 1 / 24; } else if (l.fps && l.wait <= 0 && !(C && l.drawn)) { this.paint(l); l.drawn = true; l.wait = (C ? 3 : 1) / l.fps; } }
  }

  // ── what's outside ───────────────────────────────────
  sky(P, t, q) {
    const C = P.C, o = this.o, T = o.time, m = { easy: 0, medium: 1, hard: 2, death: 3 }[o.mode], c = T === 'dawn' ? C.t('gold', 0.42) : T === 'dusk' ? C.t('red', 0.22) : m > 2 ? C.t('ink', 0.02) : C.t('navy', m > 1 ? -0.4 : -0.16); P.flat(poly(0, 260, 280, 260, 280, 520, 0, 520), c); const L = this.look;
    if (T === 'dawn') { for (let i = 0; i < 12; i++) { const a = -Math.PI + i / 11 * Math.PI; P.flat([[138, 420, true], [138 + Math.cos(a) * 220, 420 + S(a) * 220, true], [138 + Math.cos(a + 0.13) * 220, 420 + S(a + 0.13) * 220, true]], C.t('gold', 0.2)); } P.at(178, 366 + S(q) * 2, 1, 0, () => { P.oval(0, 0, 30, 30, 'gold', { ink: 3, shade: 4 }); P.stroke([-14, -2, -9, -7, -4, -2], 2.6); P.stroke([4, -2, 9, -7, 14, -2], 2.6); P.stroke([-8, 8, 0, 14, 8, 8], 2.6); }); return; }
    const str = (x, y) => P.stroke([x, 262, x, y], 1.6, C.t('cream', -0.3), { flat: true }); if (T !== 'dusk') for (const [i, x, y] of [[0, 62, 322], [1, 102, 346], [2, 226, 330], [3, 154, 316], [4, 44, 372], [5, 236, 392]]) { if (m > 1 && i % 2) continue; str(x, y); const a = S(q * 0.9 + i) * 0.2, r = 7 - i % 3; P.at(x, y, 1, a, () => { const d = []; for (let j = 0; j < 10; j++) { const b = j / 10 * TAU - TAU / 4, z = j % 2 ? r * 0.45 : r; d.push([Math.cos(b) * z, S(b) * z, true]); } P.shape(d, 'cream', { ink: 1.8 }); }); }
    // The moon's got opinions about your difficulty.
    const mx = T === 'dusk' ? 190 : 192, my = 348 + S(q * 0.7) * 1.5; if (T !== 'dusk') str(mx, my - 24); P.at(mx, my, T === 'dusk' ? 1.25 : 1, S(q * 0.7) * 0.07, () => {
      if (T === 'dusk') { P.oval(0, 14, 32, 32, 'gold', { ink: 3 }); return; } P.oval(0, 0, 27, 27, m > 2 ? C.t('red', 0.1) : 'cream', { ink: 3, shade: 6 }); if (m < 3) for (const [x, y, r] of [[13, -12, 4], [-15, 10, 5], [12, 13, 3]]) P.oval(x, y, r, r, C.t('cream', -0.14), { ink: 0 });
      if (m === 0) { P.stroke([-13, -3, -8, 1, -3, -3], 2.4); P.stroke([4, -3, 9, 1, 14, -3], 2.4); P.stroke([-5, 9, 1, 13, 7, 9], 2.4); } else if (m === 1) { for (const x of [-7, 9]) { P.oval(x, -3, 5.4, 6, 'white', { ink: 2 }); P.dot(x + L[0] * 2, -2 + L[1] * 2, 2.6, 'ink'); } P.stroke([-4, 11, 1, 10, 6, 11], 2.4); } else if (m === 2) { for (const x of [-8, 9]) { P.oval(x, -3, 6.6, 7.4, 'white', { ink: 2 }); P.dot(x + L[0] * 3, -2 + L[1] * 3, 2.2, 'ink'); } P.oval(1, 13, 3.6, 4.6, 'ink', { ink: 0 }); } else { P.shape([[-21, 0, true], [0, -14], [21, 0, true], [0, 14]], 'white', { ink: 2.6 }); P.dot(L[0] * 7, L[1] * 4, 7.6, 'ink'); P.dot(L[0] * 7, L[1] * 4, 3, 'red'); }
    });
  }
  town(P, t, q) {
    const C = P.C, T = this.o.time, day = T === 'dawn', m = { easy: 0, medium: 1, hard: 2, death: 3 }[this.o.mode], b = (x, y, w, c, kx, seed, roof) => {
      const d = roof ? [[x, y + 12, true], [x + w / 2, y - 14, true], [x + w, y + 12, true], [x + w, 540, true], [x, 540, true]] : poly(x, y, x + w, y + 2, x + w, 540, x, 540); card(P, d, c, { t: 3, lift: 5, ink: 2.8 }); const n = Math.floor((w - 10) / 19), gx = (w - n * 19) / 2 + 3; for (let r = 0; r < 6; r++) for (let i = 0; i < n; i++) {
        const X = x + gx + i * 19, Y = y + 16 + r * 24, s = rnd(seed + r * 3.7 + i * 1.9), on = !day && s > 0.42; if (m > 1 && !day && s > (m > 2 ? 0.35 : 0.72)) { const bl = S(q * 1.1 + s * 60) > 0.96 ? 0.12 : 1; P.shape([[X - 1, Y + 7, true], [X + 6, Y + 7 - 6 * bl, false], [X + 13, Y + 7, true], [X + 6, Y + 7 + 6 * bl, false]], 'cream', { ink: 1.6 }); if (bl > 0.5) { P.dot(X + 6 + this.look[0] * 2.4, Y + 7 + this.look[1] * 2, 2.8, 'ink'); if (m > 2) P.dot(X + 6 + this.look[0] * 2.4, Y + 7 + this.look[1] * 2, 1.1, 'red'); } continue; }
        P.flat(poly(X, Y, X + 12, Y, X + 12, Y + 14, X, Y + 14), on ? (this.out && s > this.out ? C.t(c, -0.4) : 'gold') : day ? C.t(c, 0.4) : C.t(c, -0.42)); if (on) P.stroke([X + 6, Y, X + 6, Y + 14], 1.4, C.t(c, -0.3), { flat: true }); } };
    const c = day ? ['pink', 'red', 'teal'] : T === 'dusk' ? [C.t('brown', 0.1), C.t('red', -0.2), 'navy'] : [C.t('navy', 0.14), C.t('teal', -0.45), C.t('brown', -0.25)]; b(18, 398, 62, c[0], 0, 3); b(200, 408, 70, c[0], 0, 9, 1); b(66, 420, 74, c[1], 1, 5, 1); b(146, 386 + 34, 62, c[2], 1, 14);
    if (m > 2 && !day) { P.at(0, 402, 0.72, 0, () => { hooks(P, 100, 1, 1, t); hooks(P, 268, -1, 1, t); }); }
    else if (m < 2) P.at(104, 407, 0.42, 0, () => { P.shape([-14, 0, -20, -14, -10, -26, 4, -24, 10, -10, 26, -4, 12, 2], C.t('stone', 0.15), { ink: 4 }); P.shape('4,-24 10,-34 20,-28 14,-20', C.t('stone', 0.15), { ink: 4 }); P.dot(13, -29, 2.4, 'ink'); P.shape('19,-29 28,-26 19,-24', 'gold', { ink: 2.4 }); });
  }

  // ── your room ────────────────────────────────────────
  get wallC() { return T => T === 'dawn' ? ['pink', 0.3] : T === 'dusk' ? ['teal', -0.1] : ['navy', T === 'late' ? -0.22 : 0.02]; }
  wall(P) {
    const C = P.C, o = this.o, T = o.time, w = C.t(...this.wallC(T)), g = P.g, day = T === 'dawn', dy = this.dy, top = -dy - 40; P.flat(poly(-40, top, 440, top, 440, 960, -40, 960), w);
    if (!this.neat) P.brush(null, day ? C.t('pink', 0.5) : C.t(...[this.wallC(T)[0], 0.12]), { n: 14, a: 1.32, len: 210, w: 26, alpha: 0.3, seed: 5, box: [0, top, 400, 560 - top] });
    // skirting board and floor
    P.flat(poly(-40, 556, 440, 552, 440, 960, -40, 960), C.t('brown', day ? 0.25 : -0.45)); P.shape(poly(-40, 536, 440, 532, 440, 553, -40, 557), C.t(w, day ? 0.3 : 0.12), { ink: 3 });
    // The window's really cut out: that's a hole, with the street behind it.
    g.save(); g.globalCompositeOperation = 'destination-out'; P.flat(HOLE, 'ink'); g.restore(); P.clip(HOLE, () => { P.pen(P.line(shift(HOLE, 3, 5), true), 13, C.t(w, -0.42)); P.pen(P.line(shift(HOLE, 7, 11), true), 7, '#17111c'); }); P.pen(P.line(HOLE, true), 3);
    const f = day ? 'cream' : C.t('sage', -0.12), bar = d => card(P, d, f, { t: 3, lift: 6, ink: 2.8 }); bar(poly(133, 290, 143, 290, 144, 484, 134, 484)); bar(poly(28, 380, 249, 378, 249, 388, 28, 390)); bar(poly(20, 282, 257, 281, 256, 294, 21, 295)); bar(poly(21, 288, 32, 288, 33, 486, 22, 486)); bar(poly(245, 288, 256, 288, 255, 486, 244, 486)); bar(poly(10, 480, 268, 478, 270, 494, 8, 496));
    this.damage(P, w); P.grain();
  }
  // The further you've got, the worse the paper's holding up. Get everyone out, and it's been mended. You can tell.
  damage(P, w) {
    const C = P.C, o = this.o, h = o.hurt, N = this.neat; if (N) return; const RIP = [[404, 296], [372, 312], [346, 300], [322, 330], [292, 326], [274, 352]], face = C.t(w, 0.1);
    if (o.healed) {
      // sewn up, and patched
      P.stroke(RIP.flat(), 3, C.t(w, -0.4), { flat: true }); stitches(P, RIP.flat(), { color: 'teal', gap: 13, len: 8 }); tape(P, 330, 318, 46, 1.1, { h: 16 }); tape(P, 380, 306, 40, 1.3, { h: 16, color: C.t('teal', 0.5) }); P.at(66, 518, 1, 0.12, () => { card(P, sheetPts(-22, -15, 44, 31, { seed: 5 }), 'gold', { t: 2, lift: 3, ink: 2.4 }); stitches(P, [-18, -11, 18, -11, 18, 12, -18, 12, -18, -11], { gap: 9, len: 4.5, color: 'red' }); }); return;
    }
    if (h > 1) hole(P, 66, 516, 19, { seed: 4, face }); if (h > 2) hole(P, 286, 520, 15, { seed: 8, face });
    if (h > 3) { const up = RIP.map(([x, y], i) => [x, y - (i === RIP.length - 1 ? 0 : 9 + (i % 2) * 5), true]), lo = RIP.map(([x, y], i) => [x, y + (i === RIP.length - 1 ? 0 : 13 + (i % 3) * 5), true]).reverse(), d = [...up, ...lo]; P.shape(d.map(([x, y, c], i) => [x, y + (i < up.length ? -4 : 5), c]), 'white', { ink: 2.2 }); P.shape(d, '#14101b', { ink: 2.6 }); P.shape([...lo.map(([x, y]) => [x, y + 1, true]), [276, 354, true], [300, 372, true], [330, 362, true], [356, 380, true], [404, 350, true]], face, { ink: 2.6, shade: 3 }); }
    else if (h > 0) { P.stroke([404, 296, 380, 306, 362, 300, 346, 312], 2.6, C.t(w, -0.45)); if (h > 2) tape(P, 372, 304, 34, 1.2, { h: 15, off: 0.45 }); }
  }
  // Somebody's behind the wallpaper.
  eyes(P, t, q) {
    const h = this.o.hurt, L = this.look, m = this.o.mode, one = (x, y, r, s, on) => { if (!on) return; const c = q * 0.6 + s * 7, open = S(c) > -0.2 && this.away <= 0 ? (S(c * 6) > 0.97 ? 0.1 : 1) : 0; if (open) peer(P, x, y, r, { look: L, open, red: m === 'death' }); }; one(66, 516, 5.4, 1, h > 1); one(286, 520, 4.2, 2, h > 2); one(352, 310, 5, 3, h > 3);
    // Turn the lamp off, and count them.
    if (!this.lit) for (let i = 0; i < 3 + { easy: 0, medium: 2, hard: 4, death: 7 }[m]; i++) { const x = [300, 356, 262, 330, 288, 378, 48, 216, 318, 100][i], y = [398, 372, 408, 290, 350, 330, 530, 516, 520, 518][i]; if (S(q * 1.3 + i * 2) > 0.985 || this.away > 0) continue; peer(P, x, y, 4 + (i % 3) * 1.6, { look: L, red: m === 'death', white: this.o.mode === 'easy' ? 'gold' : 'cream' }); }
    this.away = Math.max(0, this.away - 1 / 6);
  }
  drapes(P, t, q) {
    const C = P.C, day = this.o.time === 'dawn', c = day ? 'cream' : C.t('teal', this.o.time === 'dusk' ? -0.42 : -0.3), sw = S(q * 0.9) * (day ? 7 : 2.5) + S(q * 16) * this.rock * 9; P.limb('-16,276 268,273', [6, 6], C.t('brown', day ? 0 : -0.2), { ink: 2.6 }); P.oval(270, 273, 6, 6, 'gold', { ink: 2.4 });
    const side = (x, s) => { const d = [[x, 276, true], [x + s * 42, 276, true], [x + s * 36 + sw * 0.3, 390, false], [x + s * 48 + sw, 508, true]]; for (let i = 3; i >= 0; i--) d.push([x + s * i * 13 + sw * (0.4 + i * 0.12) - (i ? 0 : s * 3), 508 + (i % 2 ? 9 : 0) + 4, false]); under(P, d, 7); P.shape(d, c, { ink: 3.2, shade: [s * 5, 4] }); for (const u of [0.32, 0.66]) P.stroke([x + s * 42 * u, 284, x + s * (38 * u) + sw * 0.3, 390, x + s * (46 * u) + sw * 0.8, 500], 2, C.t(c, -0.35)); }; side(-8, 1); side(262, -1);
  }
  desk(P) {
    const C = P.C, o = this.o, day = o.time === 'dawn', d = day ? 0 : -0.25, on = this.lit && !day, w = C.t('brown', day ? 0.15 : -0.15);
    P.limb([214, 446, 212, 640], [11, 10], C.t(w, -0.2), { ink: 3 }); card(P, poly(200, 432, 424, 426, 424, 442, 200, 449), w, { t: 5, lift: 9, ink: 3.4 });
    // the lamp (tap it)
    P.oval(372, 425, 20, 5, 'ink', { ink: 0 }); P.limb('372,424 386,368 352,338', [6, 6], 'ink', { ink: 1.6 }); if (on) P.light('318,356 366,346 404,424 224,430', 0.34, C.t('gold', 0.5)); P.at(343, 340, 1, 0.05, () => { P.oval(-2, 12, 9, 8, on ? 'white' : C.t('gold', 0.2), { ink: 2.4 }); card(P, [[-27, 14, true], [-12, -16], [16, -20], [25, 6, true]], C.t('red', d * 0.4), { t: 0, lift: 5, ink: 3.2, shade: 4 }); }); P.stroke([392, 388, 393, 402], 1.8, 'cream'); P.dot(393, 404, 2.6, 'gold');
    if (this.neat) return; for (const [x, y, W, c] of [[228, 418, 62, 'red'], [232, 404, 54, 'gold'], [226, 390, 60, 'teal']]) card(P, poly(x, y, x + W, y - 1, x + W, y + 12, x, y + 13), C.t(c, d * 0.7), { t: 2, lift: 3, ink: 2.6 }); mug(P, 312, 426, 0.66, { color: C.t('pink', d), chip: false });
    // your hoodie, on the back of the chair
    const n = C.t('navy', day ? 0.1 : -0.38), ln = day ? undefined : C.t('navy', 0.28); P.at(16, 0, 1, 0, () => { under(P, [[246, 492], [258, 464], [306, 430], [354, 464], [368, 492], [372, 640], [242, 640]], 8); P.shape('246,492 258,464 306,452 354,464 368,492 374,650! 238,650!', n, { shade: 8, dark: 0.5, line: ln, ink: 3 }); P.shape('274,472 280,438 306,428 334,438 340,472 306,486', C.t('navy', day ? 0.05 : -0.5), { shade: 4, line: ln, ink: 3 }); P.stroke('296,484 293,520', 2.8, 'cream'); P.stroke('316,484 320,546', 2.8, 'cream'); });
  }
  // Whoever's with you. They're cut out and stood up, like everything else in here.
  // Each pose of a cut-out only gets cut out once. Then it's a pile of photos to flick through.
  photo(P, key, x, y, w, h, fn) { const m = this.shots || (this.shots = new Map()), pad = 22, z = this.px; let c = m.get(key); if (!c) { if (m.size > 40) m.delete(m.keys().next().value); c = document.createElement('canvas'); c.width = Math.ceil((w + pad * 2) * z); c.height = Math.ceil((h + pad * 2) * z); const g = c.getContext('2d'); g.setTransform(z, 0, 0, z, (pad - x) * z, (pad - y) * z); const Q = new Ink(g, 0); Q.still = P.still; Q.boil = P.boil; fn(Q); m.set(key, c); } P.g.drawImage(c, x - pad, y - pad, w + pad * 2, h + pad * 2); }
  folk(P, t, q) {
    const C = P.C, o = this.o, u = P.still ? 0 : Math.floor(t * 2) % 8, T = P.still ? 1 : u * 0.5 + 0.02, lk = this.look.map(v => Math.round(v * 1.5) / 1.5), h = this.hop && this.hop.t < 0.6 ? this.hop : null, j = who => h && h.who === who ? Math.abs(S(h.t * 11)) * 13 * (1 - h.t / 0.6) : 0;
    if (o.mate) P.at(0, -j('juno'), 1, h && h.who === 'juno' ? S(h.t * 22) * 0.05 : S(q * 0.8) * 0.012, () => { this.photo(P, 'j' + u + lk + !!j('juno'), 6, 414, 172, 190, P => cutout(P, 6, 414, 172, 190, () => juno(P, 92, 560, 0.94, { t: T, mood: j('juno') ? 'grin' : 'smile', look: [lk[0] * 3, lk[1] * 2] }), { rim: 5 })); tape(P, 50, 584, 40, 0.5, { h: 16, color: 'pink' }); });
    if (o.time === 'dawn') P.at(0, -j('soup'), 1, 0, () => { const doze = this.idle > 6; this.photo(P, 's' + u + lk + !!j('soup') + doze, 254, 494, 142, 110, P => cutout(P, 254, 494, 142, 110, () => { soup(P, o.tiny ? 306 : 322, 588, 0.8, { t: T, pose: 'loaf', eyes: j('soup') ? 1 : 0 }); if (o.tiny) mo(P, 378, 590, 0.27, { t: T, noArms: true, eyes: doze ? 0 : 1, look: [lk[0] * 6, lk[1] * 4], mood: 'happy' }); }, { rim: 4 })); });
    if (o.who) { const hi = !!(h && h.who === 'shadow'), wk = Math.round(clamp01(Math.max(S(t * 0.5) * 1.6 - 0.9, hi ? 1 : 0)) * 3) / 3; this.photo(P, 'x' + u + wk + hi, -8, 384, 210, 240, P => cutout(P, -8, 384, 210, 240, () => shadow(P, 98, 690, 0.8, { t: T, wake: Math.max(0.25, wk), wave: hi ? 1 : 0, solid: 1, color: C.t('navy', -0.62) }), { rim: 3.4, torn: true, color: C.t('cream', -0.12), seed: 3 })); }
  }
  // The quilt. Every secret you've found gets sewn on as a patch.
  back(P) {
    const C = P.C, o = this.o, day = o.time === 'dawn', dk = day ? 0.05 : -0.26, d = [[-40, 920, true], [-40, 604, true], [20, 562], [120, 541], [220, 552], [330, 535], [440, 566, true], [440, 920, true]]; card(P, d, C.t('red', dk), { t: 6, lift: -8, ink: 4 }); if (this.neat) return;
    const top = x => x < 20 ? 566 : x < 120 ? lerp(562, 541, (x - 20) / 100) : x < 220 ? lerp(541, 552, (x - 120) / 100) : x < 330 ? lerp(552, 535, (x - 220) / 110) : lerp(535, 560, (x - 330) / 110); P.clip(d, () => { let n = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { if ((r + i) % 2) continue; const x = 8 + i * 60 + r * 4, y = top(x + 26) + 22 + r * 58, mid = x > 118 && x < 236, c = ['gold', 'teal', 'pink', 'navy'][(i + r) % 4]; P.at(x + 27, y + 26, 1, (rnd(i + r * 9) - 0.5) * 0.16, () => { card(P, sheetPts(-26, -25, 52, 50, { seed: i + r * 7, wob: 2 }), C.t(c, dk * 0.8), { t: 1.5, lift: 2, ink: 2.4 }); const g = P.g; g.save(); g.globalAlpha *= 0.75; stitches(P, [-21, -20, 21, -20, 21, 20, -21, 20, -21, -20], { gap: 8.5, len: 2.6, color: 'cream' }); g.restore(); if (!mid && o.found[n]) emblem(P, o.found[n]); }); if (!mid) n++; } });
  }
  front(P) {
    const C = P.C, day = this.o.time === 'dawn', c = C.t('red', day ? 0 : -0.36), d = [[-40, 960, true], [-40, 716, true], [60, 690], [180, 708], [300, 684], [440, 712, true], [440, 960, true]]; card(P, d, c, { t: 5, lift: -9, ink: 4 }); if (this.neat) return;
    const hem = []; for (let i = 0; i <= 20; i++) { const x = -30 + i * 23; hem.push(x, (x < 60 ? lerp(716, 690, (x + 40) / 100) : x < 180 ? lerp(690, 708, ease((x - 60) / 120)) : x < 300 ? lerp(708, 684, ease((x - 180) / 120)) : lerp(684, 712, ease((x - 300) / 140))) + 13); } const g = P.g; g.save(); g.globalAlpha *= 0.55; for (let i = 0; i < 20; i++) P.stroke([hem[i * 2] + 3, hem[i * 2 + 1], hem[i * 2 + 2] - 6, hem[i * 2 + 3]], 2.6, 'cream', { flat: true }); g.restore();
  }

  // ── the phone, and what lives in it ──────────────────
  phone(P, t, q) {
    const C = P.C, o = this.o, m = { easy: 0, medium: 1, hard: 2, death: 3 }[o.mode], L = this.look, up = this.up, k = 1.78, day = o.time === 'dawn', SC = '-19,-43! 19,-43! 19,43! -19,43!';
    if (day) return P.at(208, 628, k * 0.92, 0.16, () => { P.dark(poly(-22, -40, 32, -44, 34, 58, -18, 60), 0.4); phone(P, 0, 0, 1, { down: true }); });
    const f = this.lit ? 0.75 : 1.25; const ray = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = (i % 2 ? 104 : 128) + (P.still ? 0 : S(q * 3 + i * 2) * 3); ray.push([208 + Math.cos(a) * r, 592 + S(a) * r * 1.02, true]); } P.light(ray, 0.13 * f, C.t('gold', 0.5));
    // Behind the phone: it's got both paws on it, and it isn't sharing.
    if (o.stuck) P.at(208, 590, 1, 0.1, () => { const s = 0.62, y = 6 + (1 - up) * 80; feedling(P, 0, y, s, { t: P.still ? 1 : t, bad: m > 1 ? 0.5 * (m - 1) : 0, dead: m > 2 ? 1 : 0, look: [L[0] * 8, L[1] * 5], eyes: this.sulk > 0.5 ? 0 : undefined, noArms: true, tilt: S(q * 1.3) * 0.03 }); });
    P.at(208, 612, k, 0.1 + (this.duck > 0.2 && !P.still ? S(t * 40) * 0.02 : 0), () => {
      const sc = m > 1 && !o.stuck ? C.t('navy', m > 2 ? -0.75 : -0.35) : C.t('gold', 0.45); P.dark(poly(-20, -42, 33, -46, 35, 60, -16, 62), 0.42); phone(P, 0, 0, 1, { screen: sc });
      if (o.stuck) { P.clip(SC, () => knock(P, t, o.stuck)); for (const sd of [-1, 1]) if (up > 0.5) P.at(sd * 24, -46, 0.4, sd * 0.3, () => { P.oval(0, 0, 20, 16, C.t('gold', -0.1), { ink: 4 }); for (const b of [-7, 1, 9]) P.stroke([b, 2, b, 12], 2.8); }); return; }
      if (m === 3) { // It isn't in the phone any more. Not all of it.
        for (const [a, b, c, d, e, f2] of [[-14, 6, -40, 10, -52, 40], [14, 4, 42, 4, 56, 34]]) P.limb([a, b, c, d + (1 - up) * 20, e, f2 + S(q * 1.4 + a) * 2], [13, 12, 11], '#14111a', { ink: 1.4, line: C.t('sage', -0.3) }); P.stroke([-19, -30, -8, -22, -12, -8, 2, 0], 1.6, C.t('sage', 0.1)); P.stroke([19, -38, 9, -28, 14, -14], 1.6, C.t('sage', 0.1)); }
      // Friendly: it leans right out to see you. Less friendly: it's pressed up against the glass.
      const s = [0.46, 0.42, 0.47, 0.6][m], y = [23, 60, 48, 22][m] + (1 - up) * 90 - (this.pop > 0 ? S(this.pop * 6) * 5 : 0), burst = m === 0 || m === 3, clip = burst ? [[-19, 43, true], [-19, 20, true], [-90, 20, true], [-90, -140, true], [90, -140, true], [90, 20, true], [19, 20, true], [19, 43, true]] : SC, paper = C.t('gold', m ? -0.1 : 0.45);
      if (burst) P.clip(SC, () => { P.flat(poly(-19, -43, 19, -43, 19, 43, -19, 43), '#14101b'); const top = jag(20, -27, -20, -33, { amp: 3, step: 5, seed: 4 }), hat = d => [[-20, -44, true], [20, -44, true], ...top.map(([x, y], i) => [x, y + d * (1 + i % 2), true]), [-20, -33 + d, true]]; P.shape(hat(2), 'white', { ink: 1.4 }); P.shape(hat(0), paper, { ink: 0 }); });
      P.clip(clip, () => { const bk = this.sulk > 0.5; feedling(P, 0, y, s * (m === 3 ? 1 + 0.02 * S(q * 2) : 1), { t: P.still ? 1 : t * [1, 1, 0.7, 0.4][m], bad: [0, 0, 0.62, 1][m], dead: [0, 0, 0.0, 1][m], look: [L[0] * 9, L[1] * 6], back: bk && m < 2, eyes: m === 1 && !bk ? 1 : undefined, armL: m ? 0 : 0.2 + 0.8 * clamp01(this.pop * 3), armR: m ? 0 : 1, noArms: m > 0, tilt: S(q * 1.4) * (m === 0 ? 0.07 : 0.03) + L[0] * 0.05, bite: this.pop > 0 ? 1 : 0 }); });
      // The rest of the screen, ripped, in front of its tummy.
      if (burst) P.clip('-19.4,-43! 19.4,-43! 19.4,43! -19.4,43!', () => { const lip = jag(-20, 11, 20, 9, { amp: 3.2, step: 5, seed: m + 2 }), base = [[20, 44, true], [-20, 44, true]]; P.shape([...lip.map(([x, y]) => [x, y - 2.6, true]), [20, 7, true], ...base], 'white', { ink: 1.6 }); P.shape([...lip.map(([x, y], i) => [x, y + 0.6 + (i % 2) * 1.4, true]), [20, 10, true], ...base], paper, { ink: 0 }); });
      if (m === 1 && up > 0.4) for (const sd of [-1, 1]) P.at(sd * 11, 43, 0.36, 0, () => { P.oval(0, 0, 20, 17, C.t('gold', -0.1), { ink: 4 }); for (const b of [-8, 0, 8]) P.stroke([b, 0, b, 11], 2.8); }); if (m === 2) { const u = P.still ? 0.4 : 0.5 + 0.5 * S(t * 1.6); P.flat([-13, 24, 0, 18, 13, 24, 9, 36, -9, 36], 'cream', 0.13 * u); }
      if (m === 3) for (const sd of [-1, 1]) P.at(sd * 54, 38, 0.42, sd * 0.2, () => { const c = '#14111a'; for (let i = -1.5; i < 2; i++) P.limb([i * 7, -4, i * 11, 12, i * 12, 26], [13, 11, 5], c, { ink: 3, line: C.t('sage', -0.3) }); P.oval(0, -4, 19, 14, c, { ink: 0 }); });
    });
    if (o.stuck) { const J = o.stuck === 'juno', T = J ? 'LEMON?\nSTILL IN HERE!' : 'STILL\nIN HERE'; P.at(J ? 300 : 306, 484, 1, 0.05 + (S(t * 17) * (t % 3.4 < 1.1 && !P.still ? 0.03 : 0)), () => { card(P, J ? poly(-66, -30, 66, -33, 64, 28, -20, 30, -42, 52, -40, 30, -68, 28) : poly(-46, -30, 46, -33, 44, 28, -8, 30, -32, 52, -26, 30, -48, 28), 'white', { t: 3, lift: 5, ink: 3 }); P.letters(T, 0, -6, J ? 21 : 23, J ? 'red' : 'ink', { weight: 900, lead: 1 }); }); }
  }

  // ── the letters ──────────────────────────────────────
  hang() {
    const g = document.createElement('canvas').getContext('2d'), T = this.top, rows = [["DON'T", 104, 158 + T, 'cream'], ['SCROLL', 108, 250 + T, 'gold']]; this.G = []; for (const [w, s, y, c] of rows) { g.font = `900 ${s}px "Londrina Solid"`; const ws = [...w].map(ch => g.measureText(ch).width + 3), all = ws.reduce((a, b) => a + b); let x = 200 - all / 2; [...w].forEach((ch, i) => { this.G.push({ ch, s, c, x: x + ws[i] / 2, y: y + (rnd(i * 3 + s) - 0.5) * 7 + (c === 'cream' ? (i - 2) * -2.2 : (i - 2.5) * -2.4), rest: (rnd(i + s) - 0.5) * 0.09, a: 0, v: 0, w: ws[i], drop: 0.05 * (i + (c === 'gold' ? 3 : 0)) }); x += ws[i]; }); }
    const last = this.G[4]; if (this.o.hurt > 2 && !this.o.healed && !this.neat) { last.rest = 0.34; last.y += 8; last.x += 6; last.loose = true; } if (this.o.hurt > 3 && !this.o.healed && !this.neat) { this.G[6].rest = -0.2; this.G[6].y += 7; } if (calm()) for (const l of this.G) l.drop = -9;
  }
  // Each letter's a little pendulum. True while any of them's still going.
  swing(dt) { let on = false; for (const l of this.G) { if (l.drop > -0.35) { l.drop -= dt; on = true; if (l.drop <= -0.35) { l.v += (rnd(l.x) - 0.5) * 3.4; } } if (Math.abs(l.a) < 0.002 && Math.abs(l.v) < 0.01) { l.a = l.v = 0; continue; } on = true; l.v += (-l.a * 58 - l.v * 2.6) * dt; l.a += l.v * dt; } return on; }
  logo(P, t, q) {
    const g = P.g, C = P.C; const string = this.o.time === 'dawn' ? C.t('red', -0.1) : C.t('cream', -0.42); if (!this.neat) for (const l of this.G) { const k = l.drop > 0 ? 0 : clamp01(-l.drop / 0.35), y = l.y - (1 - ease(k)) * 300, x = l.x + l.a * 46, top = y - l.s * 0.62; if (l.ch === "'") continue; if (l.loose) { P.stroke([l.x + 12, -14, l.x + 16, 26, l.x + 11, 46], 2, string, { flat: true }); P.stroke([x - 14, top + 6, l.x - 10, -14], 2, string, { flat: true }); } else P.stroke([x, top, l.x, -14], 2, string, { flat: true }); }
    for (const l of this.G) { const k = l.drop > 0 ? 0 : clamp01(-l.drop / 0.35), y = l.y - (1 - ease(k)) * 300, face = C[l.c]; P.at(l.x + l.a * 46, y - l.s * 0.34, 1, l.rest + l.a, () => {
      const by = l.s * 0.34; g.font = `900 ${l.s}px "Londrina Solid"`; g.textAlign = 'center'; g.lineJoin = 'round'; const put = (dx, dy, c, w) => { if (w) { g.lineWidth = w; g.strokeStyle = c; g.strokeText(l.ch, dx, by + dy); } else { g.fillStyle = c; g.fillText(l.ch, dx, by + dy); } }; g.save(); g.globalAlpha *= 0.16; put(5, 13, '#17111c', 12); put(4, 9, '#17111c', 11); g.restore(); put(2.4, 7, '#201a20', 10); put(0, 0, '#201a20', 11); put(2.2, 6.4, C.t(l.c, -0.38), 4); put(2.2, 6.4, C.t(l.c, -0.38)); put(1, 3, '#201a20', 3); put(0, 0, face); g.save(); g.globalAlpha *= 0.5; g.beginPath(); g.rect(-60, -80, 120, 80 - l.s * 0.02); g.clip(); g.restore();
      if (l.ch === 'O' && l.c === 'gold') this.eyeball(P, 0, by - l.s * 0.345, l.s); }); }
    if (this.o.healed && !this.neat) { const l = this.G[4]; tape(P, l.x - 4, l.y - 66, 48, -0.5, { h: 17 }); const m = this.G[6]; tape(P, m.x + 6, m.y - 12, 42, 0.7, { h: 16, color: C.t('pink', 0.4) }); }
  }
  // (There's always been something behind that O.)
  eyeball(P, x, y, s) { const o = this.eyeO; if (o < 0.05) return; const C = P.C, w = 10.5, h = 30 * o, bad = this.o.mode === 'death'; P.clip([[x - w, y], [x, y - 33], [x + w, y], [x, y + 33]], () => { P.flat(poly(x - 20, y - 40, x + 20, y - 40, x + 20, y + 40, x - 20, y + 40), 'ink'); P.shape([[x - w - 2, y, false], [x, y - h, false], [x + w + 2, y, false], [x, y + h, false]], 'white', { ink: 0 }); P.dot(x + this.look[0] * 5, y + this.look[1] * 13, 5.6, bad ? 'red' : 'teal', 8.5 * Math.min(1, o * 1.3)); P.dot(x + this.look[0] * 5, y + this.look[1] * 13, 3, 'ink', 6); P.dot(x + this.look[0] * 5 - 1.6, y + this.look[1] * 13 - 3, 1.3, 'white'); }); }

  // ── the washing line ─────────────────────────────────
  sway(dt) { const c = this.peg || (this.peg = ORDER.map(() => ({ a: 0, v: 0 }))); let on = false; c.forEach((l, i) => { if (Math.abs(l.a) < 0.003 && Math.abs(l.v) < 0.02) { l.a = l.v = 0; return; } on = true; l.v += (-l.a * 44 - l.v * 2.2) * dt; l.a += l.v * dt; }); return on; }
  spot(i) { const x = 62 + i * 92; return [x, this.lineY + 10 - Math.pow((x - 200) / 200, 2) * 12]; }
  // (Drawn once each, then swung about as pictures.)
  snap(k) { const m = this.snaps || (this.snaps = {}); if (m[k]) return m[k]; const c = m[k] = document.createElement('canvas'), z = this.px * 1.1; c.width = 68 * z; c.height = 92 * z; const g = c.getContext('2d'); g.setTransform(z, 0, 0, z, 34 * z, 6 * z); endcard(new Ink(g, 0), k, 0, 40, 0.52); return c; }
  washing(P) {
    const C = P.C, y0 = this.lineY, d = []; for (let i = 0; i <= 12; i++) { const x = -20 + i * 36.6; d.push(x, y0 + 10 - Math.pow((x - 200) / 200, 2) * 12); } P.stroke(shift([[0, 0]], 0, 0) && d.map((v, i) => i % 2 ? v + 5 : v + 2), 2.6, '#17111c', { flat: true }); P.stroke(d, 2.4, C.t('cream', -0.12), { flat: true });
    ORDER.forEach((k, i) => { const [x, y] = this.spot(i), l = (this.peg || [])[i] || { a: 0 }; P.at(x, y - 2, 1, l.a + (rnd(i + 4) - 0.5) * 0.12, () => { if (this.o.cards[k]) P.g.drawImage(this.snap(k), -34, -6, 68, 92); else P.at(0, 8, 1, 0.06, () => { card(P, poly(-10, 0, 10, -1, 11, 21, -9, 22), C.t('cream', -0.12), { t: 1.5, lift: 3, ink: 2 }); P.letters('?', 1, 18, 20, C.t('brown', 0.1), { weight: 900 }); }); P.shape(poly(-4, -8, 4, -8, 3.6, 11, 0.8, 11, 0, 2, -0.8, 11, -3.6, 11), ['gold', 'red', 'teal', 'pink'][i], { ink: 2.2 }); }); });
  }

  // The box it's all in.
  frameArt(P) {
    const C = P.C, g = P.g, h = this.h, w = 8, out = poly(-30, -30, 430, -30, 430, h + 30, -30, h + 30), inn = [...jag(w, w, 400 - w, w, { amp: 1.4, step: 38, seed: 3 }), ...jag(400 - w, w, 400 - w, h - w, { amp: 1.6, step: 44, seed: 5 }), ...jag(400 - w, h - w, w, h - w, { amp: 1.4, step: 38, seed: 7 }), ...jag(w, h - w, w, w, { amp: 1.6, step: 44, seed: 9 })].map(p => [p[0], p[1], false]);
    const ring = (d, c, a) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); P.trace(P.line(out, true)); P.trace(P.line(d, true)); g.fill('evenodd'); g.restore(); }; for (const [s, a] of [[7, 0.1], [4.5, 0.13]]) ring(inn.map(([x, y, c]) => [x < 200 ? x + s : x - s * 0.4, y < h / 2 ? y + s : y - s * 0.4, c]), '#17111c', a); ring(inn.map(([x, y, c]) => [x + (x < 200 ? 2.6 : -1), y + (y < h / 2 ? 3 : -1.2), c]), C.t('navy', -0.7), 1); ring(inn, this.o.time === 'dawn' ? 'teal' : C.t('ink', 0.08), 1); P.pen(P.line(inn, true), 2.4);
  }

  // ── fingers ──────────────────────────────────────────
  units(e) { const b = this.root.getBoundingClientRect(); return [(e.clientX - b.left) / this.u, (e.clientY - b.top) / this.u]; }
  gaze(x, y) { this.idle = 0; const k = v => Math.max(-1, Math.min(1, v)); this.look = [k((x - 200) / 170), k((y - 500 - this.dy) / 300)]; }
  down(e) {
    const [x, y] = this.units(e), Y = y - this.dy; this.gaze(x, y); this.drag = { x, y, X: this.to[0], Y: this.to[1], id: e.pointerId }; this.last = [x, y]; sound.unlock();
    // letters
    const l = [...this.G].reverse().find(l => Math.abs(x - l.x) < l.w / 2 + 2 && y > l.y - l.s * 0.76 && y < l.y + 8); if (l) { if (l.ch === 'O' && l.c === 'gold' && this.eyeO > 0.5) { this.shut = 2.4; sound.squeak(true); haptics.tick(0.6); } l.v += (x < l.x ? 1 : -1) * 5 + (rnd(this.t) - 0.5) * 2; sound.ting(this.G.indexOf(l)); haptics.tick(0.3); return; }
    if (this.lineY && this.get('line')) for (let i = 0; i < 4; i++) { const [cx, cy] = this.spot(i); if (Math.abs(x - cx) < 32 && y > cy - 6 && y < cy + (this.o.cards[ORDER[i]] ? 80 : 34)) { this.peg[i].v += (x < cx ? 3 : -3) || 3; this.redo('line'); haptics.tick(0.3); this.card = { i, t: this.t }; return; } }
    if (Math.hypot(x - 352, Y - 350) < 44) { this.lamp(); return; }
    if (Math.abs(x - 208) < 52 && Y > 480 && Y < 710) { this.poke(); return; }
    if (x < 268 && Y > 270 && Y < 512) { this.rock = 1; this.out = this.out ? 0 : 0.7; this.redo('town'); sound.page(0); haptics.tick(0.25); return; }
    const o = this.o, who = o.mate && x < 180 && Y > 410 && Y < 590 ? 'juno' : o.who && x < 190 && Y > 380 && Y < 590 ? 'shadow' : o.time === 'dawn' && x > 250 && Y > 490 && Y < 600 ? 'soup' : null; if (who) { this.hop = { who, t: 0 }; who === 'juno' ? sound.voice('juno', 'Oi! Ha ha!') : sound.prod(who, Math.floor(this.t)); haptics.tick(0.4); }
  }
  move(e) {
    const [x, y] = this.units(e); this.gaze(x, y); const d = this.drag; if (!d || d.id !== e.pointerId) return; if (Math.hypot(x - d.x, y - d.y) > 9) this.card = null; const k = v => Math.max(-1, Math.min(1, v)); this.to = [k(d.X + (x - d.x) / 130), k(d.Y + (y - d.y) / 200)];
    // brush past the letters
    const [lx] = this.last, vx = x - lx; this.last = [x, y]; for (const l of this.G) if (Math.abs(x - l.x) < l.w * 0.6 && y > l.y - l.s * 0.76 && y < l.y + 10) l.v = Math.max(-9, Math.min(9, l.v + vx * 0.32));
  }
  upp(e) { const d = this.drag; if (!d || d.id !== e.pointerId) return; this.drag = null; const c = this.card; this.card = null; if (c && this.oncard) this.oncard(ORDER[c.i]); }
  lamp() { if (this.o.time === 'dawn') return; this.lit = !this.lit; this.away = this.lit ? 0 : 0.35; for (const l of this.L) l.c.style.filter = this.lit || ['eyes', 'phone', 'frame', 'logo'].includes(l.id) ? '' : 'brightness(.44)'; this.redo('desk'); sound.click(this.lit); haptics.tick(0.5); }
  // It does NOT like being poked. Or it loves it. Depends on the slider.
  poke() { if (this.o.time === 'dawn') { sound.stop(0); return; } const m = this.o.mode; haptics.thud(m === 'death' ? 0.8 : 0.4, 30); if (this.o.stuck) { sound.prod(this.o.stuck, Math.floor(this.t)); this.duck = 0.5; return; } sound.prod('mo', Math.floor(this.t)); if (m === 'hard' || m === 'death') { this.pop = 0.5; if (m === 'death') sound.nope(); } else this.duck = 0.55; }

  // Through the paper, sheet by sheet, and into the phone.
  dive(ms) { this.gone = true; const px = 208 * this.u, py = (606 + this.dy) * this.u; for (const l of this.L) { const [x, y] = l.box; l.c.style.transformOrigin = `${px - x * this.u}px ${py - y * this.u}px`; const near = clamp01((l.z - 0.1) / 1.2), s = l.id === 'phone' ? 11 : 1 + Math.pow(near, 1.6) * 9; l.c.animate([{ transform: l.c.style.transform || 'none', opacity: 1 }, { opacity: 1, offset: 0.72 }, { transform: `scale(${s}) rotate(${l.id === 'phone' ? -5.7 : 0}deg)`, opacity: l.z > 1.19 || l.id === 'logo' ? 0 : 1 }], { duration: ms, easing: 'cubic-bezier(.55,0,.85,.4)', fill: 'forwards' }); } }
}

// Whoever you left behind, banging on the glass.
function knock(P, t, who) {
  const C = P.C, n = P.still ? 2 : t % 3.4, k = n < 1.1 ? Math.max(0, S(n * 17)) : 0; if (who === 'juno') { juno(P, 0, 17, 0.27, { t, mood: n < 1.1 ? 'o' : 'sad', eyes: 1, look: [0, 0] }); hand(P, 14, 12 - k * 2, 0, C.skinJ, 'open', 0.26 + k * 0.03); } else { shadow(P, 0, 96, 0.36, { t, wake: 1, solid: 1, color: C.t('navy', -0.5), up: 0.2 }); hand(P, 14, 12 - k * 2, 0, C.t('navy', -0.5), 'open', 0.28 + k * 0.03); }
}
// What gets sewn on the quilt when you've found something.
function emblem(P, id) {
  const C = P.C, k = { photo: () => { P.shape(poly(-14, -8, 14, -8, 14, 12, -14, 12), 'cream', { ink: 2.2 }); P.oval(0, 2, 7, 7, 'navy', { ink: 2 }); P.shape(poly(-6, -13, 5, -13, 7, -8, -8, -8), 'cream', { ink: 2 }); }, moons: () => { P.oval(-6, 0, 9, 9, 'cream', { ink: 2.2 }); P.oval(8, 3, 7, 7, 'cream', { ink: 2.2 }); }, machine: () => { P.shape(poly(-11, -15, 11, -15, 11, 15, -11, 15), 'red', { ink: 2.2 }); P.shape(poly(-7, -11, 4, -11, 4, 4, -7, 4), 'cream', { ink: 1.8 }); P.dot(8, -4, 1.8, 'gold'); }, bed: () => { P.shape(poly(-16, 0, 16, 0, 16, 9, -16, 9), 'cream', { ink: 2.2 }); P.shape(poly(-16, -9, -11, -9, -11, 13, -16, 13), 'wood', { ink: 2 }); P.shape(poly(-9, -6, 0, -6, 0, 1, -9, 1), 'white', { ink: 1.8 }); }, calls: () => { P.limb([-10, -8, -12, 2, 0, 11, 10, 10], [8, 5, 5, 8], 'cream', { ink: 2.4 }); }, kitchens: () => { P.oval(-4, 2, 11, 9, 'ink', { ink: 2 }); P.limb([6, -2, 17, -9], [4, 4], 'cream', { ink: 1.8 }); P.oval(-4, 1, 5, 4, 'cream', { ink: 0 }); P.dot(-3, 1, 2.4, 'gold'); }, chat: () => { P.shape(poly(-14, -11, 14, -11, 14, 6, 0, 6, -7, 14, -7, 6, -14, 6), 'cream', { ink: 2.2 }); for (const x of [-6, 0, 6]) P.dot(x, -2, 1.8, 'ink'); }, sticker: () => { P.shape([-15, 0, -9, -8, 4, -9, 11, -3, 16, 0, 11, 5, 3, 9, -9, 8], 'gold', { ink: 2.2 }); } }[id]; if (k) k(); else P.shape([-10, 0, 0, -11, 10, 0, 0, 11], 'cream', { ink: 2.2 });
}
