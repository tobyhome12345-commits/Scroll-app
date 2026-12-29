// Settings (three dots) and the hidden debug panel (tap "more." 5 times).
import { cfg, spec, setValue, resetValues, tweaks } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { save } from '../save.js';
import { ModeSlider } from './slider.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export class Settings {
  // app: {game, title(), startOver(), playing}
  constructor(root, app) { this.root = root; this.app = app; const s = save.settings(); haptics.on = s.buzz; sound.setOn(s.sound); app.game.setCalm(s.calm); root.addEventListener('click', e => { if (e.target === root) this.close(); }); }
  get open() { return this.root.classList.contains('on'); }
  sheet(...kids) { this.root.textContent = ''; const s = el('div', { className: 'sheet0' }, ...kids); this.root.append(s); this.app.game.breathe(); this.root.classList.add('on'); }
  opt(name, note, on, set) {
    const sw = el('div', { className: 'sw' + (on ? ' on' : '') }); sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', on); sw.setAttribute('aria-label', name); const l = el('div', {}, name); if (note) l.append(el('small', { textContent: note }));
    const r = el('div', { className: 'opt' }, l, sw); r.onclick = () => { on = !on; sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on); const v = save.settings(); set(v, on); save.setSettings(v); sound.tap(); haptics.tick(0.4); }; return r;
  }
  button(t, fn, cls = '') { return el('button', { textContent: t, className: cls, onclick: () => { sound.tap(); haptics.tick(0.4); fn(); } }); }
  show() {
    const s = save.settings(), A = this.app, k = [el('h2', { textContent: 'Settings' }),
      el('div', { className: 'pair' }, this.opt('Sound', '', s.sound, (v, on) => { v.sound = on; sound.setOn(on); }), this.opt('Buzz', '', s.buzz, (v, on) => { v.buzz = on; haptics.on = on; if (!on) haptics.stop(); })),
      this.opt('Reduced flashing', 'No flicker, shaking or scrambled text', s.calm, (v, on) => { v.calm = on; A.game.setCalm(on); }), el('div', { className: 'opt' }, el('div', {}, 'Difficulty', el('small', { textContent: A.playing ? 'Change it whenever. It starts with the next post.' : 'Change it whenever you like.' }))), this.slider()], back = this.button(A.playing ? 'Back' : 'Done', () => this.close());
    if (A.playing && A.level.id.startsWith('tutorial') && save.progress().tutorial) k.push(this.button(A.game.feed.practice ? 'Skip the practice' : 'Skip the tutorial', () => { this.root.classList.remove('on'); A.skip(); }, 'quiet'));
    k.push(A.playing ? el('div', { className: 'pair' }, back, this.button('Title', () => { this.close(true); A.leave(); }, 'quiet')) : back); this.sheet(...k);
  }
  slider() { return new ModeSlider(this.app.mode, m => this.app.setMode(m), { calm: save.settings().calm }).el; }
  // Just the slider, and a way in. Shown before the tutorial and before a level.
  choose(title, go) { this.sheet(el('h2', { textContent: title }), this.slider(), this.button('Start', () => { this.close(); go(); }, 'hot'), this.button('Back', () => this.close(), 'quiet')); }
  // Pick any part you've already reached.
  chapters(list) {
    const k = [el('h2', { textContent: 'Chapters' })]; for (const c of list) { const b = this.button('', () => { this.close(); c.go(); }, c.locked ? 'quiet chap' : 'chap'); b.append(el('span', { textContent: c.locked ? '???' : c.name }), el('i', { textContent: c.locked ? '' : c.note || '' })); b.disabled = !!c.locked; k.push(b); }
    k.push(this.button('Back', () => this.close(), 'quiet')); this.sheet(...k);
  }
  ask(title, note, yes, fn) { this.sheet(el('h2', { textContent: title }), el('div', { className: 'opt', textContent: note }), this.button(yes, () => { this.close(); fn(); }, 'hot'), this.button('No, go back', () => this.close(), 'quiet')); }
  close(leaving) { if (!this.open) return; this.root.classList.remove('on'); if (!leaving) this.app.settled(); }
}

