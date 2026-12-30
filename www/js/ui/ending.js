// Everything after the last swipe: the three endings (and the Death Wish one),
// what became of everybody, and the page of clues you found or missed.
import { Scene, snapshot } from './scene.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { MODES, rank } from '../config.js';
import { words } from './card.js';

const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

const buttons = (R, list, go) => { const row = el('div', { className: 'btnrow' }); if (list.foot) row.classList.add('foot0'); for (const [t, k, cls] of list) row.append(el('button', { textContent: t, className: cls || '', onclick: () => { sound.tap(); haptics.tick(0.4); go(k); } })); R.append(row); };

// Which mode you did it on.
const badge = (mode, extra = '') => el('div', { className: 'badge ' + mode, textContent: MODES[rank(mode)].name + extra });

// Who got out? A picture of each, so there's no doubt about it.
const WHO = [['you', 'YOU'], ['shadow', 'THE SHADOW'], ['juno', 'JUNO']];
const faces = who => { const row = el('div', { className: 'who' }); for (const [k, name] of WHO) { const c = snapshot({ scene: 'portrait', who: k, out: who[k] }, 112, 249), ph = el('div', { className: 'ph' }, c); row.append(el('div', { className: 'one' + (who[k] ? ' out' : '') }, ph, el('b', { textContent: name }), el('i', { textContent: who[k] ? k === 'shadow' ? 'ME AGAIN!' : 'OUT!' : 'STILL IN THERE' }))); } return row; };

// A picture: just its name, or everything about it. (v = how far along it is.)
const art = p => { const { v, ...a } = typeof p === 'string' ? { scene: p } : p; return a; };

// One of the endings: a picture, a few lines, tap to go on, then who got out.
export class Ending {
  constructor(def, done, mode, born, gap = 2) {
    const R = this.root = $('#cut'); R.innerHTML = ''; R.className = 'native on'; this.def = def; this.done = done; this.t = 0; this.n = -1; this.pics = def.pics || []; this.pic = this.pics[0] || def.scene; this.scene = new Scene(R, art(this.pic)); this.scene.v = { k: 0 }; this.s0 = 0; this.h = el('h1', { textContent: def.title }); this.p = el('p'); R.append(this.h, this.p); this.mode = mode; this.at = 1.6;
    this.lines = def.lines.map(l => words(l, born, 7).replace('{gap}', ['none', 'ONE', 'two', 'three', 'ALL'][gap]));   // (how many clues you missed)
    this.steps = this.lines.length + (def.who ? 1 : 0); R.onclick = () => { if (this.n < 0 || this.t > this.at - 1.2) this.next(); };
  }
  next() {
    this.n++; const L = this.lines, last = this.n >= this.steps - 1; if (this.n >= this.steps) { if (!this.gone) { this.gone = true; sound.tap(); this.done(); } return; } sound.page(this.n); haptics.tick(0.3); this.p.classList.remove('on'); this.at = this.t + 2.2; if (this.n === (this.def.big || 1)) this.h.classList.add('on');
    const next = this.n < L.length ? this.pics[this.n] || this.pic : this.def.scene; if (this.n && JSON.stringify(next) !== JSON.stringify(this.pic)) { this.pic = next; const old = this.scene; this.scene = new Scene(this.root, art(next)); this.scene.v = Object.assign({ k: 0 }, next.v); this.s0 = this.t; this.root.prepend(this.scene.el); this.scene.el.classList.add('in'); setTimeout(() => old.end(), 700); this.root.prepend(old.el); }
    if (this.n >= L.length) { this.who = faces(this.def.who); this.root.append(this.who); this.root.classList.add('after'); setTimeout(() => this.who && this.who.classList.add('on'), 60); this.p.textContent = this.sum(); } const s = this.n < L.length ? L[this.n] : this.sum();
    setTimeout(() => { this.p.textContent = s; this.p.append(el('i', { textContent: last ? 'the end' : this.n ? 'tap' : 'you can touch it now. tap' })); if (last && this.who && this.mode) this.p.append(badge(this.mode)); this.p.classList.add('on'); }, this.n ? 260 : 0);
  }
  sum() { const w = this.def.who, n = w.you + w.shadow + w.juno; return n > 2 ? 'Everybody got out.' : w.juno ? 'The shadow’s still in there. There’s a way to save everybody…' : 'Juno is still in there. There’s a way to save everybody…'; }
  frame(dt) { this.t += dt; const u = this.t - this.s0; Object.assign(this.scene.v, this.pic.v, { k: this.pic.v ? u : Math.min(1, u / 9) }, this.pic.v && this.pic.v.done ? { doneT: u } : null); this.scene.v.grip = null; this.scene.frame(dt); if (this.n < 0 && this.t > this.at) this.next(); }
  end() { this.scene.end(); this.who = null; this.root.className = 'native'; this.root.innerHTML = ''; }
}

