// Everything after the last swipe: the three endings (and the Death Wish one),
// what became of everybody, and the page of clues you found or missed.
import { Scene, snapshot } from './scene.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { MODES, rank } from '../config.js';
import { words } from './card.js';
import { snap } from './scribbles.js';
import { House, Moon } from './house.js';
import { backing, calm, drop, popUp, slap } from './motion.js';
import { Marquee } from './marquee.js';
import { Turns } from './turns.js';
import { ripped } from '../art/paper.js';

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

// How each one turns its pages.
const HOW = { shadow: ['rip', 'jaws', 'page'], juno: ['deal', 'page', 'deal'], true: ['rip', 'deal', 'page', 'fold'], death: ['page'] };

// One of the endings: a picture, a few lines, tap to go on, then who got out.
export class Ending {
  constructor(def, done, mode, born, gap = 2) {
    const R = this.root = $('#cut'); R.innerHTML = ''; this.kind = { 'end-a': 'shadow', 'end-b': 'juno', 'end-true': 'true', 'end-death': 'death' }[def.scene]; R.className = 'native on ' + this.kind; this.def = def; this.done = done; this.t = 0; this.n = -1; this.pics = def.pics || []; this.pic = this.pics[0] || def.scene; this.scene = new Scene(R, art(this.pic)); this.scene.v = { k: 0 }; this.s0 = 0; this.k = 0;
    this.neat = document.body.classList.contains('tidy'); this.veil = el('div', { className: 'over' }); this.turns = new Turns(this.veil); this.h = el('h1', { ariaLabel: def.title }); if (this.neat) this.h.textContent = def.title; else { this.name = new Marquee(this.kind, def.title); this.name.calm = calm(); this.h.append(this.name.box); } this.p = el('p'); R.append(this.veil, this.h, this.p); this.mode = mode; this.at = 1.6;
    this.lines = def.lines.map(l => words(l, born, 7).replace('{gap}', ['none', 'ONE', 'two', 'three', 'ALL'][gap]));   // (how many clues you missed)
    this.steps = this.lines.length + (def.who ? 1 : 0); R.onclick = () => { if (this.n < 0 || this.t > this.at - 1.2) this.next(); };
    // The picture notices your finger.
    const where = e => { const b = R.getBoundingClientRect(), f = this.scene.stage.f, z = this.scene.stage.w / b.width; return [((e.clientX - b.left) * z - f.dx) / f.k, ((e.clientY - b.top) * z - f.dy) / f.k]; };
    R.onpointerdown = e => { this.hand = where(e); this.tapped = this.t; this.tapX = this.hand[0]; }; R.onpointermove = e => { if (this.hand) this.hand = where(e); }; R.onpointerup = R.onpointercancel = R.onpointerleave = () => { this.hand = null; };
  }
  // The next picture, slipped in while there's paper over the old one.
  show(next) {
    this.pic = next; const go = () => { if (this.pic !== next) return; const old = this.scene; this.scene = new Scene(this.root, art(next)); this.scene.v = Object.assign({ k: 0 }, next.v); this.s0 = this.t - (this.seen && this.seen.has(next.scene || next) ? 9 : 0); this.k = 0; (this.seen = this.seen || new Set()).add(next.scene || next); this.root.prepend(this.scene.el); old.end(); if (this.who0) this.after(); }; const L = HOW[this.kind]; this.turns.go(L[(this.turned = (this.turned === undefined ? -1 : this.turned) + 1) % L.length], go, true);
  }
  // Three pictures: who's out, and who isn't.
  after() { this.root.append(this.who0); this.root.classList.add('after'); this.who = this.who0; this.who0 = null; this.who.classList.add('on'); [...this.who.children].forEach((c, i) => { slap(c.firstElementChild, i % 2 ? 7 : -7, 120 + i * 170); popUp(c.lastElementChild, 260, 380 + i * 170); }); }
  next() {
    this.n++; const L = this.lines, last = this.n >= this.steps - 1; if (this.n >= this.steps) { if (!this.gone) { this.gone = true; sound.tap(); this.done(); } return; } sound.page(this.n); haptics.tick(0.3); this.p.classList.remove('on'); this.at = this.t + 2.2; if (this.n === (this.def.big || 1)) { this.h.classList.add('on'); if (this.name) this.name.up(); }
    const next = this.n < L.length ? this.pics[this.n] || this.pic : this.def.scene, same = !this.n || JSON.stringify(next) === JSON.stringify(this.pic); if (this.n >= L.length) { this.who0 = faces(this.def.who); this.p.textContent = this.sum(); if (same) this.after(); } if (!same) this.show(next); const s = this.n < L.length ? L[this.n] : this.sum();
    setTimeout(() => { this.p.textContent = s; this.p.append(el('i', { textContent: last ? 'the end' : this.n ? 'tap' : 'you can touch it now. tap' })); if (last && this.who && this.mode) this.p.append(badge(this.mode)); this.p.classList.add('on'); if (this.n % 2) drop(this.p, 3, 0, 220); else popUp(this.p, 260); }, this.n ? 260 : 0);
  }
  sum() { const w = this.def.who, n = w.you + w.shadow + w.juno; return n > 2 ? 'Everybody got out.' : w.juno ? 'The shadow’s still in there. There’s a way to save everybody…' : 'Juno is still in there. There’s a way to save everybody…'; }
  // A story with only one picture waits for you to read each bit.
  frame(dt) {
    this.t += dt; const u = this.t - this.s0, one = !this.def.pics, cap = one ? (Math.max(0, this.n) + 1) / this.lines.length : 1; this.k = Math.min(Math.max(this.k, cap - 0.3), cap, this.k + dt / 9 * (one ? 1.6 : 1)); if (!one) this.k = Math.min(1, u / 9); const v = this.scene.v; Object.assign(v, this.pic.v, { k: this.pic.v ? u : this.k, still: calm() }, this.pic.v && this.pic.v.done ? { doneT: u } : null);
    v.grip = null; v.at = this.hand || null; v.tap = this.tapped === undefined ? undefined : this.t - this.tapped; v.tapX = this.tapX; this.scene.frame(dt); if (this.n < 0 && this.t > this.at) this.next();
  }
  end() { this.scene.end(); this.who = this.who0 = null; const R = this.root; R.onpointerdown = R.onpointermove = R.onpointerup = R.onpointercancel = R.onpointerleave = null; R.className = 'native'; R.innerHTML = ''; }
}

