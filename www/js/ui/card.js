// One post on screen: three sheets of picture, a paper label, comments that
// drift in, a date and a like button.
import { Stage } from '../art/stage.js';
import { Ink } from '../art/ink.js';
import { tears } from './skins.js';
import { paperFor } from './papers.js';
import { snips } from './snips.js';
import { cfg } from '../config.js';

export const nice = n => n < 1000 ? String(n) : n < 100000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : n < 999500 ? Math.round(n / 1000) + 'k' : (n / 1e6).toFixed(1).replace('.0', '') + 'm';
const DAY = 864e5;
const LAST = 7; // every post is from the same day: a week after you found the phone
export const dateOf = (n, born = Date.now()) => new Date(born + n * DAY);
export const stamp = (n, born) => { const d = dateOf(n, born), k = LAST - n; return [d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '').toUpperCase(), k > 1 ? `in ${k} days` : k === 1 ? 'tomorrow' : 'today']; };
const long = (n, born) => dateOf(n, born).toLocaleDateString('en-GB', { weekday: 'long' });
// {day} = the weekday on every post, {today} = the day it is now
// {left} = the day Juno went looking for you, {start} = the date you found the phone, like the calendar shows it
const LEFT = 3, short = born => dateOf(0, born).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
export const words = (s, born, n = 0) => s && s.replace(/\{left\}/g, long(LEFT, born)).replace(/\{start\}/g, short(born)).replace(/\{day\}/g, long(LAST, born)).replace(/\{DAY\}/g, long(LAST, born).toUpperCase()).replace(/\{today\}/g, long(n, born)).replace(/\{TODAY\}/g, long(n, born).toUpperCase());

