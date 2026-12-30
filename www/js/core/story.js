// The level: acts, encounters of many kinds, two story threads, posts that
// come back when they get away, and a last post you can only beat by letting
// go. Decides WHAT comes next and remembers what's been found out. Knows
// nothing about the screen.
//
// Kinds of entry:  card (between acts)   normal (quiet)   secret (an encounter)
//   run (a post the shadow runs through)   steer (a post you use to train the feed)   finale
import { Algorithm } from './algorithm.js';
import { cfg, rank, MODES } from '../config.js';
import { dress } from './hunt.js';
import { buildFight, BORED } from './fight.js';
import { Rng } from './rng.js';

const copy = o => JSON.parse(JSON.stringify(o));

export class Story {
  // opts: {act, found:{keyId:true}, only:[keyIds], mode, run}
  //   only = just go back for these key posts.  run = how many times it's been played (0 = the order it was written in)
  constructor(level, posts, saved, opts = {}) {
    this.level = level; this.posts = posts; for (const id in posts) posts[id].id = id; for (const id in level.encounters) level.encounters[id].id = id;
    this.entries = []; this.count = 0; this.algo = new Algorithm(opts.scores); this.found = Object.assign({}, opts.found); this.only = opts.only || null; this.run = opts.run || 0; this.born = opts.born || Date.now();
    this.state = {}; for (const id in level.encounters) this.state[id] = { tries: 0, turn: this.run, result: null };
    this.mode = opts.mode || 'easy'; this.strikes = this.rules.strikes; this.low = 9; this.falls = 0; this.hauls = 0; this.won = false; this.worn = {}; this.orders = {}; this.tricks = {}; this.remarks = [];
    this.stats = { reveals: 0, slips: 0, posts: 0, likes: 0, time: 0 };
    const a = this.nextAct((opts.act || 0) - 1); this.at = { act: a, slot: -1, wait: [], type: null, extra: this.run * 3, loop: 0, junk: 0, run: null, steer: null };
    // Starting from a later chapter: you already know the answers so far.
    this.notes = []; for (let k = 0; k < a; k++) this.notes.push(...this.answers(k)); this.prior = this.notes.length;
    if (saved) this.restore(saved);
  }
  get story() { return true; }
  get act() { return this.at.act; }
  get keys() { return Object.values(this.level.encounters).filter(b => b.key); }
  get missed() { return this.keys.filter(b => !this.found[b.id]); }
  get rules() { return cfg[this.mode]; }
  enc(e) { return this.level.encounters[e.enc]; }
  // How many days since you found the phone? (The posts are all from day 7.)
  day(e) { return e.kind === 'finale' ? 7 : this.level.acts[e.act || 0].today; }
  // The first chapter's only practice: nothing costs a strike.
  safe(e) { return (e.act || 0) === 0 && e.kind !== 'finale' || !!(e.enc && this.level.encounters[e.enc].safe); }
  // (A line can depend on what you've really seen, so it never gives away something that's still to come.)
  recap(a) { return this.level.acts[a].recap.map(l => l.got ? (this.notes.includes(l.got) ? l.yes : l.no) : l); }
  // What you write down. (It never asks something you've already found out.)
  fact(id) { const b = this.level.encounters[id], k = b.known, n = this.notes.indexOf(id), m = k ? this.notes.indexOf(k.id) : -1; return m >= 0 && (n < 0 || m < n) ? k.fact : b.fact; }
  // Which act does this one belong to?
  actOf(id) { if (!this.home) { this.home = {}; this.level.acts.forEach((a, i) => { const go = s => { if (typeof s === 'string') { if (s[0] === '!') this.home[s.slice(1)] = i; } else (s.mix ? s.mix.flat() : Object.values(s)).forEach(go); }; a.slots.forEach(go); }); } return this.home[id]; }
  // The question you're trying to answer right now.
  get question() { return this.level.acts[this.at.act >= this.level.acts.length ? this.level.acts.length - 1 : this.at.act].question; }
  // Everything an act must tell you, whatever happens.
  answers(a) { const act = this.level.acts[a]; return act.told || act.slots.filter(s => typeof s === 'string' && s[0] === '!' && this.level.encounters[s.slice(1)].must).map(s => s.slice(1)); }

