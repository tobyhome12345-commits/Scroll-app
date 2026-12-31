// Your notebook: what you're trying to find out, what you know so far, and what
// today's date is. Written by you, in your own words, and stuck in with tape.
// It starts nearly empty. It doesn't stay that way.
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
import { Ink, poly, rnd } from '../art/ink.js';
import { card, curl, under } from '../art/paper.js';
import { dateOf, words, stamp } from './card.js';
import { doodle, marks, Flip, snap } from './scribbles.js';
import { poses, slap, calm } from './motion.js';
const el = (tag, cls = '', ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const part = (d, o) => d.toLocaleDateString('en-GB', o), S = Math.sin;

export class Notes {
  constructor(root, onClose) { this.root = root; this.onClose = onClose; this.old = new Set(); this.struck = new Set(); this.kept = {}; root.addEventListener('click', e => { if (e.target === root || e.target.closest('.shut')) this.close(); }); }
  get open() { return this.root.classList.contains('on'); }

  // The book itself: a cover, a wodge of pages, and a wire down the side.
  cover(B, act) {
    const c = el('canvas', 'nbbg'), w = B.clientWidth, h = B.clientHeight, k = Math.min(2, window.devicePixelRatio || 1), tidy = document.body.classList.contains('tidy'); c.width = w * k; c.height = h * k; B.prepend(c); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); const P = new Ink(g, 0), C = P.C; P.amp = 1.1;
    card(P, [[10, 3, true], [w - 2, 6, true], [w - 4, h - 10, true], [8, h - 7, true]], 'red', { t: 4, lift: 4, ink: 3.6 }); for (const i of [2, 1]) P.shape([[16, 10, true], [w - 16 + i * 3.4, 12 + i, true], [w - 17 + i * 3.4, h - 22 + i * 3.6, true], [15, h - 20 + i * 3.6, true]], C.t('cream', -0.07 * i), { ink: 2 });
    const d = [[15, 9, true], [w * 0.5, 8], [w - 16, 11, true], [w - 17, h * 0.5], [w - 16, h - 22, true], [w * 0.5, h - 20], [14, h - 20, true]]; P.shape(d, C.t('cream', 0.34), { ink: 2.6 });
    // (somebody put a mug down on it. It was you.)
    if (!tidy && act > 0) P.clip(d, () => { const X = w - 74, Y = h * 0.6; g.save(); g.globalAlpha = 0.16; for (const [r, q] of [[52, 5], [47, 2]]) { g.lineWidth = q; g.strokeStyle = C.brown; g.beginPath(); g.ellipse(X, Y, r, r * 0.95, 0, 0.5, 6.1); g.stroke(); } g.restore(); for (const [x, y, r] of [[X - 62, Y + 40, 4], [X - 68, Y + 52, 2.4]]) { g.save(); g.globalAlpha = 0.18; P.dot(x, y, r, 'brown'); g.restore(); } });
    if (act > 1 && !tidy) P.at(w - 16, 11, 1, 0, () => curl(P, 0, 0, -1, 1, 14 + act * 2)); const n = Math.floor((h - 60) / 30), y0 = (h - n * 30) / 2 + 8;
    for (let i = 0; i < n; i++) { const y = y0 + i * 30, off = act > 2 && !tidy && i === n - 3 ? 7 : 0; P.oval(27, y, 5.4, 5.8, C.t('ink', 0.1), { ink: 1.6 }); if (off) { P.limb([27, y, 12, y - 12, 2, y - 3], [4.4, 4], C.t('stone', 0.1), { ink: 2.2 }); continue; } P.limb([28, y, 17, y - 7, 5, y - 5, 5, y + 1], [4.6, 4.6, 4.2], C.t('stone', 0.2), { ink: 2.2 }); }
  }

  // F: the story so far.  e: the post you're on.
  show(F, e) {
    marks(); const R = this.root, L = F.level, n = F.day(e), a = e.act || 0, W = s => words(s, F.born, n), last = F.answers(a).slice(-1)[0], solved = !!last && F.notes.includes(last), tidy = document.body.classList.contains('tidy'), B = el('div', 'nb'), P = el('div', 'paper'), end = e.kind === 'finale', fresh = [], struck = [];
    R.textContent = ''; B.append(P); R.append(B); clearTimeout(this.job);
    // the two dates, torn off a calendar
    const leaf = (d, cls, cap) => { const D = dateOf(d, F.born), b = el('div', 'leaf ' + cls, el('small', '', cap), el('i', '', part(D, { weekday: 'long' })), el('b', '', part(D, { day: 'numeric' })), el('u', '', part(D, { month: 'long' }))); return b; };
    P.append(el('h2', '', 'My notes'), el('div', 'dates', leaf(n, '', 'Today is'), leaf(7, 'red', 'Every post is from')));
    if (!tidy) P.querySelector('h2').append(doodle(a > 3 ? 'eyes' : 'cat', 'by'));
    // what I'm after, and the things it isn't
    const ask = el('div', 'ask', el('small', '', end ? 'WHAT TO DO' : solved ? 'I FOUND OUT!' : 'WHAT I NEED TO FIND OUT'), el('b', '', end ? 'Hands off the screen. Count to ten.' : L.acts[a].question)); P.append(ask);
    if (!tidy && !end && L.acts[a].guesses) { const u = el('ul', 'guess'); for (const [s, by] of L.acts[a].guesses) { const li = el('li', '', el('span', '', s)), no = !by || solved || by !== '*' && F.notes.includes(by); if (no) { li.firstChild.classList.add('no'); if (by && !this.struck.has(s)) { li.firstChild.classList.add('now'); struck.push(s); } } u.append(li); } P.append(el('div', 'maybe', u, doodle(['phone', 'phone', 'wave', 'gull', 'mad'][a]))); }
    // Newest first. Each one's a snap of what I found, with tape on it.
    const book = el('ul', 'know'), seen = F.notes.slice(), jobs = []; P.append(el('h3', '', 'What I know')); if (!seen.length) book.append(el('li', 'plain', 'I found a phone on the pier. There’s an app open on it.'));
    let act = null, i = 0; for (const id of seen.reverse()) {
      const b = L.encounters[id], k = F.actOf(id), post = F.posts[b.post], li = el('li', b.must ? 'big' : ''); if (k !== act && k !== undefined) { act = k; book.append(el('li', 'part', L.acts[k].question)); }
      if (post) { const f = el('span', 'stuck s' + i % 5 + (act < a - 1 ? ' wee' : '')); li.append(f); jobs.push([f, post, b, id]); if (!this.old.has(id)) fresh.push(f); } li.append(el('p', '', W(F.fact(id)))); if (i % 2) li.classList.add('r'); book.append(li); i++; }
    // (While you're still wondering about Juno, what you know about her goes first. Once you've got the answer, that does.)
    const puzzled = a === 3 && !solved, list = (h, l, cls, d) => { const u = el('ul', 'jot ' + cls); for (const s of l) u.append(el('li', '', s)); const H = el('h3', '', h); P.append(H, u); if (d && !tidy) u.prepend(doodle(d, 'side')); }, us = () => { list('About me', L.about.me, 'me', 'lemon'); list('About Juno', L.about.juno, 'juno', 'us'); };
    P.append(book); if (puzzled) { us(); P.append(P.querySelector('h3'), book); }
    // The ones that got away for good: just the tape's left.
    const lost = F.keys.filter(b => F.state[b.id].result === 'missed' && !F.found[b.id]); if (lost.length) { const u = el('ul', 'know gap'); P.append(el('h3', '', 'What I missed')); for (const b of lost) u.append(el('li', '', el('span', 'stuck wee none'), el('p', '', b.clue))); P.append(u); }
    list('About the feed', L.about.feed.filter(x => x[0] <= a).slice(-3).reverse().map(x => x[1]), 'feed', a > 2 ? 'mad' : 'fuzz'); if (!puzzled) us(); P.append(el('div', 'pad'));
    B.append(el('button', 'shut', 'Back')); R.classList.add('on'); this.cover(B, a);
    // Everything sits on a line, whatever's above it.
    for (const q of P.querySelectorAll('.guess, h3, li.part, .know p, .jot')) { const y = (q.offsetTop + (q.offsetParent !== P ? q.offsetParent.offsetTop : 0)) % 27; if (y > 0.5) q.style.marginTop = (parseFloat(getComputedStyle(q).marginTop) + 27 - y) + 'px'; } P.scrollTop = 0; sound.page(1); haptics.tick(0.4);
    // the little man, who only runs when you do
    if (!tidy) { const f = new Flip(B, a); let rest = 0; P.addEventListener('scroll', () => { if (calm()) return; f.to(P.scrollTop); clearTimeout(rest); rest = setTimeout(() => f.to(P.scrollTop, true), 260); }, { passive: true }); }
    // the cover swings open
    poses(B, [{ transform: 'perspective(900px) rotateY(-82deg)', opacity: 0.6 }, { transform: 'perspective(900px) rotateY(-56deg)', opacity: 1 }, { transform: 'perspective(900px) rotateY(-24deg)' }, { transform: 'perspective(900px) rotateY(7deg)' }, { transform: 'none' }], 300);
    // Snaps get stuck in one at a time, a few milliseconds a frame, starting with the ones you can see.
    const born = F.born, look = b => ({ r: 1, wake: 1, word: W(b.word || ''), today: stamp(n, born)[0], then: stamp(7, born)[0], grip: [200, 400] }), stick = (f, c) => { f.append(c); f.classList.add('in'); if (fresh.includes(f) && P.scrollTop + P.clientHeight > f.offsetTop) { slap(f, 7); sound.page(2); } };
    for (const j of jobs.slice()) if (this.kept[j[3]]) { stick(j[0], this.kept[j[3]]); jobs.splice(jobs.indexOf(j), 1); } let now = null; const run = this.run = {}, go = () => { if (this.run !== run || !this.open) return;
      if (!now) { const near = P.scrollTop + P.clientHeight + 300, k = jobs.findIndex(j => j[0].offsetTop < near && j[0].offsetTop > P.scrollTop - 500); if (k >= 0) { const [f, post, b, id] = jobs.splice(k, 1)[0]; now = [f, id, snap(post, Object.assign(b.style ? { style: b.style } : {}, post.art), look(b), id)]; } }
      if (now) try { const c = now[2](6); if (c) { stick(now[0], this.kept[now[1]] = c); now = null; } } catch (x) { now[0].remove(); now = null; } if (now || jobs.length) requestAnimationFrame(go); };
    this.job = setTimeout(go, calm() ? 0 : 320); for (const id of F.notes) this.old.add(id); for (const s of struck) this.struck.add(s);
  }
  close() { if (!this.open) return; clearTimeout(this.job); this.run = null; this.root.classList.remove('on'); sound.page(0); if (this.onClose) this.onClose(); }
}
