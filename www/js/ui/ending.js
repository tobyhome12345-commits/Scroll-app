// Everything after the last swipe: the teaser from next week, the tutorial's
// end page, the three endings and the page that shows which posts you missed.
import { Scene, snapshot } from './scene.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { MODES, rank } from '../config.js';

const SAY = { shadow: 'shadows', cat: 'that cat', food: 'bread', outside: 'the outdoors', pretty: 'pretty things', cosy: 'cosy things', making: 'watching people fix things', dez: 'watching dez break things', nana: 'nana bo', town: 'the night bus', juno: 'juno', mo: 'me' };
const two = n => String(n).padStart(2, '0'), $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export function teaserText(feed, now = new Date()) {
  const d = new Date(now.getTime() + 7 * 864e5), day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), fav = feed.algo.top(5).map(e => e[0]).find(t => t !== feed.level.watchTag && SAY[t]), n = feed.beats.filter(b => b.result === 'revealed').length;
  const start = n ? `they stopped scrolling ${n} time${n > 1 ? 's' : ''} last week. they think that was the end.` : 'they never stopped scrolling. not once.';
  return { user: `posted ${day}, ${two(d.getHours())}:${two(d.getMinutes())}`, caption: `${start}${fav ? ` they still can't resist ${SAY[fav]}.` : ''}` };
}
const buttons = (R, list, go) => { const row = el('div', { className: 'btnrow' }); if (list.foot) row.classList.add('foot0'); for (const [t, k, cls] of list) row.append(el('button', { textContent: t, className: cls || '', onclick: () => { sound.tap(); haptics.tick(0.4); go(k); } })); R.append(row); };

// Which mode you did it on.
const badge = (mode, extra = '') => el('div', { className: 'badge ' + mode, textContent: MODES[rank(mode)].name + extra });

// go('next' | 'missed' | 'again' | 'title')
export function showTutorialEnd(feed, go) {
  const E = $('#end'), beats = feed.level.beats.filter(b => !b.extra), got = beats.map(b => ['revealed', 'known'].includes(feed.beats[feed.level.beats.indexOf(b)].result)), n = got.filter(Boolean).length, missed = beats.length - n, m = Math.floor(feed.stats.time / 60), s = Math.round(feed.stats.time % 60);
  hideEnd(); E.className = 'native short on'; back = new Scene(E, { scene: 'lantern', night: 1, alone: 1 }, 0.1); const W = el('div', { className: 'words' });
  let row = W; beats.forEach((b, i) => { const end = i === beats.length - 1, L = b.word.split('\n'); if (end) W.append(row = el('div')); L.forEach((w, k) => { const x = el('span', { textContent: w + (k === L.length - 1 && i >= beats.length - 2 ? '.' : '') }); if (!got[i]) x.className = 'gone'; row.append(x); }); });
  const S = el('p', { className: 'sum' }); S.innerHTML = `${missed ? (n ? `You uncovered <b>${n} of ${beats.length}</b>. The feed kept the rest.` : 'The feed kept <b>everything</b>.') : 'You uncovered <b>all of it</b>.'} It took you ${m ? m + ' min ' : ''}${s} sec.<br>But that last post was dated <b>next week</b>.`;
  E.append(badge(feed.mode), W, S); const L = [['Next week', 'next', 'hot']]; if (missed) L.push([missed > 1 ? `Go back for the ${missed} you missed` : 'Go back for the one you missed', 'missed']); L.push(['Play this again', 'again', 'quiet']); buttons(E, L, go);
}
let back = null; // the street behind the words
export const endFrame = dt => { if (back) back.frame(dt); };

