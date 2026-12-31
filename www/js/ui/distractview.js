// What the distractions look like. They're all Mo, the feed's mascot, up to
// something, and every one is a different bit of paper engineering.
// Everything stays inside the post: never a real phone alert.
import { Sheet } from './sheet.js';
import { mo } from '../art/cast.js';
import { poly, lerp, ease, back, seg, clamp01, rnd, TAU } from '../art/ink.js';
import { card, under, ripped, tape, staple, crease, jag, step } from '../art/paper.js';
import { boing, splitpin } from '../art/folds.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';

const S = Math.sin, G = 'gold';
const div = (cls, to, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; to.appendChild(e); return e; };
// Break a sign's words into lines that fit.
const lines = (s, n) => { let b = wrap(s, n); for (let m = n - 1; m > 3; m--) { const t = wrap(s, m); if (t.length > b.length) break; b = t; } return b; }; // as even as they'll go
const wrap = (s, n) => { const out = ['']; for (const w of s.split(' ')) { const l = out[out.length - 1]; if (l && (l + ' ' + w).length > n) out.push(w); else out[out.length - 1] = l ? l + ' ' + w : w; } return out; };
// A paw cut out of thick card.
export const mitten = (P, x, y, s, a, shut) => { const c = P.C.t(G, -0.06), O = { t: 3, lift: 3, ink: 3, shade: 5 }; P.at(x, y, s, a, () => { if (shut) { card(P, '-22,-20 6,-26 24,-14 26,10 8,24 -20,20', c, O); for (const q of [-9, 3, 14]) P.stroke([4, q - 2, 23, q], 2.6); } else { for (const [X, Y] of [[-14, -40], [4, -44], [21, -34]]) P.limb([X * 0.6, -10, X, Y], [18, 15], c, { shade: 3 }); P.limb([-16, 4, -34, -10], [15, 13], c, { shade: 3 }); card(P, '-22,-14 6,-20 24,-10 24,12 8,24 -20,20', c, O); } }); };
// An arm: one paper strip, folded over and over. The further it stretches, the flatter the folds.
export function arm(P, x0, y0, xm, ym, x1, y1, s, n = 24) {
  const C = P.C, q = i => { const u = i / n, v = 1 - u; return [v * v * x0 + 2 * u * v * xm + u * u * x1, v * v * y0 + 2 * u * v * ym + u * u * y1]; }, far = Math.hypot(x1 - x0, y1 - y0), z = clamp01(1.1 - far / 900) * 7 + 5, E = []; for (let i = 0; i <= n; i++) { const [x, y] = q(i), [a, b] = q(Math.min(n, i + 0.5)), [c, d] = q(Math.max(0, i - 0.5)), l = Math.hypot(a - c, b - d) || 1, tx = (a - c) / l, ty = (b - d) / l, w = lerp(25, 17, i / n), k = (i % 2 ? z : -z) * s; E.push([[x - ty * w + tx * k, y + tx * w + ty * k, true], [x + ty * w - tx * k, y - tx * w - ty * k, true]]); }
  under(P, [...E.map(e => e[0]), ...E.map(e => e[1]).reverse()], 12, 0.3); for (let i = 0; i < n; i++) { const [a, b] = E[i], [c, d] = E[i + 1]; P.shape([a, c, d, b], C.t(G, i % 2 ? 0.2 : -0.24), { ink: 2.6 }); }
}
const ring = (x, y, r, n = 26, q = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, R = r * (1 + 0.012 * S(i * 2.7 + q)); return [x + Math.cos(a) * R, y + S(a) * R, false]; });
// Everything's moved by hand, eight little nudges a second.
const pose = (P, t, calm) => { P.pose = Math.floor(t * 8); P.still = !!calm; return calm ? 0 : step(t, 12); };

