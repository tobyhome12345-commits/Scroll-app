// Settings (three dots) and the hidden debug panel (tap "more." 5 times).
import { cfg, spec, setValue, resetValues, tweaks } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { save } from '../save.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export class Settings {
  constructor(root, game) {
    this.root = root; const s = save.settings(); haptics.on = s.buzz; sound.setOn(s.sound);
    const row = (name, on, set) => { const sw = el('div', { className: 'sw' + (on ? ' on' : '') }); sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', on); sw.setAttribute('aria-label', name); const r = el('div', { className: 'row' }, name, sw); r.onclick = () => { on = !on; sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on); const v = save.settings(); set(v, on); save.setSettings(v); }; return r; };
    const sheet = el('div', { className: 'sheet' },
      row('Sound', s.sound, (v, on) => { v.sound = on; sound.setOn(on); if (on) setTimeout(() => sound.like(true), 60); }),
      row('Vibration', s.buzz, (v, on) => { v.buzz = on; haptics.on = on; if (on) haptics.thud(0.8, 40); else haptics.stop(); }),
      el('button', { textContent: 'Back to the feed', onclick: () => this.close() }),
      el('button', { className: 'quiet', textContent: 'Start over', onclick: () => { this.close(); game.restart('all'); } }));
    root.append(sheet); root.onclick = e => { if (e.target === root) this.close(); };
    this.game = game;
  }
  get open() { return this.root.classList.contains('on'); }
  show() { this.game.breathe(); this.root.classList.add('on'); }
  close() { this.root.classList.remove('on'); }
}

export class Debug {
  constructor(root, game) { this.root = root; this.game = game; this.built = false; }
  get open() { return this.root.classList.contains('on'); }
  close() { this.root.classList.remove('on'); clearInterval(this.timer); }
  show() { if (!this.built) this.build(); this.root.classList.add('on'); this.timer = setInterval(() => this.refresh(), 200); this.refresh(); }
  build() {
    this.built = true; const g = this.game, R = this.root; const fold = el('button', { textContent: 'Fold', onclick: () => { R.classList.toggle('small'); fold.textContent = R.classList.contains('small') ? 'Unfold' : 'Fold'; } });
    this.live = el('div', { className: 'live' }); this.tags = el('div');
    const said = b => { const t = b.textContent; b.textContent = 'Done'; setTimeout(() => b.textContent = t, 900); };
    const tool = (t, fn) => el('button', { textContent: t, onclick: e => { fn(); said(e.target); } });
    const tools = el('div', { className: 'tools' }, tool('Win this panic', () => { const s = g.stay; if (s.gripping) { s.phase = s.plan.length - 1; s.phaseT = 999; s.fight.held = true; } }),
      tool('Clear tag scores', () => { g.feed.algo.scores = {}; g.feed.redecideAfter(g.scroller.index); }),
      tool('Copy changed values', () => { const t = JSON.stringify(tweaks(), null, 1); try { navigator.clipboard.writeText(t).catch(() => {}); } catch {} }),
      tool('Reset all values', () => { resetValues(); this.syncAll(); g.applyScale(); }));
    const jump = el('div', { className: 'jump' }); const secretBeat = {}; g.level.beats.forEach((b, i) => b.forms.forEach(f => secretBeat[f] = i));
    for (const id in g.posts) { const s = id in secretBeat; jump.append(el('button', { className: s ? 's' : '', textContent: id, onclick: () => this.jump(id, secretBeat[id]) })); }
    const groups = []; this.rows = [];
    for (const name in spec) { const d = el('details', {}, el('summary', { textContent: name })); if (name === 'stay' || name === 'hold') d.open = true;
      for (const k in spec[name]) { const [def, min, max, step, help] = spec[name][k]; const val = el('b'), input = el('input', { type: 'range', min, max, step }), lab = el('label', {}, el('span', {}, k, val), el('small', { textContent: help }), input); const sync = () => { input.value = cfg[name][k]; val.textContent = +(+cfg[name][k]).toFixed(3); lab.classList.toggle('mod', cfg[name][k] !== def); };
        input.oninput = () => { setValue(name, k, +input.value); sync(); if (name === 'look') { g.scale = null; g.applyScale(); } }; sync(); this.rows.push(sync); d.append(lab); } groups.push(d); }
    const h = t => el('summary', { textContent: t });
    R.append(el('div', { className: 'head' }, el('b', { textContent: 'Debug' }), fold, el('button', { textContent: 'Close', onclick: () => this.close() })),
      el('div', { className: 'body' }, this.live, h('What the feed thinks you like'), this.tags, tools, el('details', {}, h('Jump to a post (purple = secret)'), jump), ...groups));
  }
  syncAll() { this.rows.forEach(f => f()); }
  jump(id, beat) { const g = this.game, i = g.scroller.index; g.breathe(); g.feed.redecideAfter(i); const e = beat === undefined ? { id, kind: id === g.level.ending.post ? 'ending' : 'normal' } : { id, kind: 'secret', beat, live: true, practice: true }; g.feed.entries.splice(i + 1, Infinity, e); g.feed.count++; g.stay.clear(); g.scroller.mode = 'idle'; g.scroller.locked = false; g.teaser = null; g.scroller.go(i + 1); }
  refresh() {
    const g = this.game, s = g.stay, n = g.feed.entries[g.scroller.index + 1], b = g.feed.currentBeat;
    this.live.textContent = `${g.entry.id} (${s.state})  tension ${s.tension.toFixed(2)}  pull ${s.gripping ? s.fight.pull.toFixed(2) : '0'}  slid ${s.gripping ? s.fight.y.toFixed(2) : '0'}\nnext: ${n ? n.id + (n.why ? ` (likes ${n.why})` : '') : 'undecided'}   secret ${g.feed.beat + 1}/${g.level.beats.length}${b ? ` in ${Math.max(0, g.feed.gapLeft)}` : ''}`; this.live.style.whiteSpace = 'pre-line';
    this.tags.textContent = ''; for (const [t, v] of Object.entries(g.feed.algo.scores).sort((a, b) => b[1] - a[1])) { const bar = el('i', { className: v < 0 ? 'neg' : '' }); bar.style.left = v < 0 ? `${40 + v * 10}%` : '40%'; bar.style.width = Math.abs(v) * 10 + '%'; this.tags.append(el('div', { className: 'tag' }, el('span', { textContent: t }), el('u', {}, bar), el('em', { textContent: v.toFixed(1) }))); }
  }
}
