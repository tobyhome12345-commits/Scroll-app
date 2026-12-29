// What the distractions look like. Everything here lives inside the post and
// is drawn in the game's own style: never a real phone alert.
import { Pen } from '../art/pen.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';

const DOTS = ['#ff7a9c', '#ffd34d', '#4ecdc4', '#7c5cff', '#7cc7ff'];

class Loading {
  constructor(d, card) {
    this.d = d; const el = this.el = document.createElement('div'); el.className = 'cover loading';
    el.innerHTML = `<div class="dots">${DOTS.map(c => `<i style="background:${c}"></i>`).join('')}</div><p></p><div class="bar"><i></i></div><div class="pc"></div>`;
    card.slot.appendChild(el); this.dots = [...el.querySelectorAll('.dots i')]; this.p = el.querySelector('p'); this.bar = el.querySelector('.bar i'); this.pc = el.querySelector('.pc'); this.t = 0;
  }
  frame(dt) {
    const d = this.d; this.t += dt * (0.6 + d.surge * 2.2);
    this.dots.forEach((e, i) => { const a = this.t * 3.4 + i * 1.257, r = 48 + Math.sin(this.t * 5 + i) * (4 + d.surge * 16); e.style.transform = `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(${0.85 + 0.3 * Math.sin(this.t * 6 + i)})`; });
    this.el.style.opacity = (1 - 0.42 * d.surge * (0.75 + 0.25 * Math.sin(this.t * 4))).toFixed(3);
    this.bar.style.transform = `scaleX(${d.bar.toFixed(3)})`; const pc = Math.round(d.bar * 100); if (pc !== this.last) { this.last = pc; this.pc.textContent = pc + '%'; }
    const T = d.plan.text || ['loading']; const s = !d.lull ? T[0] : d.bar > 0.965 ? T[2] || T[0] : d.bar > 0.8 ? T[1] || T[0] : T[0];
    if (s !== this.s) { this.s = s; this.p.textContent = s; if (s === T[2]) sound.ding(); }
  }
  end() { this.el.remove(); }
}
class Notice {
  constructor(d, card) {
    this.d = d; const el = this.el = document.createElement('div'); el.className = 'notice'; el.dataset.poke = 'notice'; const T = d.plan.text || ['Nothing to see here!', 'swipe up'];
    el.innerHTML = `<div class="pop"><svg class="go" viewBox="0 0 100 100"><path d="M50 5 92 50H70v40a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V50H8z" fill="#ff7a59" stroke="#ff7a59" stroke-width="6" stroke-linejoin="round"/><circle cx="41" cy="50" r="4.6" fill="#2b2140"/><circle cx="59" cy="50" r="4.6" fill="#2b2140"/><path d="M41 62q9 11 18 0" fill="none" stroke="#2b2140" stroke-width="4" stroke-linecap="round"/></svg><h2></h2><p></p></div>`;
    el.querySelector('h2').textContent = T[0]; el.querySelector('p').textContent = T[1]; card.slot.appendChild(el); this.t = 0; this.b = 0; this.go = el.querySelector('.go'); this.h = el.querySelector('h2'); this.T = T;
  }
  frame(dt, y) {
    const d = this.d; this.t += dt; const a = Math.min(1.4, d.anger), n = d.hops || 0, h = d.hop || 0; if (n !== this.b) { this.b = n; sound.bip(n % 2); haptics.tick(0.3); }
    this.go.style.transform = `translateY(${(9 - h * 26).toFixed(1)}px) scale(${(1.06 - h * 0.1).toFixed(3)},${(0.92 + h * 0.16).toFixed(3)})`;
    const say = d.pokes ? this.T[3] || this.T[0] : d.push > 0.55 ? this.T[2] || this.T[0] : this.T[0]; if (say !== this.say) { this.say = say; this.h.textContent = say; }
    if (this.d.pokes !== this.pk) { if (this.pk !== undefined) sound.angry(); this.pk = this.d.pokes; }
    this.el.style.transform = `translate3d(${(Math.sin(this.t * 1.3) * 12 + Math.sin(this.t * 41) * 7 * a).toFixed(1)}px,${(Math.sin(this.t * 2.1) * 7).toFixed(1)}px,0) scale(${(1 + a * 0.2).toFixed(3)}) rotate(${(Math.sin(this.t * 1.7) * 2.4 + Math.sin(this.t * 37) * 3 * a).toFixed(2)}deg)`;
  }
  end() { this.el.remove(); }
}
class Cute {
  constructor(d, card, peek) { this.d = d; this.el = peek; this.cv = peek.querySelector('canvas'); this.cv.width = this.cv.height = 600; this.g = this.cv.getContext('2d'); this.P = new Pen(this.g, 300); this.t = 0; this.sq = 0.5; peek.style.display = 'block'; }
  frame(dt, y, H) {
    const d = this.d; this.t += dt; this.sq -= dt; const sad = d.sad > 0.7;
    if (this.sq < 0) { this.sq = sad ? 1.5 + Math.random() : 0.8 + Math.random() * 0.9; sound.squeak(sad); }
    this.g.setTransform(2, 0, 0, 2, 0, 0); this.g.clearRect(0, 0, 300, 300);
    this.P.puff(150, 262, 1.32, { t: this.t * (sad ? 0.7 : 1.5), wave: !sad, mood: sad ? 'sad' : 'open', noGround: true, tilt: Math.sin(this.t * 3) * 0.07 * (sad ? 0.4 : 1) });
    const up = 74 + d.peek * H + Math.abs(Math.sin(this.t * 4.4)) * (sad ? 5 : 22) + Math.min(70, Math.max(0, y) * H * 0.35);
    this.el.style.transform = `translate3d(0,${((1 - Math.max(0, y)) * H - up).toFixed(1)}px,0)`;
  }
  end() { this.el.style.display = 'none'; }
}
const views = { loading: Loading, notice: Notice, cute: Cute };
export const makeView = (d, card, peek) => new views[d.name](d, card, peek);