// Mo in a cardboard hamster wheel, "loading". 99%, forever.
class Loading {
  constructor(d, card) {
    this.d = d; this.el = div('cover loading', card.slot); card.slot.prepend(this.el);   /* never in front of anything that can grab you */ this.s = new Sheet(this.el, 340, 392, { fps: 18 }); this.p = div('says', this.el); this.a = 0; this.tick = 0;
  }
  frame(dt) {
    const d = this.d, k = d.surge; this.a += dt * (2.4 + k * 9); // When it pulls hardest the tape gives way, the whole poster slips, and there's the real post behind it.
    this.z = (this.z || 0) + dt; this.el.style.transform = k < 0.004 ? '' : `translate3d(0,${(k * 37 + (d.calm ? 0 : S(this.z * 23) * 0.5 * k)).toFixed(2)}%,0) rotate(${(-4.6 * k + (d.calm ? 0 : S(this.z * 17) * 0.5 * k)).toFixed(2)}deg)`; this.el.style.setProperty('--k', k.toFixed(3));
    this.s.draw(dt, (P, t) => {
      pose(P, t, d.calm); const C = P.C, cx = 170, cy = 142, R = 118;
      // two lolly sticks and some tape
      for (const s of [-1, 1]) P.limb([cx + s * 6, cy - 4, cx + s * 84, 278], [17, 18], 'wood', { shade: 4 }); P.limb([cx - 112, 278, cx + 112, 276], [18, 18], 'wood', { shade: 4 });
      const O = ring(cx, cy, R), I = ring(cx, cy, R - 23, 26, 3); card(P, O, C.t('teal', -0.06), { t: 7, lift: 11, ink: 4.6, lit: 4, core: C.t('teal', -0.42) });
      for (let i = 0; i < 16; i++) { const a = this.a + i / 16 * TAU, u = [Math.cos(a), S(a)]; P.stroke([cx + u[0] * (R - 19), cy + u[1] * (R - 19), cx + u[0] * (R - 5), cy + u[1] * (R - 5)], 5, i % 4 ? 'cream' : 'gold', { flat: true }); }
      // the middle's been cut out: you can see the wall, with the wheel's own shadow on it
      P.shape(I, C.t('pink', 0.3), { ink: 3.6 }); P.clip(I, () => { P.g.save(); P.g.beginPath(); P.g.rect(0, 0, 340, 392); P.trace(P.line(ring(cx + 6, cy + 13, R - 23), true)); P.g.fillStyle = '#17111c'; P.g.globalAlpha *= 0.26; P.g.fill('evenodd'); P.g.restore(); for (let i = 0; i < 3; i++) { const a = this.a + i / 3 * Math.PI, u = [Math.cos(a) * R, S(a) * R]; P.limb([cx - u[0], cy - u[1], cx + u[0], cy + u[1]], [11, 11], C.t('teal', 0.2), { shade: 3, ink: 3 }); } });
      const lap = k > 0.55 ? this.a * 0.8 : S(t * 9) * 0.08, r = k > 0.55 ? 34 : 0; P.at(cx + S(lap) * -r, cy + Math.cos(lap) * r + 62 - r * 0.6, 0.9, lap, () => mo(P, 0, Math.abs(S(t * 11)) * -7, 1, { t: t * 2.4, mood: 'happy', want: k * 0.9, armL: 0.5 + 0.5 * S(t * 12), armR: 0.5 - 0.5 * S(t * 12), look: [6, 0], eyes: 1 }));
      splitpin(P, cx, cy - R + 11, 8); tape(P, cx - 86, 277, 46, 0.12); tape(P, cx + 88, 276, 44, -0.1, { color: 'pink' });
      // a paper tongue, pulled through a slot. And a counter on a roll.
      const x = 30, y = 316, w = 200, b = d.bar; card(P, poly(x, y, x + w, y - 2, x + w + 1, y + 42, x - 1, y + 43), 'cream', { t: 4, lift: 7, ink: 3.8 }); for (let i = 1; i < 10; i++) P.stroke([x + 12 + i * 17.8, y + 33, x + 12 + i * 17.8, y + (i === 5 ? 25 : 29)], 1.6, C.t('brown', 0.1), { flat: true }); P.shape(poly(x + 9, y + 9, x + w - 8, y + 8, x + w - 8, y + 24, x + 9, y + 25), '#201a20', { ink: 1.6 });
      const f = x + 16 + Math.max(0.02, b) * (w - 40); P.shape([[x + 10, y + 11, true], [f, y + 10, true], [f + 13, y + 16.5, false], [f, y + 23.5, true], [x + 10, y + 23, true]], 'red', { ink: 2.2, shade: [0, 4], lit: 2 }); P.dot(f + 1, y + 16.6, 3, 'cream');
      const n = b * 100, X = 246, box = poly(X, y - 6, X + 72, y - 8, X + 73, y + 48, X - 1, y + 49); card(P, box, C.t('teal', -0.2), { t: 4, lift: 7, ink: 3.8 }); const win = poly(X + 8, y + 3, X + 64, y + 2, X + 64, y + 39, X + 8, y + 40); P.shape(win, 'white', { ink: 2.6 }); P.clip(win, () => { const roll = (v, x0) => { const i = Math.floor(v), q = v - i; for (const j of [0, 1]) P.letters(String((i + j) % 10), x0, y + 34 + (j - q) * 38, 38, 'ink', { weight: 900, neat: true }); }; const one = n % 10, frac = Math.max(0, (one % 1) * 5 - 4); roll(Math.floor(one) + frac, X + 34); roll(Math.floor(n / 10) + (one >= 9 ? frac : 0), X + 18); P.letters('%', X + 53, y + 32, 24, 'red', { weight: 900, neat: true }); P.flat(poly(X, y, X + 72, y, X + 72, y + 8, X, y + 9), '#17111c', 0.2); });
    });
    this.tick -= dt * (1 + k * 2); if (this.tick < 0) { this.tick = 0.26; sound.wheel(k); }
    const T = d.text || ['loading'], s = !d.lull ? T[0] : d.bar > 0.965 ? T[2] || T[0] : d.bar > 0.8 ? T[1] || T[0] : T[0]; if (s !== this.w) { this.w = s; this.p.textContent = s; if (!d.calm && this.p.animate) this.p.animate([{ transform: 'rotate(-5deg) scale(1.12)' }, { transform: 'rotate(1.6deg) scale(.97)' }, { transform: 'rotate(-1.4deg)' }], { duration: 240, easing: 'steps(4)' }); if (s === T[2]) { sound.ding(); haptics.tick(0.35); } }
  }
  end() { this.s.end(); this.el.style.transition = 'transform .3s cubic-bezier(.5,0,.9,.5)'; this.el.style.transform = 'translate3d(0,112%,0) rotate(-9deg)'; setTimeout(() => this.el.remove(), 320); }
}

