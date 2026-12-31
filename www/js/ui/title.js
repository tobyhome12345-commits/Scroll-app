// The title screen: your room, late, one app open. All of it's paper (see diorama.js).
import { Diorama } from './diorama.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { el } from './toy.js';
import { backing, calm, slap, popUp } from './motion.js';
import { card, stitches } from '../art/paper.js';

// The big one's a ticket with a stub. The little ones are luggage labels, and no two match.
const ticket = (P, w, h) => { const C = P.C, n = 9, d = [[3, 4, true], [w * 0.5, 2, false], [w - 3, 5, true]], bite = (x, s) => { for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI; d.push([x - s * Math.cos(a) * n, h / 2 + s * Math.sin(a) * n, i === 0 || i === 6]); } }; bite(w - 3, 1); d.push([w - 4, h - 4, true], [w * 0.4, h - 1, false], [4, h - 3, true]); bite(3, -1); card(P, d, 'gold', { t: 7, lift: 8, ink: 4, lit: 3 }); const g = P.g; g.save(); g.globalAlpha *= 0.5; for (const x of [30, w - 30]) for (let y = 12; y < h - 8; y += 9) P.dot(x, y, 1.9, 'ink'); g.restore(); };
const label = (i, n) => (P, w, h) => { const c = ['sage', 'pink', 'cream'][i % 3], d = [[[12, 3, true], [w - 3, 4, true], [w - 4, h - 3, true], [11, h - 2, true], [3, h * 0.7, true], [3, h * 0.3, true]], [[4, 5, true], [w * 0.5, 2], [w - 4, 4, true], [w - 2, h - 4, true], [w * 0.5, h - 1], [3, h - 3, true]], [[4, 3, true], [w - 12, 4, true], [w - 3, h * 0.3, true], [w - 3, h * 0.7, true], [w - 11, h - 3, true], [3, h - 2, true]]][n < 3 && i === n - 1 ? 2 : i]; card(P, d, P.C.t(c, c === 'cream' ? -0.08 : 0.05), { t: 4.5, lift: 6, ink: 3.6, lit: 2 }); };

export class Title {
  constructor(root) { this.root = root; }
  get open() { return this.root.classList.contains('on'); }
  // main: [label, fn]. rest: [[label, fn], …], the small ones. art: see Diorama.
  show(art, main, rest) {
    this.hide(); const R = this.root, box = el('div', { className: 'theatre' }); R.classList.add('on'); R.append(box); this.art = art; this.D = new Diorama(box, art); this.D.oncard = k => { if (!this.busy) this.cards(k); };
    const b = ([t, fn], cls, draw) => { const e = el('button', { className: cls, onclick: () => { if (this.busy) return; sound.unlock(); sound.tap(); haptics.tick(0.4); fn(); } }, el('span', { textContent: t })); requestAnimationFrame(() => backing(e, draw)); return e; };
    const M = this.menu = el('div', { className: 'menu' }, b(main, 'big1', ticket), el('div', { className: 'pair' }, ...rest.map((r, i) => b(r, 'lab', label(i, rest.length))))); R.append(M); const h = el('h1', { className: 'hush0', textContent: "Don't Scroll" }); R.append(h);
    slap(M.firstChild, -3, 420); [...M.lastChild.children].forEach((e, i) => popUp(e, 300, 520 + i * 70));
    box.onpointerdown = e => { if (!this.busy) { this.D.down(e); try { box.setPointerCapture(e.pointerId); } catch {} } }; box.onpointermove = e => this.D && this.D.move(e); box.onpointerup = box.onpointercancel = e => this.D && this.D.upp(e);
  }
  // The slider moved, or something was switched: put the scene back up as it is now.
  again(more) { if (!this.open || this.busy) return; Object.assign(this.art, more); const D = this.D, keep = [D.x, D.y, D.t]; D.neat = document.body.classList.contains('tidy'); D.fit(); for (const l of D.G) l.drop = -9; [D.x, D.y, D.t] = keep; D.redo('logo'); }
  fit() { if (this.D) { this.D.fit(); for (const l of this.D.G) l.drop = -9; this.D.redo('logo'); } }
  // Fall into the phone, one sheet of paper at a time.
  dive(then) { this.busy = true; this.root.classList.add('go'); sound.dive(); const ms = calm() ? 120 : 520; if (!calm()) this.D.dive(ms); setTimeout(() => { then(); setTimeout(() => this.hide(), 60); }, ms); }
  hide() { this.busy = false; if (this.D) this.D.end(); this.D = null; this.root.classList.remove('on', 'go'); this.root.innerHTML = ''; }
  frame(dt) { if (!this.D) return; const h = this.D.hop; if (h) { h.t += dt; if (h.t > 0.7) this.D.hop = null; } this.D.frame(dt); }
}
