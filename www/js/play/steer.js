// The feed shows you more of whatever you stop for. So stop for the right
// things. (Twist: make it STOP showing you something.)
import { cfg } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play, el } from './base.js';

export class Steer extends Play {
  constructor(...a) { super(...a); this.anti = this.enc.twist === 'stop'; this.wanted = this.anti ? this.e.topic !== this.enc.want : this.e.topic === this.enc.want; this.score = 0; this.lin = 0; }
  begin() { if (this.e.kind === 'secret') { this.hit = 0.5; this.strip(true); return; } this.strip(); }
  // The bar under the logo: how close the hidden post is.
  strip(open) {
    this.G.stripEl.textContent = ''; const B = this.bar = this.add(el('div', 'steer'), this.G.stripEl), n = this.F.need(this.enc.id), s = open ? n : this.F.at.steer ? this.F.at.steer.got : 0; B.append(el('b', '', this.enc.label)); const row = el('span'); for (let i = 0; i < n; i++) row.append(el('i', i < s ? 'on' : '')); B.append(row); this.row = row; if (open) B.classList.add('open');
    if (this.e.topic) { const t = this.chip = this.add(el('div', 'topic'), this.c.el.querySelector('.tags')); t.append(el('small', '', 'more '), el('b', '', this.enc.names[this.e.topic])); t.classList.toggle('yes', this.wanted); }
  }
  mark(d) { const had = this.F.at.steer ? this.F.at.steer.got : 0, s = this.F.steer(this.e, d, this.c.index); if (s === null) return; if (this.row) [...this.row.children].forEach((x, i) => { x.classList.toggle('on', i < s); if (i === s - 1 && d > 0) { x.classList.remove('new'); void x.offsetWidth; x.classList.add('new'); } }); if (d > 0) { sound.lock(s); haptics.thud(0.4, 25); if (s >= this.F.need(this.enc.id)) { this.G.toast(this.enc.open, 2200); this.got = true; } } else if (had > s) { sound.nope(); haptics.tick(0.5); } this.score += d; }
  liked(on) {
    if (this.done || !this.row || this.got && on) return; const G = this.G; if (on) { if (this.wanted) { if (!this.lin) this.mark(1); G.muse('right'); } else { this.mark(-1); this.bad = true; G.muse('wrong'); } } else if (this.wanted) { if (!this.lin) this.mark(-1); } else if (this.bad) { this.mark(1); this.bad = false; }
  }
  frame(dt) {
    if (this.hit !== undefined) { this.hit -= dt; if (this.hit <= 0 && !this.done) this.win([200, 430]); return; } if (this.done || !this.here || this.G.settling || this.got) return; const P = cfg.play; this.since = (this.since || 0) + dt; if (this.lin || this.score) return;
    const k = this.since / (this.wanted ? P.linger : P.linger * (this.easy ? 2.6 : 1.9)); if (this.chip) this.chip.style.setProperty('--k', Math.min(1, k)); if (k >= 1) { this.lin = 1; this.chip.classList.add('full'); if (this.wanted) this.mark(1); else { this.mark(-1); this.G.muse('wrong'); } }
  }
  // Scrolled on. Skipping what you don't want counts too, in the twist.
  away(since, dir) { if (this.done || !this.row || dir < 0) return; if (this.anti && !this.wanted && !this.lin && !this.score && since < cfg.play.skip + 0.8) { this.mark(1); this.G.muse('skipped'); } const s = this.F.at.steer; if (s && s.n > 9 && s.got < this.F.need(this.enc.id) && !this.easy) this.F.unsteer(this.e, this.c.index + 1); }
  tip() { if (this.done || this.got || this.e.kind === 'secret') return ''; if (this.e.n === 0 || this.easy && this.stuck > 5) return this.enc.tip; return this.e.n === 1 && this.isNew ? this.enc.tip2 || '' : ''; }
}