// A pad of notices on two strings. Whenever it wants to say something else it
// rips the top one off. Mo's behind it, holding on.
class Notice {
  constructor(d, card) { this.d = d; const el = this.el = div('notice', card.slot); el.dataset.poke = 'notice'; this.s = new Sheet(el, 400, 660, { fps: 18 }); this.T = d.text || ['NOTHING TO SEE HERE', 'swipe up']; this.t = 0; this.b = 0; this.n = 0; this.off = 9; }
  page(P, say, n, stub) {
    const C = P.C, c = ['red', 'teal', 'gold'][n % 3], w = c === 'gold' ? 'ink' : 'cream'; ripped(P, -136, 200, 272, 146, 'cream', { torn: stub ? 'b' : '', seed: 3 + n, lift: 4, ink: 2.8 }); P.shape(poly(-125, 214, 126, 211, 127, 334, -126, 337), c, { ink: 2.4 });
    const L = lines(say, 12), z = L.length > 2 ? 38 : L.length > 1 ? 48 : 58; P.letters(L.join('\n'), 0, 274 - (L.length - 1) * z * 0.44 + z * 0.34, Math.min(z, 450 / Math.max(...L.map(l => l.length))), w, { lead: 0.96, weight: 900 });
  }
  frame(dt) {
    const d = this.d, T = this.T; this.t += dt; this.off += dt; const a = Math.min(1.4, d.anger), n = d.hops || 0, h = d.hop || 0; if (n !== this.b) { this.b = n; sound.bip(n % 2); haptics.tick(0.3); }
    const say = d.pokes ? T[3] || T[0] : d.push > 0.55 ? T[2] || T[0] : T[0]; if (d.pokes !== this.pk) { if (this.pk !== undefined) sound.angry(); this.pk = d.pokes; }
    if (say !== this.say) { if (this.say) { this.old = this.say; this.off = 0; this.n++; sound.rip(); } this.say = say; }
    this.s.draw(dt, (P, t) => {
      const q = pose(P, t, d.calm), C = P.C, tilt = (S(q * 1.7) * 0.03 + S(this.t * 34) * 0.03 * a) * (d.calm ? 0.3 : 1); P.at(200, -14, 1 + a * 0.05, tilt, () => {
        for (const s of [-1, 1]) P.stroke([s * 104, -20, s * 112, 192], 3.4, 'ink', { flat: true }); mo(P, 0, 224, 1.12, { t: t * 1.5, want: 0.15 + a * 0.8, noArms: true, look: [S(t * 0.8) * 5, 5], eyes: 1 });
        // the board: brown card, with a hole for each string
        card(P, poly(-150, 182, 151, 178, 153, 358, -152, 363), C.t('wood', 0.22), { t: 6, lift: 12, ink: 4.6, shade: [5, 8] }); for (let i = 0; i < 9; i++) P.stroke([-140 + i * 34, 361, -134 + i * 34, 355], 1.8, C.t('wood', -0.2), { flat: true }); for (const s of [-1, 1]) { P.dot(s * 112, 194, 5.5, 'ink'); P.stroke([s * 112, 192, s * 106, 178], 3.4, 'cream', { flat: true }); }
        this.page(P, say, this.n, false); const u = clamp01(this.off / 0.5); if (this.old && u < 1 && !d.calm) P.at(-128 + u * 20, 204, 1, 0, () => P.at(u * u * 60, u * u * 470, 1, u * 1.1 + u * u * 0.5, () => P.at(128, -204, 1, 0, () => this.page(P, this.old, this.n - 1, true))));
        // what's left of the ones before
        if (this.n) for (let i = 0; i < 5; i++) { const x = -122 + i * 56, w = 26 + rnd(i + this.n) * 24; P.shape([[x, 199, true], [x + w, 199, true], ...jag(x + w, 207, x, 209, { seed: i + this.n, amp: 2.4, step: 7 })], 'white', { ink: 2 }); } for (const x of [-96, 0, 98]) staple(P, x, 204, (x % 3) * 0.05, 1.1);
        for (const s of [-1, 1]) mitten(P, s * 84, 180, [s * 0.92, 0.92], 0.1, true);
        // an arrow on a paper spring
        const y = 424 - h * 34; boing(P, 0, 356, 0, y + 22, 24, ['cream', C.t('cream', -0.16)], { n: 5 }); P.at(0, y, [1.06 - h * 0.1, 0.92 + h * 0.16], 0, () => card(P, poly(0, -40, 42, 6, 17, 5, 17, 32, -17, 32, -17, 5, -42, 6), G, { t: 4, lift: 6, shade: 6, ink: 4 }));
      });
    });
    this.s.move(0, 48 + (d.calm ? 0 : S(this.t * 2.1) * 6));
  }
  end() { this.s.end(); this.el.remove(); }
}

