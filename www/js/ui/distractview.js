// What the distractions look like. They're all Mo, the feed's mascot, up to
// something. Everything stays inside the post: never a real phone alert.
import { Sheet } from './sheet.js';
import { mo } from '../art/cast.js';
import { poly, lerp, ease, rnd, TAU } from '../art/ink.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';

const S = Math.sin, G = 'gold';
const div = (cls, to, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; to.appendChild(e); return e; };
// Break a sign's words into lines that fit.
const lines = (s, n) => { let b = wrap(s, n); for (let m = n - 1; m > 3; m--) { const t = wrap(s, m); if (t.length > b.length) break; b = t; } return b; }; // as even as they'll go
const wrap = (s, n) => { const out = ['']; for (const w of s.split(' ')) { const l = out[out.length - 1]; if (l && (l + ' ' + w).length > n) out.push(w); else out[out.length - 1] = l ? l + ' ' + w : w; } return out; };
const mitten = (P, x, y, s, a, shut) => { const c = P.C.t(G, -0.06); P.at(x, y, s, a, () => { if (shut) { P.shape('-22,-20 6,-26 24,-14 26,10 8,24 -20,20', c, { shade: 6 }); for (const q of [-9, 3, 14]) P.stroke([4, q - 2, 23, q], 2.6); } else { for (const [X, Y] of [[-14, -40], [4, -44], [21, -34]]) P.limb([X * 0.6, -10, X, Y], [18, 15], c, { shade: 3 }); P.limb([-16, 4, -34, -10], [15, 13], c, { shade: 3 }); P.shape('-22,-14 6,-20 24,-10 24,12 8,24 -20,20', c, { shade: 6 }); } }); };

// Mo in a hamster wheel, "loading". 99%, forever.
class Loading {
  constructor(d, card) {
    this.d = d; const n = card.slot.querySelectorAll('.cover').length; this.el = div('cover loading', card.slot); card.slot.prepend(this.el);   /* never in front of anything that can grab you */ this.s = new Sheet(this.el, 320, 330, { fps: 18 }); this.p = div('says', this.el); this.pc = div('pc', this.el); this.a = 0; this.last = -1; this.tick = 0;
  }
  frame(dt) {
    const d = this.d, k = d.surge; this.a += dt * (2.4 + k * 9); // When it pulls hardest the whole poster slips, and there's the real post behind it.
    this.z = (this.z || 0) + dt; this.el.style.transform = k < 0.004 ? '' : `translate3d(0,${(k * 37 + (d.calm ? 0 : S(this.z * 23) * 0.5 * k)).toFixed(2)}%,0) rotate(${(-4.6 * k + (d.calm ? 0 : S(this.z * 17) * 0.5 * k)).toFixed(2)}deg)`;
    this.s.draw(dt, (P, t) => {
      const C = P.C, cx = 160, cy = 138, R = 112; P.limb([cx - 6, cy, cx - 74, 262], [13, 15], 'wood', { shade: 4 }); P.limb([cx + 6, cy, cx + 74, 262], [13, 15], 'wood', { shade: 4 }); P.limb([cx - 100, 264, cx + 100, 262], [14, 14], 'wood', { shade: 4 });
      P.oval(cx, cy, R, R, C.t('teal', -0.08), { shade: 9, ink: 5 }); P.oval(cx, cy, R - 14, R - 14, C.t('teal', 0.42), { ink: 3.4 }); for (let i = 0; i < 12; i++) { const a = this.a + i / 12 * TAU; P.stroke([cx + Math.cos(a) * (R - 13), cy + S(a) * (R - 13), cx + Math.cos(a) * (R - 3), cy + S(a) * (R - 3)], 5, 'cream', { flat: true }); }
      const lap = k > 0.55 ? this.a * 0.8 : S(t * 9) * 0.08, r = k > 0.55 ? 34 : 0; P.at(cx + S(lap) * -r, cy + Math.cos(lap) * r + 62 - r * 0.6, 0.92, lap, () => mo(P, 0, Math.abs(S(t * 11)) * -7, 1, { t: t * 2.4, mood: 'happy', want: k * 0.9, armL: 0.5 + 0.5 * S(t * 12), armR: 0.5 - 0.5 * S(t * 12), look: [6, 0], eyes: 1 }));
      const w = 250, x = 35, y = 288; P.shape(poly(x, y, x + w, y - 2, x + w + 1, y + 28, x - 1, y + 29), 'white', { ink: 4 }); const f = Math.max(0.02, d.bar) * (w - 10); P.shape([[x + 5, y + 4, true], [x + 5 + f, y + 3, true], [x + 5 + f + 4, y + 13, false], [x + 4 + f, y + 25, true], [x + 5, y + 25, true]], 'red', { ink: 2, shade: [0, 5] });
    });
    const pc = Math.round(d.bar * 100); if (pc !== this.last) { this.last = pc; this.pc.textContent = pc + '%'; }
    this.tick -= dt * (1 + k * 2); if (this.tick < 0) { this.tick = 0.26; sound.wheel(k); }
    const T = d.text || ['loading'], s = !d.lull ? T[0] : d.bar > 0.965 ? T[2] || T[0] : d.bar > 0.8 ? T[1] || T[0] : T[0]; if (s !== this.w) { this.w = s; this.p.textContent = s; if (s === T[2]) { sound.ding(); haptics.tick(0.35); } }
  }
  end() { this.s.end(); this.el.style.transition = 'transform .3s cubic-bezier(.5,0,.9,.5)'; this.el.style.transform = 'translate3d(0,112%,0) rotate(-9deg)'; setTimeout(() => this.el.remove(), 320); }
}