  // ── difficulty ───────────────────────────────────────
  // Change it any time. Nothing is lost, and it starts with the next post.
  // (Used strikes stay used: switching isn't a way to get them back.)
  setMode(mode, here) {
    if (mode === this.mode) return; const was = this.rules.strikes, used = Math.max(0, was - this.strikes); this.mode = mode; const n = this.rules.strikes;
    this.strikes = n && was ? Math.max(1, n - used) : n; this.redecideAfter(here);
  }
  strike() { this.strikes = Math.max(0, this.strikes - 1); return this.strikes; }
  // A new act starts with every strike. Running out gives you fewer each time.
  refill() { const n = this.rules.strikes; this.strikes = Math.min(n, Math.max(Math.ceil(n / 3), n - this.hauls * cfg.search.fewer)); }
  fresh() { this.hauls = 0; this.refill(); }
  met(e) { if (e.kind === 'secret' || e.kind === 'run' || e.kind === 'steer') this.low = Math.min(this.low, rank(e.mode)); }
  get played() { return MODES[this.low > 3 ? rank(this.mode) : this.low].id; }

  // ── what a post looks like ───────────────────────────
  post(e) {
    const p = this.posts[e.id]; if (!p) return p; const enc = e.enc && this.level.encounters[e.enc], m = e.mode || 'easy';
    if (this.gone(e)) return this.empty(e);
    const key = (e.mode || '') + e.id + '*' + (e.enc || '') + (e.v || 0) + (e.pick || 0) + (e.back ? 'b' : '') + (enc && this.fact(enc.id) !== enc.fact ? 'k' : ''); if (this.worn[key]) return this.worn[key];
    if (e.kind === 'secret') {
      const L = (this.level.hunts || {})[enc.id], set = L && (L[m] || L.medium || L.easy), v = set ? set[(e.v || 0) % set.length] : null, look = enc.looks && enc.looks[(e.v || 0) % enc.looks.length];
      const n = (e.v || 0) % ((enc.alts || []).length + 1), alt = n ? enc.alts[n - 1] : null, wear = alt && { caption: alt.caption, art: alt.flip ? { flip: p.art.flip ? 0 : 1 } : {} };
      const q = dress(p, enc.look, look, wear, L && L.all, v); if (enc.low && q.art.low === undefined) { q.art.low = enc.low; q.art.top = enc.low - 300; } if (e.back) { q.art.clear = 1; if (enc.late) q.art.late = enc.late; } if (e.back && alt && !(v && v.caption)) q.caption = alt.caption;
      return this.worn[key] = Object.assign(q, { truth: { user: 'my notes', caption: this.fact(enc.id) } });
    }
    if (e.pick) return this.worn[key] = dress(p, p.again[(e.pick - 1) % p.again.length]);
    const k = (this.level.looks || {})[e.id]; if (!k || e.kind !== 'normal') return p; const d = cfg[m].decoys; return this.worn[key] = dress(p, k.all, d > 0 && k.hard, d > 1 && k.death);
  }
  // Is there a wrong detail to press and hold in this picture?
  hunted(e) { return !!e.live && e.type === 'hold' && !!this.enc(e).fight; }
  // Once a fight's been lost, what was wrong has left that picture.
  // It comes back later, hiding somewhere else.
  gone(e) { return e.kind === 'secret' && e.type === 'hold' && !!e.lost && !e.live && !!this.enc(e).fight; }
  empty(e) { const back = !this.state[e.enc].result, key = ['gone', back, e.id, e.mode, e.v, e.back].join(), enc = this.enc(e), L = (this.level.hunts || {})[enc.id]; if (this.worn[key]) return this.worn[key];
    // The same post you were just looking at, only without the odd thing.
    const { caption, art: { flip, late } } = this.post({ ...e, lost: false }); return this.worn[key] = dress(this.posts[e.id], enc.look, L && L.all, { caption, art: { flip, late }, free: back ? 'it’s gone. it’ll be back' : 'it’s not here any more' }); }
  // Back for another look? Then it wakes up again (unless you lost the fight: see gone).
  wake(e, here) {
    if (e.kind !== 'secret' || e.live || e.revealed || this.gone(e) && !e.walked) return false; const st = this.state[e.enc];
    this.redecideAfter(here); e.live = true; e.lost = false; e.walked = false;
    this.entries.forEach(o => { if (o !== e && o.enc === e.enc && o.kind === 'secret' && o.live) { o.live = false; o.lost = true; } });
    if (st.result === 'revealed') { e.practice = true; return true; } if (e.walkTry) { st.tries = Math.max(0, st.tries - 1); st.walks = Math.max(0, (st.walks || 0) - 1); e.walkTry = false; } if (!e.told) st.told = 0;
    this.at.wait = this.at.wait.filter(w => w.id !== e.enc); if (st.result === 'missed') st.result = null; return true;
  }

