// Talk to Juno. Ask what only the real one would know, and don't give her the
// answer. (Twist: two of them, side by side. One's real.)
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, el } from './base.js';

const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// The chat takes over the bottom of the post, where the caption was.
class Talk extends Play {
  begin() { this.c.el.classList.add('chatting'); }
  win(at) { this.c.el.classList.remove('chatting'); super.win(at); }
  end() { this.c.el.classList.remove('chatting'); super.end(); }
}

export class Message extends Talk {
  constructor(...a) { super(...a); const E = this.enc, n = this.need = [2, 3, 3, 3][this.level]; this.asks = (this.F.run || this.e.v ? shuffle(this.rng, E.asks) : E.asks.slice()).slice(0, 4); this.got1 = 0; this.queue = []; this.wait = 0.5; this.nice = 0; this.need = Math.min(n, this.asks.length); }
  begin() { super.begin(); const B = this.box = this.add(el('div', 'chat')); this.log = el('div', 'log'); this.opts = el('div', 'opts'); B.append(this.log, this.opts); this.say('them', this.enc.hello[(this.e.v || 0) % this.enc.hello.length]); this.queue.push(() => this.offer()); }
  get busy() { return this.flash > 0; }
  say(who, text, cls = '') { this.queue.push(() => { const d = el('div', 'msg ' + who + ' ' + cls, text); this.log.append(d); while (this.log.children.length > 4) this.log.firstChild.remove(); who === 'them' ? sound.voice('fake', text, { sly: this.level > 1 && cls !== 'lie' }) : sound.bip(true); this.wait = 0.55 + Math.min(1.1, text.length * 0.022); }); }
  offer() {
    const q = this.asks[0], L = [{ t: q.ask, k: 'ask' }]; if (this.level > 0) L.push({ t: q.leak, k: 'leak' }); L.push({ t: q.dull, k: 'dull' }); this.opts.textContent = '';
    for (const o of shuffle(this.rng, L)) { const b = el('div', 'opt1', o.t); b.dataset.k = o.k; b.dataset.pick = 1; this.opts.append(b); } this.q = q; this.opts.classList.add('on'); this.ready = true;
  }
  down(f) { const b = f.target && f.target.closest && f.target.closest('.opt1'); if (!b || !this.ready || this.done) return false; this.b = b; this.f0 = [f.x, f.y]; b.classList.add('held'); return 'maybe'; }
  move(f) { if (this.b && Math.hypot(f.x - this.f0[0], f.y - this.f0[1]) > 14) { this.b.classList.remove('held'); this.b = null; } }
  up(f) { const b = this.b; this.b = null; if (!b || !this.ready) return; b.classList.remove('held'); this.pick(b.dataset.k, b.textContent, f); }
  pick(k, text, f) {
    this.ready = false; this.opts.classList.remove('on'); haptics.tick(0.5); const q = this.q; this.say('me', text); this.got0 = true;
    if (k === 'ask') { this.say('them', q.lie, 'lie'); this.queue.push(() => { this.got1++; this.asks.shift(); this.flash = 0.8; sound.crack(this.got1); haptics.thud(0.5 + 0.15 * this.got1, 40); this.G.toast(q.why, 2300); this.wait = 1.5; if (this.got1 >= this.need) { this.got = true; this.say('them', this.enc.bust); this.queue.push(() => { this.wait = 0.9; }); this.queue.push(() => { this.box.classList.add('gone'); this.win([200, 430]); }); } else this.queue.push(() => this.offer()); }); return; }
    // Now she knows that one. Ask something else (she'll have forgotten by the time it comes round again).
    if (k === 'leak') { this.say('them', q.thanks); this.queue.push(() => { this.asks.push(this.asks.shift()); this.leaks = (this.leaks || 0) + 1; if (this.slip(f.x, f.y, 'you told her the answer!') === false || this.done) return; this.leaks > 3 && !this.easy ? this.lose('bored') : this.queue.push(() => this.offer()); }); return; }
    this.nice++; this.say('them', q.chat); this.queue.push(() => { if (this.nice >= 4 && !this.easy) { this.say('them', this.enc.bye); this.queue.push(() => this.lose('bored')); return; } if (this.nice === 1 || this.easy) this.G.toast('she can say that to anyone', 1900); this.offer(); });
  }
  frame(dt) { if (this.flash) this.flash = Math.max(0, this.flash - dt); if (!this.here && !this.done || !this.box) return; this.wait -= dt; if (this.wait <= 0 && this.queue.length) this.queue.shift()(); }
  look(v) { v.crack = this.got1 / this.need; v.flash = this.flash || 0; v.talk = this.wait > 0 && this.queue.length ? 1 : 0; }
}