// One of the three endings: a picture, a few lines, tap to go on.
export class Ending {
  constructor(def, done, mode) {
    const R = this.root = $('#cut'); R.innerHTML = ''; R.classList.add('on'); this.def = def; this.done = done; this.t = 0; this.n = -1; this.scene = new Scene(R, { scene: def.scene }); this.scene.v = { k: 0 }; this.h = el('h1', { textContent: def.title }); this.p = el('p'); R.append(this.h, this.p); if (mode) R.append(badge(mode)); this.at = 1.6;
    R.onclick = () => { if (this.t > this.at - (this.n < 0 ? 0 : 1.2) || this.n < 0) this.next(); };
  }
  next() { this.n++; const L = this.def.lines; if (this.n >= L.length) { if (!this.gone) { this.gone = true; sound.tap(); this.done(); } return; } this.p.classList.remove('on'); sound.page(this.n); haptics.tick(0.3); setTimeout(() => { this.p.textContent = L[this.n]; this.p.append(el('i', { textContent: this.n < L.length - 1 ? 'tap' : 'the end' })); this.p.classList.add('on'); }, this.n ? 260 : 0); if (this.n === 1) this.h.classList.add('on'); this.at = this.t + 2.2; }
  frame(dt) { this.t += dt; this.scene.v.k = Math.min(1, this.t / 9); this.scene.v.grip = null; this.scene.frame(dt); if (this.n < 0 && this.t > this.at) this.next(); }
  end() { this.scene.end(); this.root.classList.remove('on'); this.root.innerHTML = ''; }
}

// The eight key posts. The ones that got away stay blank, with a hint.
export function showRecap(level, posts, progress, kind, { mode = 'easy', death } = {}, go) {
  const found = progress.found, best = progress.best || {}, E = $('#end'), keys = level.beats.filter(b => b.key), miss = keys.filter(b => !found[b.id]); E.innerHTML = ''; E.className = 'native';
  E.append(badge(mode, death ? ', BEATEN' : '')); E.append(el('h2', { textContent: miss.length ? `${8 - miss.length} of 8 key posts` : 'You found everything' })); const p = el('p'); p.innerHTML = miss.length ? (kind === 'true' ? '' : `That was one ending. There are <b>three</b>, and one of them needs all eight.`) : 'All eight, both stories, and everybody made it outside. Go and join them.'; E.append(p);
  for (const t in level.threads) { E.append(el('h3', { textContent: level.threads[t].name })); const row = el('div', { className: 'snaps' }); for (const b of keys.filter(b => b.thread === t)) { const ph = el('div', { className: 'ph' }), s = el('div', { className: 'snap' + (found[b.id] ? '' : ' miss') }, ph); if (found[b.id]) { const c = snapshot(posts[b.forms[0]].art, 88, 195, { r: 1, grip: [200, 480] }); c.style.objectPosition = `50% ${b.snap || 0}%`; ph.append(c); if (best[b.id]) s.append(el('i', { className: 'on ' + MODES[best[b.id]].id, textContent: MODES[best[b.id]].name })); } row.append(s); } E.append(row); }
  if (miss.length) { const ul = el('ul', { className: 'clues' }); for (const b of miss) { const a = level.acts.findIndex(a => a.slots.includes('!' + b.id)); ul.append(el('li', {}, el('b', { textContent: 'ACT ' + (a + 1) }), b.clue)); } E.append(ul); }
  else { const ph = el('div', { className: 'ph' }), c = snapshot({ scene: level.endings.true.scene }, 330, 733, { k: 1 }); ph.append(c); E.append(el('div', { className: 'postcard' }, ph, el('p', { textContent: '(one picture. nobody posted it.)' }))); }
  const L = []; if (miss.length) L.push([miss.length > 1 ? `Go back for those ${miss.length}` : 'Go back for that one', 'missed', 'hot']); L.push(['Title screen', 'title', 'quiet']); L.foot = miss.length > 0; buttons(E, L, go); E.scrollTop = 0; E.classList.add('on');
}
export const hideEnd = () => { const E = $('#end'); if (back) back.end(); back = null; E.className = 'native'; E.innerHTML = ''; E.scrollTop = 0; };
