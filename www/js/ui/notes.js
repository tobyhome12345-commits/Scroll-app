// Your notes: what you're trying to find out, what you know so far, and what
// today's date is. Written by you, in your own words.
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { dateOf, words } from './card.js';
const el = (tag, cls = '', ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const long = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export class Notes {
  constructor(root, onClose) { this.root = root; this.onClose = onClose; root.addEventListener('click', e => { if (e.target === root || e.target.closest('.shut')) this.close(); }); }
  get open() { return this.root.classList.contains('on'); }
  // F: the story so far.  e: the post you're on.
  show(F, e) {
    const R = this.root, L = F.level, n = F.day(e), a = e.act || 0, S = s => words(s, F.born, n), P = el('div', 'paper'), last = F.answers(a).slice(-1)[0], solved = !!last && F.notes.includes(last); R.textContent = ''; R.append(P);
    P.append(el('h2', '', 'My notes'), el('div', 'dates', el('p', '', el('small', '', 'Today is'), el('b', '', long(dateOf(n, F.born)))), el('p', 'red', el('small', '', 'Every post is from'), el('b', '', long(dateOf(7, F.born))))));
    P.append(el('div', 'ask', el('small', '', e.kind === 'finale' ? 'WHAT TO DO' : solved ? 'I FOUND OUT!' : 'WHAT I NEED TO FIND OUT'), el('b', '', e.kind === 'finale' ? 'Hands off the screen. Count to ten.' : L.acts[a].question)));
    // Newest first, the answers to each act's question in red.
    const know = el('ul', 'know'), seen = F.notes.slice(); P.append(el('h3', '', 'What I know')); if (!seen.length) know.append(el('li', '', 'I found a phone on the pier. There’s an app open on it.'));
    let act = null; for (const id of seen.reverse()) { const b = L.encounters[id], k = F.actOf(id); if (k !== act && k !== undefined) { act = k; know.append(el('li', 'part', L.acts[k].question)); } know.append(el('li', b.must ? 'big' : '', S(F.fact(id)))); }
    // (While you're still wondering about Juno, what you know about her goes first. Once you've got the answer, that does.)
    const puzzled = a === 3 && !solved;
    const list = (h, l) => { const u = el('ul', 'know small'); for (const s of l) u.append(el('li', '', s)); P.append(el('h3', '', h), u); }, us = () => list('About me and Juno', [...L.about.me, ...L.about.juno]);
    P.append(know); if (puzzled) { us(); P.append(P.querySelector('h3'), know); }
    // The ones that got away for good.
    const lost = F.keys.filter(b => F.state[b.id].result === 'missed' && !F.found[b.id]); if (lost.length) { const u = el('ul', 'know gap'); P.append(el('h3', '', 'What I missed')); for (const b of lost) u.append(el('li', '', b.clue)); P.append(u); }
    list('About the feed', L.about.feed.filter(x => x[0] <= a).slice(-3).reverse().map(x => x[1])); if (!puzzled) us(); P.append(el('div', 'foot', el('button', 'shut', 'Back'))); R.classList.add('on'); P.scrollTop = 0; sound.page(1); haptics.tick(0.4);
  }
  close() { if (!this.open) return; this.root.classList.remove('on'); sound.page(0); if (this.onClose) this.onClose(); }
}