export class Twins extends Talk {
  constructor(...a) { super(...a); const E = this.enc; this.left = this.rng.next() < 0.5; const n = [2, 3, 3, 3][this.level], m = ['easy', 'medium', 'hard', 'death'][this.level]; this.rounds = shuffle(this.rng, E.rounds).slice(0, n).map(r => ({ ask: r.ask, real: r.real, fake: r.fake[m] || r.fake.medium })); this.i = -1; this.wait = 0.4; this.phase = 'talk'; }
  begin() { super.begin(); const B = this.box = this.add(el('div', 'chat twins')); this.q = el('div', 'msg me big'); this.pair = el('div', 'pair2'); this.a = el('div', 'msg them'); this.b = el('div', 'msg them'); this.pair.append(this.a, this.b); this.opts = el('div', 'opts'); B.append(this.pair, this.q, this.opts); }
  frame(dt) { if (!this.box || this.done || !this.here) return; if (this.fin) { this.fin -= dt; if (this.fin <= 0) { this.box.classList.add('gone'); this.win(this.left ? [110, 420] : [290, 420]); } return; } this.wait -= dt; if (this.wait > 0 || this.phase !== 'talk') return; if (this.step === 1) { this.step = 2; const r = this.rounds[this.i], A = this.left ? r.real : r.fake, B = this.left ? r.fake : r.real; this.a.textContent = A; this.b.textContent = B; this.pair.classList.add('on'); const X = (s, left, w) => sound.voice(s === r.real ? 'juno' : 'fake', s, { pan: left ? -0.7 : 0.7, wait: w, max: 7, sly: this.level > 2 }); X(A, true, 0); X(B, false, 0.85); this.phase = 'read'; this.offer(); return; } this.i++; this.q.textContent = this.rounds[this.i].ask; this.q.classList.add('on'); this.pair.classList.remove('on'); sound.bip(true); this.step = 1; this.wait = 1; }
  offer() { const last = this.i >= this.rounds.length - 1; this.opts.textContent = ''; const b = el('div', 'opt1', last ? 'Now hold the real one' : 'Ask something else'); if (last) b.classList.add('note'); else b.dataset.next = 1; this.opts.append(b); this.opts.classList.add('on'); this.last = last; }
  down(f) { const b = f.target && f.target.closest && f.target.closest('[data-next]'); if (!b || this.done) return false; this.b0 = b; b.classList.add('held'); return 'maybe'; }
  up() { const b = this.b0; this.b0 = null; if (!b) return; b.classList.remove('held'); if (this.phase !== 'read' || this.last) return; this.phase = 'talk'; this.opts.classList.remove('on'); this.wait = 0.2; this.step = 0; haptics.tick(0.4); }
  move(f) { if (this.b0 && Math.abs(f.y - f.y0) > 14) { this.b0.classList.remove('held'); this.b0 = null; } }
  holds(x, y) { return !this.done && !this.fin && this.phase === 'read' && y > 150 && y < 640; }
  judge(x) { if ((x < 200) === this.left) { this.got = true; this.fin = 0.7; this.pick = this.left ? -1 : 1; return { ok: true }; } this.bad = true; return { say: 'that one’s cardboard!' }; }
  tip() { return this.done || this.got ? '' : this.phase === 'read' && this.last ? this.enc.tip2 : this.enc.tip; }
  look(v) { v.lv = this.level; v.left = this.left; v.pick = this.pick || 0; v.told = this.bad && this.easy ? 1 : 0; v.talk = this.phase === 'read' ? 1 : 0; }
}