export class Card {
  constructor(root) {
    const el = this.el = document.createElement('div'); el.className = 'card';
    el.innerHTML = `<div class="pic"><canvas class="bg"></canvas><canvas class="live"></canvas><canvas class="fg"></canvas></div><canvas class="tear"></canvas><div class="dark"></div><div class="act"><b class="n"></b><div class="so"></div><h1></h1></div><div class="foot"><div class="talk"></div><div class="tags"><span class="date"><b></b><i></i></span><span class="why"></span></div><div class="row"><div class="label"><div class="user"></div><div class="cap"></div></div><div class="like" data-tap="like"><div class="btn"></div><div class="n"></div></div></div></div><div class="slot"></div><i class="lip"></i>`;
    root.appendChild(el); const q = s => el.querySelector(s);
    this.bg = q('.bg'); this.live = q('.live'); this.fg = q('.fg'); this.tear = q('.tear'); this.user = q('.user'); this.cap = q('.cap'); this.n = q('.like .n'); this.why = q('.why'); this.date = q('.date'); this.slot = q('.slot'); this.dark = q('.dark'); this.talk = q('.talk'); this.act = q('.act'); this.foot = q('.foot');
    this.stage = new Stage(this.bg, this.live, this.fg); this.play = null; this.index = -1; this.darkO = 0; this.entry = null; this.y = null; this.next = 0; this.t = 0; this.said = 0; this.torn = 0; this.hush = 0;
  }
  // Nothing on this one any more.
  drop() { if (this.play) { this.play.end(); this.play = null; } this.entry = null; this.index = -1; this.shove(0); }
  shove(x) { if (x === this.sx) return; this.sx = x; this.el.classList.toggle('shoved', !!x); this.el.querySelector('.pic').style.transform = x ? `translate3d(${x.toFixed(1)}px,0,0)` : ''; }
  size(w, h, scale) {
    const cw = Math.round(w * scale), ch = Math.round(h * scale); this.w = w; this.h = h;
    if (this.bg.width !== cw || this.bg.height !== ch) { this.stage.size(cw, ch); if (this.entry) { this.stage.set(this.art, this.wrong); this.dirty = true; } }
  }
  // o: {art, wrong, calm, act}
  bind(entry, post, o = {}) {
    this.entry = entry; this.post = post; this.t = Math.random() * 2 + 0.5; this.dirty = true; this.art = o.art || post.art; this.wrong = o.wrong || 0; this.calm = !!o.calm; this.o = o;
    this.stage.set(this.art, this.wrong); this.fgY = null; this.clearTears();
    this.el.className = 'card' + (entry.liked ? ' liked' : '') + (entry.revealed ? ' true' : '') + (entry.kind === 'card' ? ' chapter a' + (entry.act || 0) : '') + (entry.kind === 'finale' ? ' last' : ''); const who = entry.kind !== 'card' && paperFor(post.user); if (who) this.el.classList.add('by', 'by-' + who);
    this.slot.textContent = ''; this.talk.textContent = ''; this.said = 0; this.sayAt = 1.1; this.hush = 0; this.foot.style.opacity = '';
    const tilt = this.wrong; let h = 0; for (const c of entry.id) h = (h * 31 + c.charCodeAt(0)) % 997; const r = k => ((h * (k * 37 + 11)) % 100) / 50 - 1;
    this.el.style.setProperty('--c1', (r(1) * (0.5 + 3.4 * tilt)).toFixed(2) + 'deg'); this.el.style.setProperty('--c2', (r(2) * (3 + 15 * tilt)).toFixed(2) + 'deg'); this.el.style.setProperty('--c3', (r(3) * (1 + 9 * tilt)).toFixed(2) + 'deg');
    if (entry.kind === 'card') { const a = o.act; this.act.querySelector('.n').textContent = a.kicker; this.act.querySelector('h1').textContent = a.title; const so = this.act.querySelector('.so'); so.textContent = ''; (o.recap || []).forEach((l, i) => { const p = document.createElement('p'); p.textContent = words(l, o.born, o.day); p.style.setProperty('--i', i); so.append(p); }); return; }
    this.text = { user: post.user, caption: words(o.caption || entry.caption || post.caption, o.born, o.day) }; this.truth = post.truth && { user: post.truth.user, caption: words(post.truth.caption, o.born, o.day) }; this.write(entry.revealed ? 1 : 0); this.count();
    this.stampIt(); this.comments = (entry.again ? [['more.', 'you liked this one. here it is again!']] : (post.comments || [])).map(c => [c[0], words(c[1], o.born, o.day)]);
    if (entry.back && !entry.revealed) { this.why.textContent = entry.told ? 'watch this!' : entry.back > 1 ? 'a SECRET CLUE!' : 'have another go!'; this.why.style.display = ''; } else if (entry.why && !entry.revealed) { const w = WHY[(entry.whyN || h) % WHY.length]; this.why.innerHTML = ''; const b = document.createElement('b'); b.textContent = entry.why; this.why.append(w[0], b, w[1]); this.why.style.display = ''; } else this.why.style.display = 'none'; this.why.classList.toggle('clue', !!(entry.revealed && entry.big)); if (entry.revealed && entry.big) this.clue();
  }
  // One of the eight that decide the ending? It says so, next to the date.
  // ('done': the reveal's over, so the date under it is the day I wrote it down)
  clue() { const [n, all] = this.entry.big; this.why.textContent = `secret clue ${n} of ${all}`; this.why.classList.add('clue'); this.why.style.display = ''; }
  stampIt() {
    const e = this.entry, b = this.date.querySelector('b'), i = this.date.querySelector('i'); this.date.style.display = '';
    if (e.kind === 'finale') { this.date.style.display = 'none'; return; } 
    // Once it's in my notes it's not the feed's post any more: I wrote that today.
    const mine = !!(e.revealed && this.truth && e.enc !== 'date'); this.date.classList.toggle('mine', mine); if (mine) { b.textContent = stamp(this.o.day, this.o.born)[0]; i.textContent = 'today'; return; }
    b.textContent = stamp(LAST, this.o.born)[0]; i.textContent = stamp(this.o.day, this.o.born)[1];
  }
  // Snip! A paper heart, and the bits that came off it. (Changed your mind? It comes apart.)
  heart(on) { snips(this.el.querySelector('.like'), on, this.calm); }
  count() { this.n.textContent = nice(this.post.likes + (this.entry.liked ? 1 : 0)); }
  // k: 0 = what the feed says, 1 = the truth, between = scrambled
  write(k, seed = 0) { const a = this.text, b = this.truth || a; if (this.calm) k = k < 0.5 ? 0 : 1; this.user.textContent = mix(a.user, b.user, k, seed); this.cap.textContent = mix(a.caption, b.caption, k, seed + 9); }
  // Comments arrive one by one, two at most, then leave the picture alone.
  chat(dt, on) {
    if (!this.comments || this.entry.kind === 'card') return 0; const T = this.talk; if (!on) { if (!this.hush) { this.hush = 1; T.classList.add('hush'); } return 0; } if (this.hush) { this.hush = 0; T.classList.remove('hush'); }
    // While there's something to find, they come one at a time and stay out of the way for longer.
    const seek = true;
    this.sayAt -= dt; if (this.sayAt > 0) return 0;
    if (this.said >= this.comments.length) { for (const c of [...T.children]) { c.classList.add('go'); setTimeout(() => c.remove(), 500); } this.said = 0; this.sayAt = this.comments.length ? (seek ? 8 : 5) : 99; return 0; }  // (then round again: the feed never stops talking)
    const [u, t] = this.comments[this.said++], e = document.createElement('div'); e.className = 'say'; const b = document.createElement('b'); b.textContent = u; e.append(b, ' ' + t); if (u === '(no name)') e.classList.add('you'); T.append(e);
    const live = [...T.children].filter(c => !c.classList.contains('go')); if (live.length > 1) { if (seek) live[0].style.display = 'none'; live[0].classList.add('go'); setTimeout(() => live[0].remove(), 500); }
    this.sayAt = 1.9 + t.length * 0.05; return 1;
  }
  dim(v) { v = v < 0.004 ? 0 : v; if (Math.abs(v - this.darkO) > 0.003 || v === 0 && this.darkO) { this.darkO = v; this.dark.style.visibility = v ? 'visible' : 'hidden'; this.dark.style.opacity = (this.calm ? v : Math.min(1, v * 2.6)).toFixed(3); const k = Math.round(Math.min(1, v / cfg.look.vignette) * 10) / 10; if (k !== this.darkK) { this.darkK = k; this.dark.style.setProperty('--k', k); } } }
  // It's a pile of cards. The top one goes wherever your finger goes, and the
  // next one down is already lying there. d: how many cards down the pile (0 is the top).
  move(y, d = y / this.h) { if (y === this.y) return; this.y = y; const u = Math.max(0, Math.min(1, d)), off = Math.abs(d) > 1.2; if (this.z !== this.index) { this.z = this.index; this.el.style.zIndex = 9000 - this.index; } this.el.style.transform = off ? `translate3d(0,${y.toFixed(2)}px,0)` : d > 0.0004 ? `translate3d(0,${(y * 0.045).toFixed(2)}px,0) scale(${(1 - 0.05 * u).toFixed(4)})${this.slip ? ` rotate(${(this.slip * u * (this.index % 2 ? 1 : -1)).toFixed(2)}deg)` : ''}` : `translate3d(0,${y.toFixed(2)}px,0)`; const f = -Math.max(-1, Math.min(1, y / this.h)) * this.h * 0.075 * cfg.look.slideLook; if (f !== this.fgY) { this.fgY = f; this.fg.style.transform = f ? `translate3d(0,${(-f).toFixed(1)}px,0)` : ''; } }
  // Prod it and the sheets of card knock about: the back one one way, the front one the other.
  jolt(p) {
    if (this.calm) return; const n = p.t > 0.62 ? -1 : Math.floor(p.t * 14); if (n === p.pose) return; p.pose = n; const e = n < 0 ? 0 : (1 - n / 9) * Math.cos(n * 1.9), w = this.stage.w, dx = (0.5 - p.x / w) * 2, dy = (0.5 - p.y / this.stage.h) * 2, u = this.w / 400;
    const go = (c, k) => { c.style.translate = e ? `${(dx * k * e * u).toFixed(1)}px ${((dy * 0.7 + 0.4) * k * e * u).toFixed(1)}px` : ''; }; go(this.bg, -3); go(this.fg, 6);
  }
  rip(k) { const n = Math.round(k * 22) / 22; if (n === this.torn) return; this.torn = n; const c = this.tear, s = 1.25, w = Math.round(this.w * s), h = Math.round(this.h * s); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); c.classList.toggle('on', !!n); if (!n) return; g.setTransform(w / 400, 0, 0, h / 888, 0, 0); c.style.opacity = '1'; tears(new Ink(g, 0), n); }
  clearTears() { if (!this.torn) return; this.torn = 0; const c = this.tear; c.classList.remove('on'); c.getContext('2d').setTransform(1, 0, 0, 1, 0, 0); c.getContext('2d').clearRect(0, 0, c.width, c.height); }
  paint(v) { v.calm = this.calm; if (this.entry.revealed && v.r === undefined) v.r = 1; this.stage.paint(this.t, v); this.dirty = false; }
}
// It starts out helpful. It doesn't stay that way.
const WHY = [['fine. more ', ''], ['ugh. more ', ''], ['you just love ', '']];
const JUNK = '#%&?/=+*<>_-!';
function mix(a, b, k, seed) {
  if (k <= 0) return a; if (k >= 1) return b;
  const n = Math.round(a.length + (b.length - a.length) * k); let s = '';
  for (let i = 0; i < n; i++) { const r = Math.abs(Math.sin((i + 1) * 12.9 + seed * 78.2) * 43758) % 1; const c = (r < k ? b : a)[i] || ' '; s += c !== ' ' && r > 0.35 && Math.abs(k - r) < 0.42 ? JUNK[Math.floor(r * 997 + seed) % JUNK.length] : c; }
  return s;
}