// The big clues. The ones that got away stay blank, with a hint.
export function showRecap(F, posts, progress, kind, { mode = 'easy', death } = {}, go) {
  hideEnd(); const L0 = F.level, found = progress.found, best = progress.best || {}, E = $('#end'), keys = F.keys, miss = keys.filter(b => !found[b.id]), p = el('p');
  E.classList.toggle('tight', miss.length > 1);
  E.append(badge(mode, death ? ', BEATEN' : '')); E.append(el('h2', { textContent: miss.length ? `${keys.length - miss.length} of ${keys.length} secret clues` : 'You saved everybody!' }));
  if (miss.length) p.append('That was one ending. Find ', el('b', { textContent: 'every secret clue' }), ' and you can save everybody.'); else p.textContent = 'You found every secret clue, and everybody’s outside. Go and join them.'; E.append(p);
  if (miss.length) { const ul = el('ul', { className: 'clues' }); const few = miss.length > 4 ? 3 : miss.length; for (const b of miss.slice(0, few)) ul.append(el('li', {}, b.clue)); if (few < miss.length) ul.append(el('li', { className: 'more' }, `…and ${miss.length - few} more`)); E.append(ul); }
  for (const t in L0.threads) { E.append(el('h3', { textContent: L0.threads[t].name })); const row = el('div', { className: 'snaps' }); for (const b of keys.filter(b => b.thread === t)) { const ph = el('div', { className: 'ph' }), s = el('div', { className: 'snap' + (found[b.id] ? '' : ' miss') }, ph); if (found[b.id]) { ph.append(snapshot(Object.assign({ style: b.style }, posts[b.post].art), 88, 195, { r: 1, word: b.word && words(b.word, F.born) })); s.append(el('b', { textContent: b.name })); if (MODES[best[b.id]] && MODES[best[b.id]].id !== mode) s.append(el('i', { className: 'on ' + MODES[best[b.id]].id, textContent: MODES[best[b.id]].name })); } row.append(s); } E.append(row); }
  if (!miss.length) { const ph = el('div', { className: 'ph' }, snapshot({ scene: L0.endings.true.scene }, 330, 733, { k: 1 })); E.append(el('div', { className: 'postcard' }, ph, el('p', { textContent: '(one picture. nobody posted it.)' })));
    // Some of the notes only turn up in a different game.
    const all = Object.keys(L0.encounters).filter(k => L0.encounters[k].fact && !L0.bridges.includes(k)), got = all.filter(k => (progress.notes || []).includes(k)).length; E.append(el('p', { className: 'rest' }, got < all.length ? 'My notebook has ' : '', el('b', { textContent: `${got} of ${all.length} notes` }), got < all.length ? ' in it. The rest only turn up if you play again!' : '. That’s every single one. There’s nothing left to scroll for.')); }
  const L = []; if (miss.length) L.push([miss.length > 1 ? `Go back for those ${miss.length}` : 'Go back for that one', 'missed', 'hot']); L.push(['Title screen', 'title', 'quiet']); L.foot = miss.length > 0; buttons(E, L, go); E.scrollTop = 0; E.classList.add('on');
}
export const hideEnd = () => { const E = $('#end'); E.className = 'native'; E.innerHTML = ''; E.scrollTop = 0; };