// A sign on two strings, with Mo peeking over the top of it.
class Notice {
  constructor(d, card) { this.d = d; const el = this.el = div('notice', card.slot); el.dataset.poke = 'notice'; this.s = new Sheet(el, 340, 420, { fps: 18 }); this.T = d.text || ['NOTHING TO SEE HERE', 'swipe up']; this.t = 0; this.b = 0; }
  frame(dt) {
    const d = this.d, T = this.T; this.t += dt; const a = Math.min(1.4, d.anger), n = d.hops || 0, h = d.hop || 0; if (n !== this.b) { this.b = n; sound.bip(n % 2); haptics.tick(0.3); }
    const say = d.pokes ? T[3] || T[0] : d.push > 0.55 ? T[2] || T[0] : T[0]; if (d.pokes !== this.pk) { if (this.pk !== undefined) sound.angry(); this.pk = d.pokes; }
    this.s.draw(dt, (P, t) => {
      const C = P.C, tilt = S(this.t * 1.7) * 0.03 + S(this.t * 34) * 0.03 * a; P.at(170, -40, 1 + a * 0.05, tilt, () => {
        P.stroke([-104, -20, -112, 190], 4); P.stroke([104, -20, 112, 188], 4); mo(P, 0, 224, 1.12, { t: t * 1.5, want: 0.15 + a * 0.8, noArms: true, look: [S(t * 0.8) * 5, 5], eyes: 1 });
        P.shape(poly(-146, 186, 148, 182, 150, 356, -148, 362), 'cream', { shade: [6, 9], ink: 5 }); P.shape(poly(-134, 197, 136, 194, 138, 344, -136, 349), 'red', { ink: 2.6 });
        const L = lines(say, 12), z = L.length > 2 ? 40 : L.length > 1 ? 50 : 60; P.letters(L.join('\n'), 0, 272 - (L.length - 1) * z * 0.44 + z * 0.34, Math.min(z, 480 / Math.max(...L.map(l => l.length))), 'cream', { lead: 0.96, weight: 900 });
        for (const s of [-1, 1]) mitten(P, s * 84, 184, [s * 0.92, 0.92], 0.1, true);
        P.at(0, 424 - h * 30, [1.06 - h * 0.1, 0.92 + h * 0.16], 0, () => { P.shape(poly(0, -40, 40, 4, 17, 4, 17, 34, -17, 34, -17, 4, -40, 4), G, { shade: 6, ink: 4.4 }); });
      });
    });
    this.s.move(30, 74 + S(this.t * 2.1) * 6);
  }
  end() { this.s.end(); this.el.remove(); }
}