// The next post. It's Mo. It's burst right through the page, and it's made you a heart.
class Cute {
  constructor(d, card, peek) { this.d = d; this.el = peek; peek.style.display = 'block'; this.s = new Sheet(peek, 372, 330, { fps: 20 }); this.t = 0; this.sq = 0.5; this.split = 0; }
  frame(dt, y, H) {
    const d = this.d; this.t += dt; this.sq -= dt; const sad = d.sad > 0.7; if (this.sq < 0) { this.sq = sad ? 1.5 + Math.random() : 0.8 + Math.random() * 0.9; sound.squeak(sad); } if (sad && !this.sad) sound.rip(); this.sad = sad; this.split += ((sad ? 1 : 0) - this.split) * Math.min(1, dt * (sad ? 7 : 4));
    this.s.draw(dt, (P, t) => {
      pose(P, t, d.calm); const C = P.C, z = this.split, bob = Math.abs(S(t * 5)) * (sad ? 1 : 5);
      // strips of page, folded back out of the way
      for (const [x, a, h, i] of [[40, -0.9, 74, 1], [96, -0.45, 60, 2], [276, 0.42, 62, 3], [334, 0.86, 78, 4]]) P.at(x, 300, 1, a, () => { const f = [[-30, 6, true], ...jag(-22, -h, 20, -h + 8, { seed: i, amp: 4, step: 9 }), [30, 6, true]]; card(P, f, 'cream', { t: 2, lift: 7, ink: 3, shade: 5 }); });
      P.at(186, 286, 1.62, S(t * 3) * 0.06 * (sad ? 0.4 : 1), () => mo(P, 0, 0, 1, { t: t * (sad ? 0.7 : 1.5), mood: sad ? 'cry' : 'happy', noArms: true, want: sad ? 0 : 0.12 }));
      // the heart, in two halves
      for (const s of [-1, 1]) P.at(186 + s * z * 27, 276 - bob + z * 10, 1, s * z * 0.42, () => { const e = [[0, -24, true], [7 * z, -12, true], [-6 * z, 2, true], [7 * z, 14, true], [0, 38, true]], o = s < 0 ? [[-13, -40, false], [-40, -40, false], [-49, -14, false], [-27, 14, false]] : [[13, -40, false], [40, -40, false], [49, -14, false], [27, 14, false]]; const pts = [...e, ...o.slice().reverse()]; if (z > 0.05) under(P, pts, 7, 0.3); else if (s < 0) under(P, pts.concat(), 7, 0.3); P.shape(pts, 'red', { ink: 3.6, shade: s > 0 ? 6 : 0, lit: s < 0 ? 4 : 0 }); if (z > 0.1) P.stroke(e.flatMap(p => [p[0] + s * 1.6, p[1]]), 3.4, 'white', { flat: true }); });
      if (z < 0.1) { crease(P, 186, 250 - bob, 186, 312 - bob, 0.5); } for (const s of [-1, 1]) mitten(P, 186 + s * (54 + z * 30), 286 - bob + z * 14, [s * -0.86, 0.86], z * 0.3, true);
      ripped(P, -16, 312, 404, 60, 'cream', { torn: 't', seed: 6, amp: 6, step: 13, lift: 5, ink: 3 });
    });
    const up = 74 + d.peek * H + Math.abs(S(this.t * 4.4)) * (sad ? 5 : 20) + Math.min(70, Math.max(0, y) * H * 0.35);
    this.el.style.transform = `translate3d(0,${((1 - Math.max(0, y)) * H - up).toFixed(1)}px,0)`;
  }
  end() { this.s.end(); this.el.style.display = 'none'; }
}