// The big clues. The ones that got away stay blank, with a hint.
const keeps = [];
export function showRecap(F, posts, progress, kind, { mode = 'easy', death } = {}, go) {
  hideEnd(); const L0 = F.level, found = progress.found, best = progress.best || {}, E = $('#end'), keys = F.keys, miss = keys.filter(b => !found[b.id]), p = el('p'), neat = document.body.classList.contains('tidy'), calm = document.body.classList.contains('calm'), T = Object.keys(L0.threads), slips = {}; keeps.length = 0; const toy = t => { t.calm = calm; keeps.push(t); t.start(); return t.box; };
  E.classList.toggle('dawn', !miss.length);
  if (miss.length && !neat) E.append(toy(new Moon())); E.append(badge(mode, death ? ', BEATEN' : '')); E.append(el('h2', { textContent: miss.length ? `${keys.length - miss.length} of ${keys.length} secret clues` : 'You saved everybody!' }));
  if (miss.length) p.append('That was one ending. Find ', el('b', { textContent: 'every secret clue' }), ' and you can save everybody.'); else p.textContent = 'You found every secret clue, and everybody’s outside. Go and join them.'; E.append(p);
  // Hints for the ones that got away, on strips torn off a notebook.
  if (miss.length) { const ul = el('ul', { className: 'clues' }), few = miss.length > 4 ? 3 : miss.length; miss.slice(0, few).forEach((b, i) => { const [, a, rest] = b.clue.match(/^(Act \d+)\. (.*)$/) || [0, '', b.clue], li = slips[b.id] = el('li', {}, el('b', { textContent: a }), el('span', { textContent: rest })); ul.append(li); requestAnimationFrame(() => backing(li, (P, w, h) => ripped(P, 0, 0, w, h, 'cream', { torn: neat ? '-' : 'r', amp: 2.4, step: 8, seed: i + 4, lift: 4, rim: 3, ink: 2.4 }), { over: 14 })); }); if (few < miss.length) ul.append(el('li', { className: 'more' }, `…and ${miss.length - few} more`)); E.append(ul); }
  // The block of flats: one floor each.
  const list = T.flatMap(t => keys.filter(b => b.thread === t).slice(0, 4).map(b => ({ id: b.id, who: t, on: !!found[b.id], name: b.name, best: MODES[best[b.id]] && MODES[best[b.id]].id !== mode ? MODES[best[b.id]] : null, snap: () => snap(posts[b.post], Object.assign(b.style ? { style: b.style } : {}, posts[b.post].art), { r: 1, wake: 1, word: b.word ? words(b.word, F.born) : '', today: '', then: '', grip: [200, 400] }, b.id) })));
  E.append(el('div', { className: 'flats' }, toy(new House(list, T.map(t => L0.threads[t].name), { all: !miss.length, neat, tapped: i => { const li = slips[list[i].id]; if (li) { li.classList.remove('now'); void li.offsetWidth; li.classList.add('now'); li.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } } }))));
  if (!miss.length) { const ph = el('div', { className: 'ph' }, snapshot({ scene: L0.endings.true.scene }, 330, 733, { k: 1 })); E.append(el('div', { className: 'postcard' }, ph, el('p', { textContent: '(one picture. nobody posted it.)' })));
    // Some of the notes only turn up in a different game.
    const all = Object.keys(L0.encounters).filter(k => L0.encounters[k].fact && !L0.bridges.includes(k)), got = all.filter(k => (progress.notes || []).includes(k)).length; E.append(el('p', { className: 'rest' }, got < all.length ? 'My notebook has ' : '', el('b', { textContent: `${got} of ${all.length} notes` }), got < all.length ? ' in it. The rest only turn up if you play again!' : '. That’s every single one. There’s nothing left to scroll for.')); }
  const L = []; if (miss.length) L.push([miss.length > 1 ? `Find those ${miss.length}` : 'Find that one', 'missed', 'hot']); L.push(['Title screen', 'title', 'quiet']); L.foot = miss.length > 0; buttons(E, L, go); E.scrollTop = 0; E.classList.add('on');
}
export const hideEnd = () => { const E = $('#end'); E.className = 'native'; E.innerHTML = ''; E.scrollTop = 0; };
