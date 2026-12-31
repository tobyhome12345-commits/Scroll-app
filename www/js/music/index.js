// The bandleader. It knows what's happening in the game and tells the deck what to play.
//
// The one rule: it only ever reacts to things you already know about. It never looks at
// what kind of post you're on, so listening can't tell you anything looking doesn't.
import { Deck, bus } from './deck.js';
import { loadPack, dropPack } from './packs.js';

export const STYLES = [
  { id: 'box', name: 'Music Box', line: 'little bells and paper' },
  { id: 'lofi', name: 'Lo-fi', line: 'warm, wobbly and half asleep' },
  { id: 'synth', name: 'Synth', line: 'humming wires in the dark' },
  { id: 'chip', name: 'Chiptune', line: 'a tiny game that knows too much' },
];
const MIX = { id: 'shuffle', name: 'Shuffle', line: 'a new style every act' };
export const styleList = () => STYLES.length > 1 ? [...STYLES, MIX] : STYLES;
const at = u => new URL('../../' + u, import.meta.url).href, hash = n => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
// How each kind of panic changes the band, besides its own rhythm: [speed, how far under water]
const FEEL = { chase: [1.07, 0], sleepy: [0.8, 0.34], freeze: [1, 0.12], loading: [1, 0], rewind: [1.02, 0], storm: [1.04, 0] };

class Music {
  constructor() { this.on = true; this.vol = 0.8; this.style = 'box'; this.mode = 'medium'; this.sheets = {}; this.old = []; this.deck = null; this.want = null; this.act = 0; this.finds = 0; this.flags = {}; this.state = 'calm'; this.kind = 'tug'; this.busy = false; this.seed = 1; this.order = STYLES.map(s => s.id); this.quietAt = -9; this.trick = 40; this.held = 0; this.hot = 0; this.log = []; }
  attach(ctx, out) { this.c = ctx; const b = bus(ctx, out); this.out = b.in; this.gain = b.out.gain; this.level(0); this.timer = setInterval(() => this.tick(), 30); this.sync(); }
  // duck: 0..1, how far it steps back for something important.
  level(secs = 0.06, duck = 1) { if (this.gain) this.gain.setTargetAtTime(0.72 * Math.pow(this.vol / 0.8, 1.6) * duck, this.c.currentTime, secs); }
  get live() { return this.on && this.vol > 0 && !this.busy; }
  get playing() { return !!(this.live && this.deck && !this.deck.stopped); }
  get airy() { return this.state === 'calm' || this.state === 'sus'; }
  get inGame() { return this.deck && this.deck.role === 'game' ? this.deck : null; }