export class Debug {
  constructor(root, game) { this.root = root; this.game = game; this.built = false; }
  get open() { return this.root.classList.contains('on'); }
  close() { this.root.classList.remove('on'); clearInterval(this.timer); }
  show() { if (!this.game.feed) return; if (!this.built) this.build(); if (this.jumpsFor !== this.game.level) this.fillJumps(); this.root.classList.add('on'); this.timer = setInterval(() => this.refresh(), 200); this.refresh(); }
  build() {
    this.built = true; const g = this.game, R = this.root; const fold = el('button', { textContent: 'Fold', onclick: () => { R.classList.toggle('small'); fold.textContent = R.classList.contains('small') ? 'Unfold' : 'Fold'; } });
    this.live = el('div', { className: 'live' }); this.tags = el('div');
    const said = b => { const t = b.textContent; b.textContent = 'Done'; setTimeout(() => b.textContent = t, 900); };
    const tool = (t, fn) => el('button', { textContent: t, onclick: e => { fn(); said(e.target); } });
    const tools = el('div', { className: 'tools' }, tool('Win this panic', () => { const s = g.stay; if (s.gripping) { if (s.def) { s.startBeg(); s.free = 8; } else { s.phase = s.plan.length - 1; s.phaseT = 999; s.fight.held = true; } } }),
      tool('Find every key post', () => { if (g.feed.story) g.feed.keys.forEach(b => { g.feed.found[b.id] = true; save.find(b.id); }); }),
      tool('Jump to the last post', () => { if (!g.feed.story) return; g.breathe(); const i = g.scroller.index; g.feed.redecideAfter(i); g.feed.at.act = g.level.acts.length; g.feed.at.wait = []; g.stay.clear(); g.scroller.mode = 'idle'; g.scroller.locked = false; g.scroller.go(i + 1); }),
      tool('Clear tag scores', () => { g.feed.algo.scores = {}; g.feed.redecideAfter(g.scroller.index); }),
      tool('Copy changed values', () => { const t = JSON.stringify(tweaks(), null, 1); try { navigator.clipboard.writeText(t).catch(() => {}); } catch {} }),
      tool('Reset all values', () => { resetValues(); this.syncAll(); g.applyScale(); }));
    const jump = this.jumps = el('div', { className: 'jump' }); this.fillJumps();
    const groups = []; this.rows = [];
    for (const name in spec) { const d = el('details', {}, el('summary', { textContent: name })); if (name === 'stay' || name === 'hold') d.open = true;
      for (const k in spec[name]) { const [def, min, max, step, help] = spec[name][k]; const val = el('b'), input = el('input', { type: 'range', min, max, step }), lab = el('label', {}, el('span', {}, k, val), el('small', { textContent: help }), input); const sync = () => { input.value = cfg[name][k]; val.textContent = +(+cfg[name][k]).toFixed(3); lab.classList.toggle('mod', cfg[name][k] !== def); };
        input.oninput = () => { setValue(name, k, +input.value); sync(); if (name === 'look') { g.scale = null; g.applyScale(); } }; sync(); this.rows.push(sync); d.append(lab); } groups.push(d); }
    const h = t => el('summary', { textContent: t });
    R.append(el('div', { className: 'head' }, el('b', { textContent: 'Debug' }), fold, el('button', { textContent: 'Close', onclick: () => this.close() })),
      el('div', { className: 'body' }, this.live, h('What the feed thinks you like'), this.tags, tools, el('details', {}, h('Jump to a post (red = suspicious)'), jump), ...groups));
  }
  fillJumps() { const g = this.game, B = {}, L = g.level; if (!L) return; this.jumps.textContent = ''; L.beats.forEach((b, i) => (b.forms || [b.post]).forEach(f => B[f] = i)); const mine = new Set([...Object.keys(B), ...(L.pool || []), ...(L.extras || []), ...(L.acts || []).flatMap(a => a.slots).flatMap(s => typeof s === 'string' ? [s] : Object.values(s))].filter(s => s[0] !== '!')); for (const id of mine) { const s = id in B; this.jumps.append(el('button', { className: s ? 's' : '', textContent: id, onclick: () => this.jump(id, B[id]) })); } this.jumpsFor = L; }
  syncAll() { this.rows.forEach(f => f()); }
  jump(id, beat) { if (!this.game.feed.story && beat === undefined && this.game.level.kind === 'lesson') return; const g = this.game, i = g.scroller.index; g.breathe(); g.feed.redecideAfter(i); const e = beat === undefined ? { id, kind: 'normal' } : { id, kind: 'secret', beat, live: true, practice: true, v: this.jv = (this.jv || 0) + 1 }; e.mode = g.feed.mode; if (g.feed.story) Object.assign(e, { act: g.entry.act || 0, day: g.entry.day, u: JSON.parse(JSON.stringify(g.feed.at)) }); g.feed.entries.splice(i + 1, Infinity, e); g.feed.count++; g.stay.clear(); g.scroller.mode = 'idle'; g.scroller.locked = false; g.teaser = null; g.scroller.go(i + 1); }
  refresh() {
    const g = this.game, s = g.stay, F = g.feed; if (g.ended) return; const n = F.entries[g.scroller.index + 1];
    this.live.textContent = `${g.entry.id} (${s.state})  tension ${s.tension.toFixed(2)}  pull ${s.gripping ? s.fight.pull.toFixed(2) : '0'}  slid ${s.gripping ? s.fight.y.toFixed(2) : '0'}\nnext: ${n ? n.id : 'undecided'}   ${F.story ? `act ${F.act + 1}, leaning ${F.lean()}, keys ${Object.keys(F.found).length}/8, waiting ${F.at.wait.map(w => g.level.beats[w.beat].id).join(' ') || 'none'}` : `secret ${F.beat + 1}/${g.level.beats.length}`}\n${F.mode}, ${F.strikes} strikes left${g.entry.v === undefined ? '' : `, version ${g.entry.v}`}`; this.live.style.whiteSpace = 'pre-line';
    this.tags.textContent = ''; for (const [t, v] of Object.entries(g.feed.algo.scores).sort((a, b) => b[1] - a[1])) { const bar = el('i', { className: v < 0 ? 'neg' : '' }); bar.style.left = v < 0 ? `${40 + v * 10}%` : '40%'; bar.style.width = Math.abs(v) * 10 + '%'; this.tags.append(el('div', { className: 'tag' }, el('span', { textContent: t }), el('u', {}, bar), el('em', { textContent: v.toFixed(1) }))); }
  }
}