// The next post. It's Mo. It is so pleased to see you.
class Cute {
  constructor(d, card, peek) { this.d = d; this.el = peek; peek.style.display = 'block'; this.s = new Sheet(peek, 372, 300, { fps: 20 }); this.t = 0; this.sq = 0.5; }
  frame(dt, y, H) {
    const d = this.d; this.t += dt; this.sq -= dt; const sad = d.sad > 0.7; if (this.sq < 0) { this.sq = sad ? 1.5 + Math.random() : 0.8 + Math.random() * 0.9; sound.squeak(sad); }
    this.s.draw(dt, (P, t) => { P.at(186, 286, 1.62, S(t * 3) * 0.06 * (sad ? 0.4 : 1), () => mo(P, 0, 0, 1, { t: t * (sad ? 0.7 : 1.5), mood: sad ? 'cry' : 'happy', armL: sad ? 0 : 1, armR: sad ? 0 : 1, hands: true, want: sad ? 0 : 0.12 })); });
    const up = 74 + d.peek * H + Math.abs(S(this.t * 4.4)) * (sad ? 5 : 20) + Math.min(70, Math.max(0, y) * H * 0.35);
    this.el.style.transform = `translate3d(0,${((1 - Math.max(0, y)) * H - up).toFixed(1)}px,0)`;
  }
  end() { this.s.end(); this.el.style.display = 'none'; }
}

// Two long arms reach down from the top and "help" your finger along.
class Hands {
  constructor(d, card) { this.d = d; this.H = 888; this.card = card; const h = card.el.clientHeight / (card.el.clientWidth / 400); this.H = h; this.s = new Sheet(card.slot, 400, h, { fps: 24, k: 1.2, cls: 'over' }); this.x = 220; this.y = h * 0.5; this.sh = 0; this.say = div('bubble', card.slot); this.said = 0; this.t = 0; }
  frame(dt, y, H, f) {
    const d = this.d, T = d.text || ['', '', '']; this.t += dt; if (f) { const u = f.w / 400; this.x += (f.x / u - this.x) * Math.min(1, dt * 14); this.y += ((f.y - y * H) / u - this.y) * Math.min(1, dt * 14); }
    if (d.shakes !== this.sh) { this.sh = d.shakes; sound.shake(); haptics.send([14, 24, 14, 24, 20], [.6, 0, .5, 0, .4]); } const shut = d.grip > 0.24; if (shut && !this.was) { sound.clap(); haptics.thud(0.55, 30); } this.was = shut;
    const w = d.flop > 0.1 ? T[2] : d.grip > 0.6 ? T[1] : T[0]; if (w !== this.said) { this.said = w; this.say.textContent = w; this.say.style.display = w && !this.quiet ? 'block' : 'none'; }
    this.say.style.marginTop = (Math.max(0, y) * H).toFixed(0) + 'px'; // stays put on the screen, not on the post
    const inn = ease(Math.min(1, this.t / 0.7)); this.s.draw(dt, (P, t) => {
      const C = P.C; for (const s of [-1, 1]) { const fl = d.flop, hov = (1 - d.grip) * 42 + 16, X = lerp(this.x + s * hov + S(t * 5 + s) * 8 * (1 - d.grip), 200 + s * 210 + S(t * 26) * 16, fl), Y = lerp(this.y - 4 + S(t * 6 + s * 2) * 9 * (1 - d.grip), this.y - 160 + S(t * 22 + s) * 40, fl) * inn - 60 * (1 - inn); P.limb([200 + s * 150, -50, 200 + s * (190 - 30 * d.grip) + S(t * 3 + s) * 10, Y * 0.42, lerp(X + s * 46, X, 0.3), Y - 60, X + s * 8, Y - 12], [54, 46, 38, 32], C.t(G, -0.06), { shade: 8, ink: 4 }); mitten(P, X, Y, [s, 1], shut ? 0 : 0.35 + S(t * 9 + s) * 0.2, shut); }
    });
  }
  end() { this.s.end(); this.say.remove(); }
}