// Two long arms, folded like an accordion, reach down from the top and "help" your finger along.
class Hands {
  constructor(d, card) { this.d = d; this.H = 888; this.card = card; const h = card.el.clientHeight / (card.el.clientWidth / 400); this.H = h; this.s = new Sheet(card.slot, 400, h, { fps: 24, k: 1.2, cls: 'over' }); this.x = 220; this.y = h * 0.5; this.sh = 0; this.say = div('bubble', card.slot); this.said = 0; this.t = 0; }
  frame(dt, y, H, f) {
    const d = this.d, T = d.text || ['', '', '']; this.t += dt; if (f) { const u = f.w / 400; this.x += (f.x / u - this.x) * Math.min(1, dt * 14); this.y += ((f.y - y * H) / u - this.y) * Math.min(1, dt * 14); }
    if (d.shakes !== this.sh) { this.sh = d.shakes; sound.shake(); haptics.send([14, 24, 14, 24, 20], [.6, 0, .5, 0, .4]); } const shut = d.grip > 0.24; if (shut && !this.was) { sound.clap(); haptics.thud(0.55, 30); } this.was = shut;
    const w = d.flop > 0.1 ? T[2] : d.grip > 0.6 ? T[1] : T[0]; if (w !== this.said) { this.said = w; this.say.textContent = w; this.say.style.display = w && !this.quiet ? 'block' : 'none'; }
    this.say.style.marginTop = (Math.max(0, y) * H).toFixed(0) + 'px'; // stays put on the screen, not on the post
    const inn = ease(Math.min(1, this.t / 0.7)); this.s.draw(dt, (P, t) => {
      P.pose = Math.floor(t * 8); P.still = !!d.calm; for (const s of [-1, 1]) { const fl = d.flop, hov = (1 - d.grip) * 42 + 16, X = lerp(this.x + s * hov + S(t * 5 + s) * 8 * (1 - d.grip), 200 + s * 150 + S(t * 26) * 14, fl), Y = lerp(this.y - 4 + S(t * 6 + s * 2) * 9 * (1 - d.grip), 210 + S(t * 22 + s) * 40, fl) * inn - 60 * (1 - inn);
        arm(P, 200 + s * 160, -46, 200 + s * (236 - 40 * d.grip) + S(t * 3 + s) * 10, Y * 0.62, X + s * 9, Y - 20, s); mitten(P, X, Y, [s, 1], shut ? 0 : 0.35 + S(t * 9 + s) * 0.2, shut); splitpin(P, X + s * 7, Y - 17, 6.5); }
    });
  }
  end() { this.s.end(); this.say.remove(); }
}

