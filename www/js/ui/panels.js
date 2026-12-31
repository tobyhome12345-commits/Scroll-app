// Settings (three dots) and the hidden debug panel (tap "more." 5 times).
import { Snoop } from './lurk.js';
import { cfg, spec, setValue, resetValues, tweaks } from '../config.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { save } from '../save.js';
import { ModeSlider, ROOM } from './slider.js';
import { StylePicker } from './tunes.js';
import { Ears, MusicSwitch, BuzzSwitch, CalmSwitch, TidySwitch, Peephole, CardToy } from './toybox.js';
import { Shelf, CutLetters } from './shelf.js';
import { el } from './toy.js';
import { unfold, turn, putAway, rattle, backing, hang, swing, unhook, flip } from './motion.js';
import { card, ripped, pin, sheetPts, tape, pencil, stitches } from '../art/paper.js';
import { poly, mix } from '../art/ink.js';
import { mo } from '../art/cast.js';
import { CARDS, ORDER } from '../art/endcards.js';
import { music } from '../music/index.js';
import { ears } from '../ears.js';

// The sheet everything's stuck to: neat card on a scrap of something brighter.
// (Tidy menus: one clean card, and nothing else.)
const sheetArt = (kind, neat) => (P, w, h) => {
  const col = { set: 'teal', ask: 'red', chap: 'gold', tell: 'gold' }[kind] || 'teal'; if (neat && !['cards', 'chap', 'tell'].includes(kind)) { card(P, sheetPts(0, 0, w, h, { seed: 9 }), 'cream', { t: 6, lift: 8, ink: 3.6, core: P.C.t(col, -0.1) }); return; }
  // The cupboard: doors off, dark inside.
  if (kind === 'chap') { card(P, sheetPts(0, 0, w, h, { seed: 9 }), P.C.t('wood', 0.02), { t: 7, lift: 10, ink: 3.8 }); P.stroke([14, 24, w * 0.3, 22, w * 0.5, 25], 1.8, P.C.t('wood', -0.22)); P.stroke([w * 0.6, 40, w - 16, 38], 1.8, P.C.t('wood', -0.22)); P.stroke([18, h - 20, w * 0.4, h - 18], 1.8, P.C.t('wood', -0.22)); for (const [x, y] of [[13, 13], [w - 13, 13], [13, h - 13], [w - 13, h - 13]]) { P.oval(x, y, 4, 4, P.C.t('stone', -0.05), { ink: 1.8 }); P.stroke([x - 2.4, y - 1, x + 2.4, y + 1], 1.4); } return; }
  // The sign off a shop door, on two chains. (You've gone out. The feed's minding the shop.)
  if (kind.includes('hang')) {
    const C = P.C, r = 17, bite = (x, y, a) => Array.from({ length: 5 }, (_, i) => { const A = a + i / 4 * Math.PI / 2; return [x + Math.cos(A) * r, y + Math.sin(A) * r, i % 4 === 0]; }).reverse(), d = [...bite(0, 0, 0), ...bite(w, 0, Math.PI / 2), ...bite(w, h, Math.PI), ...bite(0, h, Math.PI * 1.5)]; card(P, d, 'red', { t: 8, lift: 13, ink: 4 });
    P.stroke([26, 9, w * 0.5, 7, w - 26, 9], 3, C.t('red', 0.42), { flat: true }); P.stroke([9, 30, 8, h * 0.5, 9, h - 30], 2, C.t('red', 0.25), { flat: true }); for (const [x, y, l] of [[w * 0.62, 26, 26], [w * 0.2, 53, 34], [w - 22, 47, 11]]) P.stroke([x, y, x + l, y + 1.4], 1.8, C.t('red', -0.2), { flat: true });
    const p = sheetPts(11, 60, w - 22, h - 75, { seed: 6 }); P.flat(p.map(([x, y, c]) => [x + 1, y - 3, c]), C.t('red', -0.35)); P.shape(p, 'cream', { ink: 3.2 }); for (const [x, y] of [[23, h - 27], [w - 23, h - 27]]) { P.oval(x, y, 3.6, 3.6, C.t('gold', -0.1), { ink: 1.8 }); P.stroke([x - 2, y - 1, x + 2, y + 1.2], 1.3); }
    for (const x of [35, w - 35]) { P.oval(x, 13, 7.5, 7, C.t('gold', -0.05), { ink: 2.6 }); P.oval(x, 13.5, 3.8, 3.6, 'ink', { ink: 0 }); } return;
  }
  // A page ripped out of a sketchbook, pinned over a red one.
  if (kind === 'ask') { P.at(w / 2, h / 2, 1, -0.022, () => ripped(P, -w / 2 - 2, -h / 2 + 2, w + 4, h - 2, 'red', { torn: 'rl', amp: 3, seed: 8, lift: 12, rim: 4 })); ripped(P, 1, 0, w - 2, h, 'cream', { torn: 'rl', amp: 2.6, step: 12, seed: 3, lift: 5, rim: 3 }); pin(P, 20, 15, 'teal', 1.25); pin(P, w - 20, 15, 'gold', 1.25); return; }
  // A letter, by air mail. Guess who's on the stamp.
  if (kind === 'tell') { card(P, sheetPts(0, 0, w, h, { seed: 9 }), 'cream', { t: 5, lift: 10, ink: 3.6 }); const n = Math.round(w / 21); for (const y of [7, h - 15]) for (let i = 0; i < n; i++) P.flat([[6 + i * (w - 12) / n, y + 8, true], [12 + i * (w - 12) / n, y, true], [19 + i * (w - 12) / n, y, true], [13 + i * (w - 12) / n, y + 8, true]], i % 2 ? 'teal' : 'red'); P.at(w - 50, 60, 1, 0.07, () => { const d = [[-27, -31, true], [27, -31, true], [27, 31, true], [-27, 31, true]]; card(P, d, 'white', { t: 2, lift: 3, ink: 2.4 }); P.clip(poly(-22, -26, 22, -26, 22, 26, -22, 26), () => { P.flat(poly(-22, -26, 22, -26, 22, 26, -22, 26), 'teal'); mo(P, 0, 32, 0.24, { t: 1, look: [-7, 4], eyes: 1, noArms: true, still: true }); }); P.pen(P.line(poly(-22, -26, 22, -26, 22, 26, -22, 26), true), 2); }); const g = P.g; g.save(); g.globalAlpha *= 0.4; for (const r of [15, 21]) P.pen(P.line(Array.from({ length: 12 }, (_, i) => [w - 84 + Math.cos(i / 12 * 6.283) * r, 78 + Math.sin(i / 12 * 6.283) * r]), true), 1.8); g.restore(); return; }
  // The album: a dark page, with corners to hold the big one.
  if (kind === 'cards') { const C = P.C; if (neat) { card(P, sheetPts(0, 0, w, h, { seed: 9 }), C.t('navy', -0.35), { t: 7, lift: 10, ink: 3.6, core: 'red' }); return; }
    // The cover, then all the other pages, then this one: black sugar paper, held in by two brass rings.
    card(P, sheetPts(-7, -7, w + 14, h + 14, { seed: 5 }), C.t('red', -0.06), { t: 6, lift: 12, ink: 4 }); P.stroke([[2, -2, true], [w - 2, -3, true]], 2, C.t('red', 0.3), { flat: true }); for (const [i, c] of [[2, C.t('navy', 0.12)], [1, C.t('navy', -0.12)]]) P.shape(sheetPts(2 + i, 2 + i * 2, w - 3 + i * 1.5, h - 5 + i, { seed: 6 + i }), c, { ink: 2.6 });
    const p = sheetPts(1, 1, w - 4, h - 7, { seed: 9 }), black = mix(C.navy, '#17111c', 0.62); P.shape(p, black, { ink: 3.4 }); P.clip(p, () => { for (let i = 0; i < 150; i++) P.dot((i * 71.3) % w, (i * 127.7) % h, 0.7 + (i % 3) * 0.3, i % 2 ? C.t('navy', 0.16) : C.t('navy', -0.1)); P.flat(poly(0, 0, 21, 0, 21, h, 0, h), '#17111c', 0.3); });
    for (const y of [h * 0.17, h * 0.83]) { P.oval(18, y, 5.5, 5.5, '#17111c', { ink: 2 }); P.stroke([-13, y - 3, -6, y - 12, 8, y - 11, 18, y - 1], 7.4); P.stroke([-13, y - 3, -6, y - 12, 8, y - 11, 18, y - 1], 3.8, 'gold', { flat: true }); } return; }
  P.at(w / 2, h / 2, 1, 0.018, () => card(P, sheetPts(-w / 2 + 2, -h / 2 + 4, w - 4, h - 2, { seed: 4 }), P.C.t(col, -0.04), { t: 5, lift: 12, ink: 3.4 }));
  card(P, sheetPts(0, 0, w, h, { seed: 9 }), 'cream', { t: 5, lift: 5, ink: 3.6 }); pencil(P, [14, 62, w * 0.55, 60, w - 14, 62], 1.4, 0.3); pencil(P, [w - 22, 14, w - 23, h * 0.5, w - 22, h - 14], 1.2, 0.2); tape(P, 26, 6, 66, -0.42, { h: 20 }); tape(P, w - 28, 8, 62, 0.5, { h: 20, color: P.C.t('red', 0.35) });
};
// With tidy menus on, Settings is a folder with three dividers, one toy to a page.
const SIGNS = ['Paused', 'Back soon', 'Chip break', 'Shhh…', 'Still here'];
const TABS = [['Sound', 'gold'], ['Switches', 'pink'], ['Difficulty', 'teal']];
const tabArt = (i, on) => (P, w, h) => card(P, [[3, h + 8, true], [6, 10], [15, 2], [w - 14, 1], [w - 5, 10], [w - 2, h + 8, true]], on ? 'cream' : TABS[i][1], { t: 3, lift: 4, ink: 3.4 });