  // ── what to play ──
  // place: title, game, act, end. Anything else is silence.
  go(place, o = {}) { this.want = place ? Object.assign({ place }, o) : null; this.sync(); }
  styleFor(act = this.act) { if (this.style !== 'shuffle') return STYLES.some(s => s.id === this.style) ? this.style : 'box'; return this.order[act % this.order.length]; }
  set(o) { Object.assign(this, o); this.sync(); }
  // A new game: who plays which act, if they're taking turns?
  deal(seed) { this.seed = seed; const L = STYLES.map(s => s.id); this.order = L.map((s, i) => [hash(seed * 31 + i), s]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
  async sheet(id) { return this.sheets[id] || (this.sheets[id] = await (async () => { const r = await fetch(at(`data/music/${id}.json`)); return r.json(); })()); }
  id() { const p = this.pv, w = this.want; if (p) return `${p.style}-${p.mode}`; if (!w) return null; const s = this.styleFor(); return `${s}-${w.place === 'game' ? this.mode : w.place === 'end' ? w.kind : w.place}`; }
  async sync() {
    if (!this.c) return; const id = this.live ? this.id() : null, n = this.turnN = (this.turnN || 0) + 1, tag = id && id + (this.pv ? '?' : this.want.place === 'game' ? '' : '!' + (this.want.n || 0));
    if (this.deck && this.deck.tag === tag && !this.deck.stopping) return; if (!id) { this.quiet(this.busy || !this.live ? 0.25 : 1.2); return; }
    try { const style = id.split('-')[0], [piece, pack] = await Promise.all([this.sheet(id), loadPack(this.c, style)]); if (n !== this.turnN) return; this.swap(id, tag, piece, pack, style); } catch (e) { if (n === this.turnN) { console.warn('music', id, e && e.message); if (!id.startsWith('box-')) { this.style = 'box'; this.pv = null; this.sync(); } } }
  }
  // One band stops as the next one comes in, on the beat.
  swap(id, tag, piece, pack, style) {
    const c = this.c, now = c.currentTime, o = this.deck, w = this.want || {}, pv = this.pv, game = !pv && w.place === 'game'; let t = now + 0.08; if (o && !o.stopped) { const b = o.t + o.toBeat() * o.spb; if (b < now + 0.9) t = Math.max(t, b); } if (w.wait && !pv) { t = Math.max(t, now + w.wait); w.wait = 0; }
    const st = game ? this.state : 'calm', d = this.deck = new Deck(c, this.out, piece, pack, { grow: game ? this.grow() : pv ? 5 : w.grow === undefined ? 5 : w.grow, flags: Object.assign(w.n === 'pier' && !pv ? { pier: 1 } : {}, this.flags), from: pv ? piece.hook : 0 }); d.role = pv ? 'pv' : w.place; d.tag = tag; d.id = id; d.style = style; d.kind = this.kind;
    d.start(t, o && !o.stopped ? 0.5 : 0.04, ['sus', 'panic', 'beg', 'rest'].includes(st) ? st : 'calm'); if (st === 'rest' && game) this.back(4); if (st === 'beg') d.setPeel(this.peeled || 0); if (o) { o.stop(t, 1.3); this.old.push(o); } this.note('play ' + id); this.tidy(style); this.tick();
  }
  quiet(secs) { const d = this.deck; if (d) { d.stop(this.c.currentTime + 0.02, secs); this.old.push(d); this.deck = null; } }
  // Only keep the instruments that are out of their cases.
  tidy(style) { clearTimeout(this.tidyT); this.tidyT = setTimeout(() => { for (const s of STYLES) if (s.id !== (this.deck && this.deck.style) && !this.old.some(o => o.style === s.id)) dropPack(this.c, s.id); }, 9000); }
  grow() { return Math.min(9, this.act * 2 + (this.finds ? 1 : 0)); }
  tick() {
    const c = this.c; if (!c || c.state !== 'running') return; const now = c.currentTime, far = now + (this.rush ? 0.34 : 0.19);
    if (this.deck) { if (this.deck.t < now - 0.6) this.deck.t = now + 0.05; this.deck.tick(far); } for (const o of this.old) { if (now > o.endAt) o.free(); else o.tick(far); } if (this.old.length) this.old = this.old.filter(o => !o.stopped);
  }
  frame(dt) {
    if (this.pv && (this.pv.left -= dt) <= 0) { this.pv = null; this.sync(); } const d = this.inGame; if (!d || this.pv) return;
    if (this.airy) { if (this.held > 0 && (this.held -= dt) <= 0) this.come(); else if (this.act >= 2 && (this.trick -= dt) <= 0) this.mischief(d); if (this.drift) { this.ph = (this.ph || 0) + dt; const x = Math.round(Math.sin(this.ph * 0.31) * Math.sin(this.ph * 0.113 + 1) * this.drift * 26); if (x !== this.dx && !d.jobs.some(j => /sag|top/.test(j.tag || ''))) { this.dx = x; d.pitch(x, 0.5, Math.max(d.t, this.c.currentTime)); } } }
  }
  note(s) { this.log.push([+(this.c ? this.c.currentTime : 0).toFixed(2), s]); if (this.log.length > 60) this.log.shift(); }

  // ── the picker ──
  preview(style, mode = this.mode) { if (style === 'shuffle') style = this.order[(this.pvN = (this.pvN || 0) + 1) % this.order.length]; if (!this.live) return; this.pv = { style, mode, left: 14 }; this.sync(); }
  endPreview() { if (!this.pv) return; this.pv = null; this.sync(); }

  // ── what's going on ──
  begin(mode, seed, act, flags) { this.mode = mode; this.deal(seed); this.act = act; this.finds = 0; this.flags = flags; this.state = 'calm'; this.held = this.hot = 0; this.trick = 30; this.quietAt = -9; }
  know(flags) { this.flags = flags; for (const d of [this.deck]) if (d) Object.assign(d.flags, flags); }
  // You've moved to another post. (Which one makes no difference, and it isn't told.)
  post(i, act, finds, drift) {
    this.act = act; this.finds = finds; this.drift = act >= 2 ? drift : 0; if (!this.want || this.want.place !== 'game') { this.state = 'calm'; this.held = this.hot = 0; this.go('game'); return; } const d = this.inGame; this.sync(); if (!d || this.pv) return;
    // You found something a moment ago, so it stays suspicious for a couple of posts, whatever they are.
    if (this.state === 'sus' && --this.hot < 0) this.to('calm', { at: 'bar' }); d.setGrow(this.grow()); if (this.state !== 'calm') return; if (this.held > 0) { this.held = Math.min(this.held, 2.5); return; }
    // Some posts just get left alone. It's decided by counting, long before anyone knows what's on them.
    if (i - this.quietAt > 5 && hash(this.seed + i * 7919) < 0.2) { this.quietAt = i; this.held = 7 + hash(i + this.seed) * 6; d.go('rest', { at: 'bar' }); this.note('quiet'); }
  }
  // An act break: the page turns, a short piece plays, and then it's quiet until you move on.
  card(n) { this.act = n; this.finds = 0; this.state = 'calm'; this.held = this.hot = 0; this.quietAt = 0; this.go('act', { n, grow: Math.min(9, n * 2) }); }
  come() { const d = this.inGame; this.held = 0; if (!d) return; const S = d.p.sections, p = d.pos.calm || 0, n = S.find(s => s >= p - 0.01); d.setGrow(this.grow(), true); d.go('calm', { from: n === undefined ? 0 : n }); this.note('back in'); }
  back(beats, from, state = 'calm') { const d = this.inGame; if (!d) return; this.state = state; this.held = 0; d.on(beats, () => { d.setGrow(this.grow(), true); const S = d.p.sections, p = d.pos.calm || 0, n = from !== undefined ? from : S.find(s => s > p); d.go(state, { from: n === undefined ? 0 : n }); }, 'state'); }
  to(state, o = {}) { this.state = state; this.held = 0; const d = this.inGame; this.note(state + (o.kind ? ' ' + o.kind : '')); if (d) { if (state !== 'panic') this.feel(d, null); d.go(state, Object.assign({ at: 'beat' }, o)); } return d; }
  feel(d, kind) { const [r, u] = FEEL[kind] || [1, 0]; if (d.rate !== r || d.rateTo) d.on('beat', t => d.tempo(r, 0.4, t), 'feel'); d.pitch(0, 0.2, Math.max(d.t, this.c.currentTime)); d.under(u); this.dx = 0; }
  found() { if (this.state === 'calm' || this.state === 'rest') this.to('sus'); }
  panic(kind = 'tug') { this.kind = kind; const d = this.to('panic', { kind }); if (d) this.feel(d, kind); }
  // Another trick in the middle of it: same panic, new rhythm.
  twist(kind) { if (this.state !== 'panic' || kind === this.kind || !kind) return; this.kind = kind; this.note('twist ' + kind); const d = this.inGame; if (d) { d.setKind(kind); this.feel(d, kind); } }
  // It's turning into the truth. Hush…
  turned() { this.to('rest'); const d = this.inGame; if (d) d.on(40, () => this.back(0), 'state2'); }
  over(kind) { this.to('rest'); this.note('over ' + kind); this.want = { place: 'end', kind, wait: 2.1 }; this.sync(); }
  // …and then the tune of whoever it was.
  cue(which, secs) { const d = this.inGame; if (!d) return; d.jobs = d.jobs.filter(j => j.tag !== 'state2'); this.state = 'reveal'; this.note('reveal ' + which); d.on(Math.max(0.5, (this.c.currentTime + secs - d.t) / d.spb), () => d.go('reveal', { which, then: () => { if (this.state === 'reveal') this.hot = 2; this.back(d.p.pulse ? 6 : 2, undefined, 'sus'); } }), 'state'); }
  lost(far) { this.state = 'calm'; this.held = this.hot = 0; const d = this.inGame; this.note('lost'); if (!d) return; d.under(0); const T = Math.max(d.t, this.c.currentTime); d.tempo(0.35, 0.8, T); d.pitch(far ? -2400 : -1200, 0.9, T); d.on(Math.max(1, 1.1 / d.spb), t => { d.go('rest'); d.tempo(1, 0.01, t); d.pitch(0, 0.01, t + 0.4); this.back(Math.ceil((far ? 1.6 : 0.8) / d.spb * 1.4), far ? 0 : undefined); }, 'state'); }
  beg(on) { if (on) { this.peeled = 0; const d = this.to('beg'); if (d) d.setPeel(0); } else this.panic('storm'); }
  peel(k) { this.peeled = k; const d = this.inGame; if (!d || this.state !== 'beg') return; d.setPeel(k); if (!d.rateTo) d.rate = 1 - 0.24 * k; }
  // They're off to the menu! Quick, play them the good bit again.
  leaving() { const d = this.inGame; if (!d || this.act < 3 || !this.airy || this.held > 0) return; this.note('don’t go'); d.on('beat', () => { d.pos.calm = d.p.hook; for (const q of d.parts) q.i = 0; }, 'top'); }
  mischief(d) {
    const A = this.act, r = Math.random(); this.trick = (A > 3 ? 17 : A > 2 ? 34 : 60) * (0.7 + 0.7 * Math.random()); if (d.state !== 'calm' && d.state !== 'sus' || this.pv) return;
    const what = A < 3 ? 'sag' : r < 0.34 ? 'sag' : r < 0.72 ? 'again' : 'top'; this.note(what); if (what === 'sag') d.sag(A > 3 ? 0.32 : 0.12 + 0.05 * A, A > 3 ? 1.3 : 0.9); else if (what === 'again') d.again(A > 3 ? 2 : 1); else d.on('bar', () => { d.pos.calm = d.p.hook; for (const q of d.parts) q.i = 0; }, 'top');
  }
  // Which notes fit what's playing? Sound effects ask before they sing.
  key() { const d = this.deck; return this.playing ? d.key() : [2, 1]; }
}
export const music = new Music();