// Hanging upside down from the top edge: "did you miss this one?"
class Rewind {
  constructor(d, card, peek, root) { this.d = d; this.el = div('rewind', root); this.s = new Sheet(this.el, 400, 330, { fps: 20 }); this.t = 0; this.tk = 0; this.T = d.text || ['did you miss this one?', 'go back!', 'please']; }
  frame(dt, y, H, f, prog) {
    const d = this.d; this.t += dt; this.tk -= dt; if (this.tk < 0 && d.k > 0.4) { this.tk = 0.34; sound.rewind(); haptics.tick(0.25); } const inn = ease(Math.min(1, this.t / 0.6)), n = this.t < 4 ? 0 : this.t < 7.5 ? 1 : 2;
    this.s.draw(dt, (P, t) => {
      const L = lines(this.T[n].toUpperCase(), 13), yy = S(t * 7) * 6 * d.k; P.at(200, -18 + yy, [1, -1], S(t * 2.2) * 0.05, () => mo(P, 0, 0, 1.12, { t: t * 1.6, armL: 1, armR: 1, hands: true, want: 0.1 + 0.5 * d.k, eyes: 1, look: [0, -4] }));
      P.at(200, 176 + yy, 1, S(t * 2.2 + 0.4) * 0.035, () => { const z = Math.min(46, 500 / Math.max(...L.map(l => l.length))), h = L.length * z * 0.95 + 44; P.shape(poly(-150, 0, 152, -3, 150, h, -152, h + 3), 'teal', { shade: [6, 8], ink: 5 }); P.letters(L.join('\n'), 0, z * 0.9 + 24, z, 'cream', { lead: 0.95, weight: 900 }); for (const s of [-1, 1]) mitten(P, s * 112, -4, [s * 0.8, -0.8], 0, true); });
    });
    this.s.move(0, (inn - 1) * 340 + Math.max(0, -y) * H * 0.55 / this.s.u);
  }
  end() { this.s.end(); this.el.remove(); }
}

// Eyelids. Yours, apparently.
class Sleepy {
  constructor(d, card, peek, root) { this.d = d; const h = this.H = root.clientHeight / (root.clientWidth / 400); this.el = div('sleepy', root); this.s = new Sheet(this.el, 400, h, { fps: 20, k: 1.1 }); this.t = 0; this.T = d.text || ['shhh', 'shhh', 'shhh']; this.note = 0; }
  frame(dt) {
    const d = this.d, H = this.H, k = 0.1 + 0.9 * ease(d.lids); this.t += dt; this.note -= dt * (d.lids > 0.05 ? 1 : 0.4); if (this.note < 0) { this.note = 0.62; sound.lullaby(d.lids); } if (d.woke > 0.6 && !this.up) { this.up = true; sound.blink(); haptics.tick(0.4); } if (d.woke < 0.2) this.up = false;
    const n = d.lids < 0.45 ? 0 : d.lids < 0.75 ? 1 : 2;
    this.s.draw(dt, (P, t) => {
      const C = P.C, a = k * H * 0.5, sag = 60 * (1 - k * 0.7), c = C.t('navy', -0.18); P.shape([[-20, -40, true], [420, -40, true], [420, a - sag, true], [300, a + sag * 0.32], [200, a + sag * 0.5], [100, a + sag * 0.32], [-20, a - sag, true]], c, { ink: 6, shade: 0 }); P.shape([[-20, H + 40, true], [420, H + 40, true], [420, H - a + sag, true], [200, H - a - sag * 0.4], [-20, H - a + sag, true]], c, { ink: 6, shade: 0 });
      for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, X = 200 + u * 176, Y = a + sag * 0.5 - u * u * sag * 0.95; P.flat([[X - 6, Y - 3, true], [X + u * 26, Y + 32 - u * u * 8, true], [X + 6, Y - 3, true]], 'ink'); } for (let i = 0; i < 12; i++) P.dot(rnd(i) * 400, a * rnd(i * 3) * 0.8, 1.6 + rnd(i) * 1.4, 'gold');
      if (a > 120) { P.letters(this.T[n], 200, a - 74, 34, 'cream', { alpha: Math.min(1, (a - 120) / 60), font: '"Shantell Sans"', weight: 700 }); }
      P.at(300, H - a + 6 + S(t * 1.6) * 5, 0.86, 0.06, () => { mo(P, 0, 0, 1, { t: t * 0.5, eyes: 0, armL: 0.2, armR: 0.2 }); P.shape('-46,-132 -10,-176 50,-190 92,-150 60,-150 48,-128 0,-140', 'red', { shade: 6 }); P.oval(94, -146, 10, 10, 'cream', {}); P.limb('-50,-130 0,-144 50,-126', [16, 18, 16], 'cream', { shade: 3 }); });
      for (let i = 0; i < 2; i++) { const u = (t * 0.35 + i / 2) % 1; P.letters('z', 340 + S(u * 5) * 12, H - a - 130 - u * 90, 26 + u * 20, 'cream', { alpha: S(u * Math.PI), edge: 5 }); }
    });
  }
  end() { this.s.end(); this.el.remove(); }
}

const views = { loading: Loading, notice: Notice, cute: Cute, hands: Hands, rewind: Rewind, sleepy: Sleepy };
export const makeView = (d, card, peek, root) => new views[d.name](d, card, peek, root);