  // ── what comes next ──────────────────────────────────
  // Which thread is the player more interested in right now?
  lean() { const s = this.algo.score('shadow'), j = this.algo.score('juno'); return Math.abs(s - j) > 0.05 ? (s > j ? 'shadow' : 'juno') : (this.at.act + this.run) % 2 ? 'juno' : 'shadow'; }
  ensure(i) { while (this.entries.length <= i) this.entries.push(this.decide()); return true; }
  // Nobody says the same thing twice: a post that comes round again (or in a new game) has something new to say.
  reword(e) { const A = (this.posts[e.id] || {}).again; if (!A || !['normal', 'run', 'steer'].includes(e.kind)) return; const n = this.entries.filter(o => o.id === e.id).length, k = (this.run + n) % (A.length + 1); if (n) e.again = true; if (k) e.pick = k; }
  decide() { const u = copy(this.at), e = this.step(); this.reword(e); e.u = u; e.mode = this.mode; if (e.day === undefined) e.day = 7 - this.level.acts[e.act].today; this.count++; return e; }

  // An act's posts in the order they'll come. {mix: […]} is shuffled on every
  // playthrough but the first; a list inside it stays together.
  slots(a) {
    if (!this.orders[a]) {
      const r = new Rng(17 + a * 101 + this.run * 7919 + this.falls * 131), out = [];
      for (const s of this.level.acts[a].slots) { if (!s.mix) { out.push(s); continue; } const m = s.mix.slice(); if (this.run || this.falls) for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } out.push(...m.flat()); }
      this.orders[a] = out;
    }
    const all = this.orders[a]; if (!this.only) return all; const last = a === this.level.acts.length - 1, want = all.map(s => typeof s === 'string' && s[0] === '!' && this.only.includes(s.slice(1)));
    return all.filter((s, i) => want[i] || typeof s === 'string' && s[0] !== '!' && (want[i + 1] || last && i >= all.length - 2));
  }
  nextAct(a) { do a++; while (this.only && a < this.level.acts.length - 1 && !this.slots(a).length); return a; }
  type(id) { return this.level.encounters[id].type; }
  // How many times a post comes round before it's gone: three for a big clue, two for the rest.
  goes(id) { return this.level.encounters[id].key ? this.level.maxTries : Math.min(2, this.level.maxTries); }

  step() {
    const at = this.at, acts = this.level.acts, E = this.level.encounters;
    for (;;) {
      if (at.act >= acts.length) { const n = at.loop++, A = this.level.finale.again; return { id: this.level.finale.post, kind: 'finale', loop: n, day: 0, act: acts.length - 1, caption: A[Math.min(n, A.length - 1)] }; }
      const slots = this.slots(at.act), prev = this.entries[this.entries.length - 1], after = prev && prev.kind === 'secret';
      if (at.slot < 0) { at.slot = 0; return { id: 'card-' + at.act, kind: 'card', act: at.act }; }
      if (at.run) return this.running();
      if (at.steer) return this.steering();
      if (at.junk > 0) { at.junk--; const J = this.level.junk; return { id: J[(at.extra++) % J.length], kind: 'normal', act: at.act, junk: true }; }
      // Something that got away comes back: never straight after itself, never next to one of its own kind.
      if (!after) { const k = at.wait.findIndex(w => w.n <= 0 && this.type(w.id) !== at.type); if (k >= 0) return this.meet(at.wait.splice(k, 1)[0].id); }
      let s = slots[at.slot], why;
      if (s === undefined) { if (at.wait.length) return this.settle(after); at.act = this.nextAct(at.act); at.slot = -1; continue; }
      if (typeof s !== 'string') { if (s.later && !this.run) { at.slot++; continue; } const t = this.lean(); if (this.algo.score(t) >= 1) why = this.level.threads[t].why; if (s.again && this.run % 2) { s = s.again; why = null; } else s = s[t]; }
      if (s[0] !== '!') { at.slot++; at.wait.forEach(w => w.n--); const e = { id: s, kind: 'normal', act: at.act }; if (why) e.why = why; return e; }
      const id = s.slice(1), b = E[id]; if (this.state[id].result && !b.must) { at.slot++; continue; }
      if ((b.must || b.last) && at.wait.length) return this.settle(after);  // loose ends first
      if (b.type === at.type) return after ? this.filler() : this.bridge(b.type);
      at.slot++; at.wait.forEach(w => w.n -= 0.5); const e = this.meet(id); if (why) e.why = why; return e;
    }
  }
  // Bring back whatever's still waiting, without two of a kind in a row.
  settle(after) { const w = this.at.wait; if (after) return this.filler(); const k = w.findIndex(x => this.type(x.id) !== this.at.type); if (k >= 0) return this.meet(w.splice(k, 1)[0].id); return this.bridge(this.type(w[0].id)); }
  // Something short of a different kind, to go in between: whichever kind you haven't done for longest.
  // (Never one you haven't been shown how to do yet.)
  bridge(next) { const B = this.level.bridges, did = this.entries.map(e => e.enc && this.type(e.enc)), last = id => did.lastIndexOf(this.type(id)), ok = B.filter(id => this.type(id) !== next && this.type(id) !== this.at.type), knows = ok.filter(id => { const n = this.level.encounters[id].needs; return !n || this.notes.includes(n) || this.run; }), k = (knows.length ? knows : ok).sort((a, b) => this.state[a].turn - this.state[b].turn || last(a) - last(b))[0], st = this.state[k]; st.turn++; st.result = null; return this.meet(k); }

  meet(id) {
    const at = this.at, b = this.level.encounters[id], st = this.state[id]; at.type = b.type;
    if (b.type === 'chase') { at.run = { id, k: 0 }; return this.running(); }
    if (b.type === 'steer') { at.steer = { id, got: 0, n: 0 }; return this.steering(); }
    return this.secret(id);
  }
  secret(id) { const b = this.level.encounters[id], st = this.state[id], f = b.posts2 || [b.post]; return { id: f[st.tries % f.length], kind: 'secret', enc: id, type: b.type, live: true, v: st.turn, act: this.at.act, ...(st.tries ? { back: b.key ? 2 : 1 } : {}), ...(st.told ? { told: 1 } : {}) }; }
  // A chase: a run of ordinary posts, then the one it ends on.
  running() { const at = this.at, r = at.run, b = this.level.encounters[r.id]; if (r.k < b.through.length) { const k = r.k++; return { id: b.through[k], kind: 'run', enc: r.id, k, act: at.act }; } at.run = null; return this.secret(r.id); }
  // Training the feed: ordinary posts about this and that, until it gives in.
  steering() {
    const at = this.at, s = at.steer, b = this.level.encounters[s.id], need = this.need(s.id); if (s.got >= need) { at.steer = null; return this.secret(s.id); }
    const near = this.entries.slice(-5).map(e => e.id), T = b.topics, dry = this.entries.slice(-2).every(e => e.kind === 'steer' && e.topic !== b.want), right = dry || (s.n * 37 + this.run * 13 + this.state[s.id].turn * 7) % 10 < 5; s.n++;
    // Not a place you've only just been, and somewhere new if there's any choice.
    const look = id => { const p = this.posts[id]; return p && p.art && p.art.scene; }, last = this.entries.slice(-3).map(e => look(e.id)), names = Object.keys(T).filter(t => (t === b.want) === right), f = names[(s.n * 3 + this.run) % names.length], order = [f, ...names.filter(n => n !== f)], ok = n => T[n].filter(id => !near.includes(id) && !last.includes(look(id)));
    const t = order.find(n => ok(n).length) || f, pool = ok(t).length ? ok(t) : T[t].filter(id => !near.includes(id)), all = pool.length ? pool : T[t], been = id => this.entries.filter(e => look(e.id) === look(id)).length, least = Math.min(...all.map(been)), list = all.filter(id => been(id) === least); return { id: list[(s.n * 5 + this.run + this.state[s.id].turn) % list.length], kind: 'steer', enc: s.id, topic: t, n: s.n - 1, got: s.got, act: at.act };
  }
  need(id) { return Math.max(1, this.rules.likes - Math.min(2, this.state[id].tries)); }
  // Did that help? d = +1 / -1. The next post nobody's seen yet follows from it.
  steer(e, d, here) { this.redecideAfter(here); const s = this.at.steer; if (!s) return null; s.got = Math.max(0, s.got + d); return s.got; }

  // Breathers. First a few new ones, then the feed repeats itself (and says so).
  filler() {
    const at = this.at, X = this.level.extras, look = id => { const p = this.posts[id]; return p && p.art && p.art.scene; }; at.wait.forEach(w => w.n--);
    // Never a picture you've only just seen, or a sequel to a post you've not met; then whichever you've seen least; then it's got something new to say.
    const near = this.entries.slice(-9).map(e => look(e.id)), seen = id => this.entries.filter(e => e.id === id).length, turn = i => (i - at.extra % X.length + X.length) % X.length, early = x => x !== 'knot' && !this.entries.some(e => look(e.id) === look(x)) ? 1 : 0;
    const id = X.map((x, i) => [x, near.includes(look(x)) ? 1 : 0, seen(x), turn(i), early(x)]).sort((p, q) => p[1] - q[1] || p[4] - q[4] || p[2] - q[2] || p[3] - q[3])[0][0]; at.extra++; return { id, kind: 'normal', act: at.act };
  }

  // ── fights ───────────────────────────────────────────
  plan(e) {
    const b = this.enc(e), st = this.state[e.enc], r = cfg[e.mode || 'easy'], o = { hunt: true, pull: r.pull, rough: r.rough * (b.soft ? 0 : 1), lies: !!r.lies && !b.soft, tries: e.practice ? 0 : Math.min(st.tries, 3), time: b.time, first: b.first, ease: b.soft || 1, axis: b.fight.axis, rhythm: b.fight.rhythm, end: b.fight.end };
    const [plan, bored] = buildFight(b.fight, b.soft ? null : r, this.tricks, st.tries + st.turn); if (bored) this.remarks.push(BORED[bored]); return [plan, o];
  }
  // Beat a trick, or fall for it: the feed takes note.
  tried(names, won) { for (const n of names) { const t = this.tricks[n] = this.tricks[n] || { won: 0, lost: 0, rest: 0 }; if (won) t.won++; else { t.lost++; t.won = 0; t.rest = 0; } } }

  // The cute one peeking up is a real post: lose, and that's where you land.
  bait(i) { this.redecideAfter(i); if (this.entries[i + 1]) return; const u = copy(this.at); this.entries.push({ id: this.level.bait, kind: 'normal', bait: true, act: this.at.act, u, mode: this.mode, day: 7 - this.level.acts[Math.min(this.at.act, this.level.acts.length - 1)].today }); this.count++; }
  redecideAfter(i) { while (this.entries.length - 1 > i) { const e = this.entries[this.entries.length - 1]; if (e.glimpsed || e.kind === 'run' || e.type === 'chase' && e.live) break; this.entries.pop(); this.count--; this.at = e.u; } }

  // ── winning and losing ───────────────────────────────
  reveal(e, here) {
    if (!e.live) return; this.redecideAfter(here); e.live = false; e.revealed = true; if (e.practice) return; const b = this.enc(e);
    for (const o of this.entries) if (o.enc === e.enc) o.over = true; this.state[e.enc].result = 'revealed'; this.stats.reveals++; if (b.key) this.found[b.id] = true; if (b.fact && !this.notes.includes(b.id)) this.notes.push(b.id);
  }
  // how: 'walked' = you left without touching it (you can still turn round),
  //      'dragged' = the feed hauled you off; anything else = lost it
  lose(e, here, how) {
    if (!e.live) return; this.redecideAfter(here); e.live = false; e.lost = true; if (e.practice) return; const st = this.state[e.enc]; e.walked = how === 'walked'; st.turn++; st.tries++; e.walkTry = e.walked; this.stats.slips++; if (e.walked) st.walks = (st.walks || 0) + 1;
    if (this.enc(e).must || this.level.bridges.includes(e.enc)) { if (this.enc(e).must) this.at.wait.unshift({ id: e.enc, n: 1 }); return; }
    // Try and lose: three goes at the big ones. Just scroll past it: it asks once more, then leaves you alone.
    // (The story can't do without a few of these. They come back once more and SHOW you.)
    if (this.enc(e).show && !st.told) { st.told = 1; this.at.wait.push({ id: e.enc, n: this.level.retryGap - (e.walked ? 1 : 0) }); return; }
    if (e.told || st.tries >= this.goes(e.enc) || st.walks >= 2) st.result = 'missed'; else this.at.wait.push({ id: e.enc, n: this.level.retryGap - (e.walked ? 1 : 0) });   // (you'd already gone two posts by then)
  }
  // Arriving at post i: what have you walked away from? Normally that's anything two posts back. Right before
  // an act's big moment (or its end) it's the last one, so it comes back first and never treads on the ending.
  leftBehind(i) { this.ensure(i + 1); const n = this.entries[i + 1], b = n.enc && this.enc(n), eve = n.kind === 'card' || n.kind === 'finale' || !!b && b.must && n.live; return this.entries.filter((e, k) => e.live && !e.practice && (i - k >= 2 || eve && i - k === 1)); }
  // Out of strikes: a few of the feed's own posts, then back to the story.
  drag(e, here) { this.redecideAfter(here); if (e.live) this.lose(e, here, 'dragged'); this.at.junk = cfg.search.drift; }
  // Given up on training the feed for now.
  unsteer(e, here) { this.redecideAfter(here); const s = this.at.steer; if (!s) return; this.at.steer = null; const st = this.state[s.id]; st.tries++; st.turn++; this.stats.slips++; if (st.tries >= this.goes(s.id)) st.result = 'missed'; else this.at.wait.push({ id: s.id, n: this.level.retryGap }); }
  // Lost sight of the shadow halfway through a run.
  quit(e, here) {
    while (this.entries.length - 1 > here) { this.entries.pop(); this.count--; } const id = e.enc, st = this.state[id]; for (const o of this.entries) if (o.enc === id) { o.over = true; if (o.kind === 'secret' && o.live) { o.live = false; o.lost = true; } }
    this.at.run = null; this.at.wait = this.at.wait.filter(w => w.id !== id); st.tries++; st.turn++; this.stats.slips++; if (st.tries >= this.goes(id)) st.result = 'missed'; else this.at.wait.push({ id, n: this.level.retryGap });
  }
  // Death Wish: back to this act's card, everything in it hidden again
  // (what you've written down stays written down).
  restartAct(here) {
    const a = this.entries[here].act || 0; let i = here; while (i > 0 && !(this.entries[i].kind === 'card' && this.entries[i].act === a)) i--; this.falls++;
    for (const s of this.slots(a).flatMap(s => typeof s === 'string' ? [s] : Object.values(s))) if (s[0] === '!') { const st = this.state[s.slice(1)]; st.result = null; st.tries = 0; st.walks = 0; st.told = 0; st.turn++; }
    delete this.orders[a]; const type = this.entries.slice(0, i).reverse().find(e => e.kind === 'secret'); this.count -= this.entries.length - i; this.entries.length = i; this.at = { act: a, slot: -1, wait: [], type: type ? type.type : null, extra: this.at.extra, loop: 0, junk: 0, run: null, steer: null }; this.fresh(); return i;
  }

  // ── the end ──────────────────────────────────────────
  // p: what's been saved from earlier games. Clues from those count too (the clue page shows them), so the ending has to agree with it.
  // Once you've saved everybody, only this game's count, or you'd never see the other two endings again.
  has(id, p) { return !!(this.found[id] || p && !p.endings.true && p.found[id]); }
  // How many of the other one's clues you missed. (That's why you couldn't tell which hand was theirs.)
  gap(kind, p) { return this.keys.filter(b => b.thread !== kind && !this.has(b.id, p)).length; }
  ending(p) { const s = this.gap('juno', p), j = this.gap('shadow', p); if (!s && !j) return 'true'; return s === j ? this.lean() : s < j ? 'shadow' : 'juno'; }

  serialize(index) {
    let from = Math.max(0, index - 10); while (index > 0 && this.entries[index].kind === 'run') index--; if (index && this.entries[index + 1] && this.entries[index + 1].kind === 'run' && this.entries[index].kind !== 'run' && this.entries[index + 1].k === 0 && this.midRun) index++; from = Math.min(from, index);
    return { level: this.level.id, v: 3, index: index - from, entries: copy(this.entries.slice(from)), state: this.state, at: this.at, scores: this.algo.scores, stats: this.stats, only: this.only, found: this.found, count: this.count, mode: this.mode, strikes: this.strikes, low: this.low, falls: this.falls, hauls: this.hauls, run: this.run, orders: this.orders, tricks: this.tricks, notes: this.notes, born: this.born };
  }
  restore(s) {
    this.entries = copy(s.entries); Object.assign(this.state, copy(s.state)); this.at = copy(s.at); this.algo = new Algorithm(s.scores); this.stats = Object.assign({}, this.stats, s.stats); this.only = s.only || null; Object.assign(this.found, s.found);
    for (const k of ['count', 'mode', 'strikes', 'low', 'falls', 'hauls', 'run', 'born']) if (s[k] !== undefined) this[k] = s[k]; this.orders = copy(s.orders || {}); this.tricks = copy(s.tricks || {}); this.notes = (s.notes || []).slice();
  }
}
