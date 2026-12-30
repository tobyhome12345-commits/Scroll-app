// Settings (three dots) and the hidden debug panel (tap "more." 5 times).
import { cfg, spec, setValue, resetValues, tweaks } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { save } from '../save.js';
import { ModeSlider } from './slider.js';
import { StylePicker, Volume } from './tunes.js';
import { music } from '../music/index.js';
import { ears } from '../ears.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export class Settings {
  // app: {game, title(), startOver(), playing}
  constructor(root, app) { this.root = root; this.app = app; const s = save.settings(); haptics.on = s.buzz; music.style = s.style; music.vol = s.tuneVol; music.on = s.music; music.mode = s.mode; sound.set(s.fxVol); app.game.setCalm(s.calm); root.addEventListener('click', e => { if (e.target === root) this.close(); }); }
  get open() { return this.root.classList.contains('on'); }
  sheet(...kids) { this.root.textContent = ''; const s = el('div', { className: 'sheet0' }, ...kids); this.root.append(s); this.app.game.breathe(); this.root.classList.add('on'); }
  sw(name, on, set) { const sw = el('div', { className: 'sw' + (on ? ' on' : '') }); sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', on); sw.setAttribute('aria-label', name); sw.onclick = e => { e.preventDefault(); on = !on; sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on); const v = save.settings(); set(v, on); save.setSettings(v); sound.tap(); haptics.tick(0.4); }; return sw; }
  opt(name, note, on, set) {
    const sw = this.sw(name, on, set); const l = el('div', {}, name); if (note) l.append(el('small', { textContent: note }));
    const r = el('div', { className: 'opt' }, l, sw); r.onclick = e => { if (e.target !== sw) sw.click(); }; return r;
  }
  button(t, fn, cls = '') { return el('button', { textContent: t, className: cls, onclick: () => { sound.tap(); haptics.tick(0.4); fn(); } }); }
  show() {
    const s = save.settings(), A = this.app, k = [el('h2', { textContent: 'Settings' }),
      ...this.volumes(s), el('div', { className: 'pair' }, this.opt('Buzz', '', s.buzz, (v, on) => { v.buzz = on; haptics.on = on; if (!on) haptics.stop(); }), this.opt('Less flashing', '', s.calm, (v, on) => { v.calm = on; A.game.setCalm(on); })),
      el('h3', { className: 'sub', textContent: 'Music style' }), this.picker(), el('h3', { className: 'sub', textContent: 'Difficulty' }, A.playing ? el('small', { textContent: 'starts with the next post' }) : ''), this.slider()], back = this.button(A.playing ? 'Back' : 'Done', () => this.close());
    k.push(A.playing ? el('div', { className: 'pair' }, back, this.button('Title', () => { this.close(true); A.leave(); }, 'quiet')) : back); this.sheet(...k);
  }
  slider() { return new ModeSlider(this.app.mode, m => { this.app.setMode(m); music.mode = this.app.playing ? music.mode : m; if (this.tunes) this.tunes.again(); }, { calm: save.settings().calm }).el; }
  picker() { return (this.tunes = new StylePicker(() => this.app.mode)).el; }
  volumes(s) {
    const keep = k => x => { const v = save.settings(); v[k] = x; save.setSettings(v); };
    return [new Volume('Music', s.tuneVol, x => { ears.want(); music.vol = x; music.level(0.03); if (!x !== !music.deck) music.sync(); if (this.tunes) this.tunes.show(); }, keep('tuneVol'), this.sw('Music on', s.music, (v, on) => { v.music = on; save.setSettings(v); music.on = on; if (on) ears.want(); music.sync(); if (this.tunes) this.tunes.show(); })).el, new Volume('Effects', s.fxVol, x => sound.set(x), x => { keep('fxVol')(x); sound.like(true); }).el];
  }
  // Just the slider, and a way in. Shown before the tutorial and before a level.
  choose(title, go) { this.sheet(el('h2', { textContent: title }), this.slider(), el('h3', { className: 'sub', textContent: 'Music style' }), this.picker(), this.button('Start', () => { this.close(); go(); }, 'hot'), this.button('Back', () => this.close(), 'quiet')); }
  tell(title, note) { this.sheet(el('h2', { textContent: title }), el('div', { className: 'opt', textContent: note }), this.button('Nice', () => this.close(), 'hot')); }
  // Pick any part you've already reached.
  chapters(list) {
    const k = [el('h2', { textContent: 'Chapters' })]; for (const c of list) { const b = this.button('', () => { this.close(); c.go(); }, c.locked ? 'quiet chap' : 'chap'); b.append(el('span', { textContent: c.locked ? '???' : c.name }), el('i', { textContent: c.locked ? '' : c.note || '' })); b.disabled = !!c.locked; k.push(b); }
    k.push(this.button('Back', () => this.close(), 'quiet')); this.sheet(...k);
  }
  ask(title, note, yes, fn) { this.sheet(el('h2', { textContent: title }), el('div', { className: 'opt', textContent: note }), this.button(yes, () => { this.close(); fn(); }, 'hot'), this.button('No, go back', () => this.close(), 'quiet')); }
  close(leaving) { if (!this.open) return; this.root.classList.remove('on'); music.endPreview(); this.tunes = null; ears.unhush(); if (!leaving) this.app.settled(); }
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
    const tools = el('div', { className: 'tools' }, tool('Win this', () => { const s = g.stay; if (g.play && !s.gripping && g.entry.live && g.scroller.mode !== 'free') return g.won(g.entry); if (s.gripping) { if (s.def) { s.startBeg(); s.free = 8; } else { s.phase = s.plan.length - 1; s.phaseT = 999; s.fight.held = true; } } }),
      tool('Find every secret clue', () => { g.feed.keys.forEach(b => { g.feed.found[b.id] = true; save.find(b.id); }); }),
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
  fillJumps() { const g = this.game, L = g.level; if (!L) return; this.jumps.textContent = ''; const add = (t, cls, fn) => this.jumps.append(el('button', { className: cls, textContent: t, onclick: fn })); L.acts.forEach((a, i) => add(a.kicker, '', () => this.act(i))); for (const id in L.encounters) add(id, 's', () => this.jump(id)); add('the last post', 's', () => this.act(L.acts.length)); this.jumpsFor = L; }
  syncAll() { this.rows.forEach(f => f()); }
  // Whatever's next: this encounter / this act.
  leap(fn) { const g = this.game, F = g.feed, i = g.scroller.index; if (g.scroller.mode === 'free') return; g.breathe(); g.unplay(); g.haul = null; F.redecideAfter(i); while (F.entries.length - 1 > i) { F.entries.pop(); F.count--; } F.at.wait = []; F.at.run = F.at.steer = null; F.at.junk = 0; fn(F); g.stay.clear(); g.scroller.mode = 'idle'; g.scroller.locked = false; F.ensure(i + 1); g.scroller.go(i + 1); }
  jump(id) { this.leap(F => { const st = F.state[id]; st.result = null; st.turn++; const a = F.actOf(id); F.at.act = a === undefined ? F.at.act : a; const e = { u: JSON.parse(JSON.stringify(F.at)), mode: F.mode }; F.entries.push(Object.assign(F.meet(id), e)); F.count++; }); }
  act(a) { this.leap(F => { F.at.act = a; F.at.slot = -1; F.at.loop = 0; delete F.orders[a]; }); }
  refresh() {
    const g = this.game, s = g.stay, F = g.feed; if (g.ended) return; const n = F.entries[g.scroller.index + 1];
    this.live.textContent = `${g.entry.id} (${s.state}${g.play ? ', ' + (g.play.enc.twist || g.play.enc.type) : ''})  tension ${s.tension.toFixed(2)}  pull ${s.gripping ? s.fight.pull.toFixed(2) : '0'}  slid ${s.gripping ? s.fight.y.toFixed(2) : '0'}\nnext: ${n ? n.id : 'undecided'}   act ${F.act}, leaning ${F.lean()}, big clues ${Object.keys(F.found).length}/8, waiting ${F.at.wait.map(w => w.id).join(' ') || 'none'}, run ${F.run}\n${F.mode}, ${F.strikes} strikes left${g.entry.v === undefined ? '' : `, version ${g.entry.v}`}`; this.live.style.whiteSpace = 'pre-line';
    this.tags.textContent = ''; for (const [t, v] of Object.entries(g.feed.algo.scores).sort((a, b) => b[1] - a[1])) { const bar = el('i', { className: v < 0 ? 'neg' : '' }); bar.style.left = v < 0 ? `${40 + v * 10}%` : '40%'; bar.style.width = Math.abs(v) * 10 + '%'; this.tags.append(el('div', { className: 'tag' }, el('span', { textContent: t }), el('u', {}, bar), el('em', { textContent: v.toFixed(1) }))); }
  }
}
