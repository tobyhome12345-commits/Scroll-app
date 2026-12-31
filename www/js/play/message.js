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
  constructor(...a) { super(...a); const E = this.enc, n = this.need = this.less([2, 3, 3, 3][this.level]); this.asks = (this.F.run || this.e.v ? shuffle(this.rng, E.asks) : E.asks.slice()).slice(0, 4); this.got1 = 0; this.queue = []; this.wait = 0.5; this.nice = 0; this.need = Math.min(n, this.asks.length); }
  begin() { super.begin(); const B = this.box = this.add(el('div', 'chat')); this.log = el('div', 'log'); this.opts = el('div', 'opts'); B.append(this.log, this.opts); this.say('them', this.enc.hello[(this.e.v || 0) % this.enc.hello.length]); this.queue.push(() => this.offer()); }
  get busy() { return this.flash > 0; }
  say(who, text, cls = '') { this.queue.push(() => { const d = el('div', 'msg ' + who + ' ' + cls, text); this.log.append(d); while (this.log.children.length > 4) this.log.firstChild.remove(); who === 'them' ? sound.voice('fake', text, { sly: this.level > 1 && cls !== 'lie' }) : sound.bip(true); this.wait = 0.55 + Math.min(1.1, text.length * 0.022); }); }
  offer() {
    const q = this.asks[0], L = [{ t: q.ask, k: 'ask' }]; if (this.level > 0) L.push({ t: q.leak, k: 'leak' }); L.push({ t: q.dull, k: 'dull' }); this.opts.textContent = '';
    for (const o of shuffle(this.rng, L)) { const b = el('div', 'opt1', o.t); b.dataset.k = o.k; b.dataset.pick = 1; this.opts.append(b); } this.q = q; this.opts.classList.remove('tore'); this.opts.classList.add('on'); this.ready = true;
  }
  down(f) { const b = f.target && f.target.closest && f.target.closest('.opt1'); if (!b || !this.ready || this.done) return false; this.b = b; this.f0 = [f.x, f.y]; b.classList.add('held'); return 'maybe'; }
  move(f) { if (this.b && Math.hypot(f.x - this.f0[0], f.y - this.f0[1]) > 14) { this.b.classList.remove('held'); this.b = null; } }
  up(f) { const b = this.b; this.b = null; if (!b || !this.ready) return; b.classList.remove('held'); b.classList.add('mine'); this.opts.classList.add('tore'); sound.paper0(); this.pick(b.dataset.k, b.textContent, f); }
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

// It's really her this time, down a tin can and a bit of string. But the feed's
// sat on the string, and it keeps swapping one of her words.
export class Cans extends Talk {
  constructor(...a) { super(...a); const E = this.enc, n = this.less([2, 3, 3, 4][this.level]), m = this.m = ['easy', 'medium', 'hard', 'death'][this.level], L = E.lines; this.lines = [...shuffle(this.rng, L.slice(0, -1)).slice(0, this.e.told ? 0 : n - 1), L[L.length - 1]].map(l => ({ ...l, bad: l.bad[m] || l.bad.medium })); this.n = 0; this.go('wait'); }
  begin() { super.begin(); this.box = this.add(el('div', 'chat cans')); this.line = el('div', 'msg them'); this.box.append(this.line); this.listen(); }
  // Something's coming down the string…
  listen() { this.line.textContent = ''; this.line.classList.remove('good'); this.line.classList.add('on', 'soon'); this.line.append(el('i'), el('i'), el('i')); }
  go(p) { this.p = p; this.s = 0; this.said = false; }
  get busy() { return true; }
  get ready() { return this.p === 'read'; }
  put() {
    const l = this.lines[this.n], [a, b] = l.say.split('{}'); this.line.textContent = ''; this.line.classList.remove('good', 'soon'); const add = (t, bad) => { const w = el('b', bad ? 'swap' : '', t); w.dataset.w = bad ? 'swap' : 'hers'; this.line.append(w, ' '); return w; };
    for (const w of a.split(' ').filter(Boolean)) add(w); this.bad = add(l.bad + (l.end || ''), true); for (const w of b.split(' ').filter(Boolean)) add(w); this.line.classList.add('on');
  }
  frame(dt) {
    if (!this.box || this.done || !this.here) return; this.s += dt;
    if (this.p === 'wait') { if (this.s > 0.5) this.go('send'); }
    else if (this.p === 'send') { if (!this.said) { this.said = true; this.listen(); sound.voice('juno', this.lines[this.n].say, { tin: 1, max: 6 }); } if (this.s > 0.62 && !this.snap) { this.snap = 1; sound.snap(); } if (this.s > 1.3) { this.snap = 0; this.put(); sound.page(2); haptics.tick(0.5); this.go('read'); } }
    else if (this.p === 'fix') { if (this.s > 1.75) { if (++this.n < this.lines.length) this.go('send'); else { this.go('off'); this.got = true; this.box.classList.add('gone'); } } }
    else if (this.p === 'off' && this.s > 0.7) this.win([130, 420]);
  }
  down(f) { const w = f.target && f.target.closest && f.target.closest('[data-w]'); if (!w || this.p !== 'read' || this.done) return false; this.w = w; w.classList.add('held'); return 'maybe'; }
  move(f) { if (this.w && Math.hypot(f.x - f.x0, f.y - f.y0) > 16) { this.w.classList.remove('held'); this.w = null; } }
  up(f) {
    const w = this.w; this.w = null; if (!w || this.p !== 'read') return; w.classList.remove('held'); if (w.dataset.w !== 'swap') { this.miss = (this.miss || 0) + 1; w.classList.add('shake'); setTimeout(() => w.classList.remove('shake'), 400); this.slip(f.x, f.y, 'no, she meant that one!'); return; }
    this.mend(w);
  }
  // She puts it right herself.
  show() { if (this.p === 'read' && this.s > 1.7) this.mend(this.line.querySelector('.swap')); }
  mend(w) {
    const l = this.lines[this.n]; w.textContent = l.ok + (l.end || ''); w.className = 'fixed'; this.line.classList.add('good'); sound.crack(Math.min(3, this.n + 1)); haptics.thud(0.6 + 0.1 * this.n, 40); sound.boing(); sound.voice('juno', l.say, { tin: 1, max: 6, wait: 0.16 }); this.G.toast(l.why, 1700); this.go('fix');
  }
  tip() { if (this.done || this.got) return ''; const E = this.enc; if (this.e.told && !(this.mine > 0)) return E.show; return this.p === 'fix' ? '' : this.n && !this.easy ? '' : this.ready && (this.tries || (this.easy || this.isNew && this.level < 2) && this.stuck > 14) ? E.hint1 : this.ready ? E.tip2 : E.tip; }
  look(v) { v.p = this.p; v.s = this.s; v.n = this.n; v.of = this.lines.length; }
}