export class Settings {
  // app: {game, title(), startOver(), playing}
  constructor(root, app) { this.root = root; this.app = app; const s = save.settings(); haptics.on = s.buzz; music.style = s.style; music.vol = s.tuneVol; music.on = s.music; music.mode = s.mode; sound.set(s.fxVol); this.calm(s.calm); this.tidy(s.tidy); root.addEventListener('click', e => { if (e.target === root || e.target.classList.contains('hinge')) this.close(); }); addEventListener('resize', () => { if (this.open) this.fit(); }); }
  get open() { return this.root.classList.contains('on') && !this.root.classList.contains('bye'); }
  // Everything that moves for fun stops here.
  calm(on) { document.body.classList.toggle('calm', on); this.app.game.setCalm(on); for (const t of this.toys || []) { t.calm = on; t.drawn = false; } if (this.tunes) this.tunes.calm(on); }
  // Fewer things on every page, and nothing lying about. The stylesheet and the drawings both look at this.
  tidy(on) { const B = document.body.classList; if (B.contains('tidy') === !!on) return; B.toggle('tidy', !!on); if (this.app.title) this.app.title.again(); }
  get neat() { return document.body.classList.contains('tidy'); }
  sheet(kind, ...kids) {
    clearTimeout(this.going); this.root.textContent = ''; this.root.className = 'native on ' + kind; const foot = kids.pop(), s = el('div', { className: 'sheet0' }, el('div', { className: 'in' }, ...kids), foot), h = el('div', { className: 'hinge' }, s); this.root.append(h); const plan = this.plan; this.plan = null; if (!this.fit() && plan) return plan(); backing(s, sheetArt(kind, this.neat || kind.includes('tabbed'))); this.app.game.breathe(); this.hinge = h; if (this.quietly) return kind === 'cards' || turn(s.querySelector('.in')); if (kind.includes('hang')) { h.prepend(el('i', { className: 'chain' }), el('i', { className: 'chain r' })); hang(h); return sound.sign(); } unfold(h); sound.unfold();
  }
  // Nothing's ever stuck behind the buttons: the page measures itself, then folds up tighter, one step at a time, until it's all showing.
  fit() {
    const s = this.root.querySelector('.sheet0'), I = s && s.querySelector('.in'); if (!I) return true; const ride = (this.toys || []).find(t => t.trim), C = s.classList, over = () => I.scrollHeight - I.clientHeight, sky = () => { if (!ride || over() <= 0) return; ride.trim(ROOM); if (over() <= 0) for (let n = 0; n <= ROOM; n += 4) { ride.trim(n); if (over() <= 0) break; } };
    C.remove('snug1', 'snug2', 'snug3', 'snug4'); this.root.classList.remove('tight'); if (ride) { ride.low = false; ride.trim(0); ride.settle(); } for (let i = 1; i < 5 && over() > 0; i++) { C.add('snug' + i); if (i > 1) this.root.classList.add('tight'); if (ride) ride.low = true; if (ride) { ride.trim(0); ride.settle(); } sky(); } return over() <= 1;
  }
  toy(t) { t.calm = save.settings().calm; (this.toys = this.toys || []).push(t); t.start(); return t; }
  button(t, fn, cls = '') { return el('button', { textContent: t, className: cls, onclick: () => { sound.tap(); haptics.tick(0.4); fn(); } }); }
  foot(...b) { return el('div', { className: 'foot0' }, ...b); }
  keep(fn) { const v = save.settings(); fn(v); save.setSettings(v); }
  show() {
    this.toys = []; const s = save.settings(), A = this.app, back = this.button(A.playing ? 'Back to it' : 'Done', () => this.close());
    if (this.neat) return this.folder(s, back, A.playing);
    // (It's always there when you've stopped playing. On the title screen it's only there sometimes.)
    const top = el('div', { className: 'top0' }, A.playing ? this.sign() : el('h2', { textContent: 'Settings' })); if (A.playing || (this.seen = (this.seen || 0) + 1) % 3 === 0) top.append(this.toy(new Peephole()).box);
    // (Really can't fit? Then it's a folder with tabs, like it is with tidy menus on.)
    this.plan = () => { for (const t of [...this.toys, ...this.tunes.b]) t.seen = true; /* (so the ones nobody saw stop moving) */ this.toys = []; this.folder(save.settings(), back, A.playing); }; this.sheet(A.playing ? 'set hang' : 'set', top, this.ears().box, this.switches(s), this.picker(), this.slider(), ...(A.playing ? [el('p', { className: 'aside', textContent: 'A new difficulty starts with the next post.' })] : []),
      A.playing ? this.foot(back, this.button('Title', () => { this.close(true); A.leave(); }, 'quiet')) : this.foot(back));
  }
  // Somebody always turns the sign round.
  sign() { let n = 0; const h = el('h2', { textContent: SIGNS[0], onclick: () => { n = (n + 1) % SIGNS.length; sound.sign(0.5); haptics.tick(0.5); swing(this.hinge); flip(h, () => { h.textContent = SIGNS[n]; h.classList.toggle('long', SIGNS[n].length > 7); }); } }); return h; }
  folder(s, back, playing, tab = this.tab || 0, still) {
    this.tab = tab; const page = [() => [this.ears().box, this.picker()], () => [this.switches(s)], () => [this.slider(), ...(playing ? [el('p', { className: 'aside', textContent: 'A new difficulty starts with the next post.' })] : [])]][tab](); if (tab) this.earsT = this.tunes = null;
    this.sheet('set tabbed', el('div', { className: 'page0' }, ...page), playing ? this.foot(back, this.button('Title', () => { this.close(true); this.app.leave(); }, 'quiet')) : this.foot(back));
    const row = el('div', { className: 'tabs0' }); row.setAttribute('role', 'tablist'); TABS.forEach(([name], i) => { const b = el('button', { className: 'tab0' + (i === tab ? ' on' : ''), textContent: name, onclick: () => { if (i === this.tab) return; sound.page(i); haptics.tick(0.35); this.quietly = true; this.toys = []; this.folder(save.settings(), back, playing, i); this.quietly = false; } }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === tab); row.append(b); requestAnimationFrame(() => backing(b, tabArt(i, i === tab))); });
    this.hinge.firstElementChild.prepend(row);
  }
  slider() { const t = this.toy(new ModeSlider(this.app.mode, m => { this.app.setMode(m); music.mode = this.app.playing ? music.mode : m; if (this.tunes) this.tunes.again(); }, { calm: save.settings().calm })); return t.el; }
  picker() { return (this.tunes = new StylePicker(() => this.app.mode, save.settings().calm)).el; }
  ears() {
    const get = () => { const s = save.settings(); return { music: s.tuneVol, fx: s.fxVol, on: s.music }; };
    return this.earsT = this.toy(new Ears(get, (which, x, done) => {
      if (which === 'music') { ears.want(); music.vol = x; music.level(0.03); if (!x !== !music.deck) music.sync(); if (this.tunes) this.tunes.show(this.tunes.b.some(b => b.live)); } else sound.set(x);
      if (done) { this.keep(v => { v[which === 'music' ? 'tuneVol' : 'fxVol'] = x; }); if (which === 'fx') sound.like(true); }
    }));
  }
  switches(s) {
    const A = this.app, row = el('div', { className: 'three' }), add = (T, name, on, set) => row.append(el('div', { className: 'one0' }, this.toy(new T(name, on, set)).box, el('span', { textContent: name.replace(' ', '\n') })));
    add(MusicSwitch, 'Music', s.music, on => { this.keep(v => { v.music = on; }); music.on = on; if (on) ears.want(); music.sync(); if (this.tunes) this.tunes.show(); if (this.earsT) this.earsT.refresh(); });
    add(BuzzSwitch, 'Buzz', s.buzz, on => { this.keep(v => { v.buzz = on; }); haptics.on = on; if (!on) return haptics.stop(); haptics.send([60, 40, 60, 40, 90], [.8, 0, .7, 0, .9]); sound.bee(); rattle(this.hinge, 6, 9); });
    add(CalmSwitch, 'Less flashing', s.calm, on => { this.keep(v => { v.calm = on; }); if (on) sound.hushed(); this.calm(on); });
    add(TidySwitch, 'Tidy menus', s.tidy, on => { this.keep(v => { v.tidy = on; }); sound.shuffle(on); this.tab = 1; clearTimeout(this.sorting); this.sorting = setTimeout(() => { if (!this.open) return; this.tidy(on); this.show(); }, 420); }); return row;
  }
  // Just the slider, and a way in. Shown before the tutorial and before a level.
  choose(title, go) { this.toys = []; const s = this.slider(), S = this.toys[this.toys.length - 1]; this.sheet('ask', this.toy(new CutLetters(title, () => S.at0, this.neat)).box, s, this.picker(), this.foot(this.button('Back', () => this.close(), 'quiet'), this.button('Start', () => { this.close(); go(); }, 'hot'))); }
  tell(title, note) { this.sheet('tell', el('h2', { textContent: title }), el('div', { className: 'opt', textContent: note }), this.foot(this.button('Nice', () => this.close(), 'hot'))); }
  // The ending cards, out of their album. c: which one's on top.
  gallery(got, c) {
    this.toys = []; const has = !!got[c], I = CARDS[c], big = this.toy(Object.assign(new CardToy(c, has), { neat: this.neat })), n = ORDER.filter(k => got[k]).length, row = el('div', { className: 'album', ariaLabel: n + ' of 4 found' }, ...ORDER.map((k, i) => { const t = this.toy(new CardToy(k, !!got[k], true)); t.box.onclick = () => { if (k === c) return; sound.page(i); haptics.tick(0.35); this.quietly = true; this.gallery(got, k); this.quietly = false; }; t.box.setAttribute('aria-label', got[k] ? CARDS[k].name : 'Not found yet'); if (k === c) t.box.classList.add('on'); return t.box; }));
    this.sheet('cards', big.box, el('h2', { textContent: has ? I.name : 'Not yet' }), el('p', { textContent: has ? I.by : 'There’s another way out.' }), row, this.foot(this.button('Back', () => this.close())));
    row.append(el('b', { textContent: n + ' of 4 ways out' }));
  }
  // Pick any part you've already reached.
  chapters(list) {
    this.toys = []; const k = list.map((c, i) => this.toy(new Shelf(i, c, () => { sound.tap(); this.close(); c.go(); }, this.neat)).box);
    this.sheet('chap', el('h2', { textContent: 'Chapters' }), ...k, this.foot(this.button('Back', () => this.close(), 'quiet'))); if (!this.neat) this.hinge.prepend(this.toy(new Snoop(list.filter(c => !c.locked).length - 1)).box);
  }
  ask(title, note, yes, fn) { this.sheet('tell', el('h2', { textContent: title }), el('div', { className: 'opt', textContent: note }), this.foot(this.button('No, go back', () => this.close(), 'quiet'), this.button(yes, () => { this.close(); fn(); }, 'hot'))); }
  close(leaving) {
    if (!this.open) return; const R = this.root; clearTimeout(this.sorting); this.tidy(save.settings().tidy); this.tab = 0; const sign = R.classList.contains('hang'); R.classList.add('bye'); (sign ? unhook : putAway)(this.hinge); this.going = setTimeout(() => { R.className = 'native'; R.textContent = ''; }, 190); sound.page(0); music.endPreview(); this.tunes = null; this.toys = []; ears.unhush(); if (!leaving) this.app.settled();
  }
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