// Hanging upside down from the top edge, unrolling a ribbon: "did you miss this one?"
class Rewind {
  constructor(d, card, peek, root) { this.d = d; this.el = div('rewind', root); this.s = new Sheet(this.el, 400, 340, { fps: 20 }); this.t = 0; this.tk = 0; this.T = d.text || ['did you miss this one?', 'go back!', 'please']; this.w = 0; this.shown = 0; }
  frame(dt, y, H, f, prog) {
    const d = this.d; this.t += dt; this.tk -= dt; if (this.tk < 0 && d.k > 0.4) { this.tk = 0.34; sound.rewind(); haptics.tick(0.25); } const inn = ease(Math.min(1, this.t / 0.6)), n = this.t < 4 ? 0 : this.t < 7.5 ? 1 : 2;
    // rolls itself up, thinks of something else, unrolls again
    if (n !== this.shown) { this.w = Math.max(0, this.w - dt * (d.calm ? 99 : 6)); if (!this.w) { this.shown = n; sound.unfold(); } } else if (this.t > 0.3) this.w = Math.min(1, this.w + dt * (d.calm ? 99 : 3.4));
    this.s.draw(dt, (P, t) => {
      const q = pose(P, t, d.calm), C = P.C, L = lines(this.T[this.shown].toUpperCase(), 13), yy = S(t * 7) * 6 * d.k, u = back(this.w), hw = lerp(12, 134, u); P.at(200, -18 + yy, [1, -1], S(t * 2.2) * 0.05, () => mo(P, 0, 0, 1.12, { t: t * 1.6, armL: 1, armR: 1, hands: true, want: 0.1 + 0.5 * d.k, eyes: 1, look: [0, -4] }));
      P.at(200, 176 + yy, 1, S(q * 2.2 + 0.4) * 0.035, () => { const z = Math.min(44, 460 / Math.max(...L.map(l => l.length))), h = L.length * z * 0.95 + 40, out = seg(this.w, 0.75, 1);
        // the ends: folded behind, with a snip out of each
        if (out > 0) for (const s of [-1, 1]) { const a = hw - 30, b = hw + 46 * out - 8; card(P, [[s * a, 26, true], [s * b, 24, true], [s * (b - 18), 26 + h / 2, true], [s * b, h + 24, true], [s * a, h + 22, true]], C.t('teal', -0.3), { t: 3, lift: 6, ink: 4 }); P.shape([[s * hw, h, true], [s * (hw - 28), h + 22, true], [s * (hw - 28), h, true]], C.t('teal', -0.6), { ink: 3 }); }
        const F = poly(-hw, 0, hw, -2, hw - 1, h, -hw + 1, h + 2); card(P, F, 'teal', { t: 3, lift: 9, ink: 4.6, shade: [0, 7] }); P.clip(F, () => { for (const Y of [8, h - 8]) P.stroke([-160, Y, 160, Y], 2.4, C.t('teal', 0.45), { flat: true }); P.letters(L.join('\n'), 0, z * 0.9 + 20, z, 'cream', { lead: 0.95, weight: 900 }); });
        const r = lerp(15, 5, u); if (r > 6.5) for (const s of [-1, 1]) { P.shape(poly(s * hw - r, -4, s * hw + r, -5, s * hw + r, h + 4, s * hw - r, h + 5), C.t('teal', 0.24), { ink: 4, shade: [6, 0] }); P.oval(s * hw, -4, r, r * 0.42, 'cream', { ink: 3 }); }
        for (const s of [-1, 1]) mitten(P, s * Math.min(114, hw), -4, [s * 0.8, -0.8], 0, true); });
    });
    this.s.move(0, (inn - 1) * 350 + Math.max(0, -y) * H * 0.55 / this.s.u);
  }
  end() { this.s.end(); this.el.remove(); }
}

// Eyelids. Yours, apparently. Torn out of night-coloured tissue, three sheets thick.
const NAP = [[60, 84, 7], [132, 40, 9], [214, 96, 6], [292, 30, 8], [352, 74, 6]];
class Sleepy {
  constructor(d, card, peek, root) { this.d = d; const h = this.H = root.clientHeight / (root.clientWidth / 400); this.el = div('sleepy', root); this.s = new Sheet(this.el, 400, h, { fps: 20, k: 1.1 }); this.t = 0; this.T = d.text || ['shhh', 'shhh', 'shhh']; this.note = 0; }
  frame(dt) {
    const d = this.d, H = this.H, k = 0.1 + 0.9 * ease(d.lids); this.t += dt; this.note -= dt * (d.lids > 0.05 ? 1 : 0.4); if (this.note < 0) { this.note = 0.62; sound.lullaby(d.lids); } if (d.woke > 0.6 && !this.up) { this.up = true; sound.blink(); haptics.tick(0.4); } if (d.woke < 0.2) this.up = false;
    const n = d.lids < 0.45 ? 0 : d.lids < 0.75 ? 1 : 2;
    this.s.draw(dt, (P, t) => {
      const q = pose(P, t, d.calm), C = P.C, a = k * H * 0.5, sag = 60 * (1 - k * 0.7), top = u => a + sag * (0.5 - u * u * 1.5), low = u => H - a + sag * (u * u * 1.4 - 0.4), tone = [C.t('navy', 0.16), C.t('navy', -0.02), C.t('navy', -0.22)];
      const lid = (f, off, sd, up, c) => { const e = m => { const r = []; for (let i = 0; i <= 30; i++) { const u = i / 15 - 1; r.push([200 + u * 224, f(u) + (up ? -1 : 1) * off + (rnd(sd + i * 1.7) - 0.5) * 9 + m, true]); } return r; }, end = up ? [[430, -60, true], [-30, -60, true]] : [[430, H + 60, true], [-30, H + 60, true]], R = [...e(0), ...end]; under(P, R, up ? 9 : -5, 0.26); P.shape(R, C.t('navy', 0.62), { ink: 2.6 }); P.shape([...e(up ? -5 : 5), ...end], c, { ink: 0 }); };
      // lashes, cut out with the good scissors
      for (let i = 0; i < 9; i++) { const u = i / 4 - 1, X = 200 + u * 178, Y = top(u) - 8; P.shape([[X - 9, Y, true], [X + u * 16 - 3, Y + 26, false], [X + u * 38, Y + 42 - u * u * 8, true], [X + u * 22 + 5, Y + 18, false], [X + 9, Y, true]], 'ink', { ink: 0 }); }
      const gap = 16 + 14 * k; lid(top, 0, 1, true, tone[0]); lid(top, gap, 9, true, tone[1]); lid(top, gap * 2, 17, true, tone[2]);
      lid(low, 0, 31, false, tone[0]);
      // the moon's on a thread. So's the whole night.
      const by = H - a + 2 + S(q * 1.6) * 4, sw = S(q * 0.9) * 0.05; P.at(292, -20, 1, sw, () => { const y = by + 14; for (const s of [-1, 1]) P.stroke([s * 8, 0, s * 47, y - 24], 2, 'cream', { flat: true }); P.at(0, y, 1, -sw * 0.5, () => { mo(P, 0, -4, 0.82, { t: t * 0.5, eyes: 0, armL: 0.2, armR: 0.2 }); P.at(0, -4, 0.82, 0, () => { card(P, '-46,-132 -10,-176 50,-190 92,-150 60,-150 48,-128 0,-140', 'red', { t: 3, lift: 4, shade: 6 }); P.oval(94, -146, 10, 10, 'cream', {}); P.limb('-50,-130 0,-144 50,-126', [16, 18, 16], 'cream', { shade: 3 }); }); card(P, [[-60, -40, true], [-52, 0, false], [0, 26, false], [52, 0, false], [60, -40, true], [36, -14, false], [0, -4, false], [-36, -14, false]], C.t('gold', 0.42), { t: 4, lift: 5, ink: 3.4, shade: 5 }); P.dot(-22, 6, 3.4, C.t('gold', 0.1)); P.dot(20, 9, 4.6, C.t('gold', 0.1)); }); });
      lid(low, gap, 43, false, tone[1]); lid(low, gap * 2, 57, false, tone[2]);
      for (const [x, y, r] of NAP) { const Y = Math.min(y + (a - 190) * 0.5, a - 44); if (Y < 20) continue; const w = S(q * 1.3 + x) * 0.05; P.at(x, -10, 1, w, () => { P.stroke([0, 0, 0, Y], 1.6, C.t('navy', 0.5), { flat: true }); const r2 = []; for (let i = 0; i < 10; i++) { const an = i / 10 * TAU - TAU / 4, R = i % 2 ? r * 0.72 : r * 1.7; r2.push([Math.cos(an) * R, Y + 12 + S(an) * R, true]); } card(P, r2, G, { t: 2, lift: 3, ink: 2.4 }); }); }
      if (a > 120) P.letters(this.T[n], 200 - 30 * k, Math.min(a - 60, H * 0.5 - 196), 40, 'cream', { alpha: Math.min(1, (a - 120) / 60), font: '"Shantell Sans"', weight: 700 });
      for (let i = 0; i < 2; i++) { const u = (t * 0.35 + i / 2) % 1; P.letters('z', 340 + S(u * 5) * 12, H - a - 130 - u * 90, 26 + u * 20, 'cream', { alpha: S(u * Math.PI), edge: 5 }); }
    });
  }
  end() { this.s.end(); this.el.remove(); }
}

const views = { loading: Loading, notice: Notice, cute: Cute, hands: Hands, rewind: Rewind, sleepy: Sleepy };
export const makeView = (d, card, peek, root) => new views[d.name](d, card, peek, root);
