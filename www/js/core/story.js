// A scripted level: acts, two story threads, posts that come back when they
// get away, and a last post you can only beat by letting go.
// Same shape as Feed (entries, ensure, reveal, lose…), so the game doesn't
// care which one it's showing. Knows nothing about the screen.
import { Algorithm } from './algorithm.js';
import { cfg, rank, MODES } from '../config.js';
import { dress, harden } from './hunt.js';
import { again } from './again.js';

const copy = o => JSON.parse(JSON.stringify(o));
export const trick = plan => [...new Set(plan.flatMap(p => [].concat(p.distraction || [])))].sort().join('+') || 'none';

export class Story {
  // opts: {act, found:{keyId:true}, only:[keyIds], mode}  only = just go back for these
  constructor(level, posts, saved, opts = {}) {
    this.level = level; this.posts = posts; for (const id in posts) posts[id].id = id;
    this.beatOf = {}; level.beats.forEach((b, i) => this.beatOf[b.id] = i);
    this.entries = []; this.count = 0; this.algo = new Algorithm(); this.found = Object.assign({}, opts.found); this.only = opts.only || null;
    this.beats = level.beats.map(() => ({ tries: 0, turn: 0, result: null })); this.lost = 0; this.won = false;
    this.mode = opts.mode || 'easy'; this.strikes = this.rules.strikes; this.low = 9; this.falls = 0; this.hauls = 0; this.worn = {};
    this.stats = { reveals: 0, slips: 0, posts: 0, likes: 0, time: 0 };
    this.at = { act: this.nextAct((opts.act || 0) - 1), slot: -1, wait: [], day: 0, last: null, lastBeat: -1, extra: 0, loop: 0 };
    if (saved) this.restore(saved);
  }
  get story() { return true; }
  get act() { return this.at.act; }
  get keys() { return this.level.beats.filter(b => b.key); }
  get missed() { return this.keys.filter(b => !this.found[b.id]); }
  get done() { return this.won; }
  get rules() { return cfg[this.mode]; }
  // Change difficulty. Nothing is lost, and it starts with the next post.
  // (Used strikes stay used: switching isn't a way to get them back.)
  setMode(mode, here) {
    if (mode === this.mode) return; const was = this.rules.strikes, used = Math.max(0, was - this.strikes); this.mode = mode; const n = this.rules.strikes;
    this.strikes = n && was ? Math.max(1, n - used) : n; this.redecideAfter(here);
  }
  strike() { this.strikes = Math.max(0, this.strikes - 1); return this.strikes; }
  // A new act starts with every strike. Running out gives you fewer each time,
  // so pressing everything in sight only works for so long.
  refill() { const n = this.rules.strikes; this.strikes = Math.min(n, Math.max(Math.ceil(n / 3), n - this.hauls * cfg.search.fewer)); }
  fresh() { this.hauls = 0; this.refill(); }
  // Which modes were really played: the easiest one a secret was met on counts.
  met(e) { if (e.kind === 'secret' && !e.practice) this.low = Math.min(this.low, rank(e.mode)); }
  get played() { return MODES[this.low > 3 ? rank(this.mode) : this.low].id; }

  // What a post looks like on this mode.
  post(e) {
    const p = this.posts[e.id]; if (!p || !e.mode || e.mode === 'easy') return p;
    if (this.gone(e)) return this.empty(e);
    const key = e.mode + e.id + (e.beat === undefined || e.bait ? '' : '*' + (e.v || 0)); if (this.worn[key]) return this.worn[key];
    if (e.kind === 'secret') { const b = this.level.beats[e.beat], L = (this.level.hunts || {})[b.id]; if (L) { const base = this.posts[b.forms[0]], v = L[e.mode][(e.v || 0) % L[e.mode].length]; return this.worn[key] = dress(base, L.all, v); } return p; }
    const k = (this.level.looks || {})[e.id]; if (!k) return p; const d = cfg[e.mode].decoys; return this.worn[key] = dress(p, k.all, d > 0 && k.hard, d > 1 && k.death);
  }
  hunted(e) { return !!e.live && !!e.mode && e.mode !== 'easy'; }
  // Searching modes: once it's beaten you (or the strikes ran out), what was wrong
  // isn't in that post any more. It comes back later, hiding somewhere else.
  gone(e) { return e.kind === 'secret' && !!e.lost && !e.live && !!e.mode && e.mode !== 'easy'; }
  empty(e) {
    const back = !this.beats[e.beat].result, key = 'gone' + back + e.id; if (this.worn[key]) return this.worn[key]; const b = this.level.beats[e.beat], L = (this.level.hunts || {})[b.id];
    return this.worn[key] = dress(this.posts[b.forms[0]], L && L.all, { free: back ? 'it’s gone. it’ll be back' : 'it’s not here any more' });
  }
  // Back for another look. Easy: it always wakes up. Searching: only if you'd just walked past it.
  wake(e, here) {
    if (e.kind !== 'secret' || e.live || e.revealed) return false; const st = this.beats[e.beat]; if (e.mode && e.mode !== 'easy' && (!e.walked || st.result === 'revealed')) return false;
    again(this, e, here); if (e.practice) return true; this.at.wait = this.at.wait.filter(w => w.beat !== e.beat); if (st.result === 'missed') st.result = null; return true;
  }

  // Which thread is the player more interested in right now?
  lean() {
    const s = this.algo.score('shadow'), j = this.algo.score('juno');
    if (Math.abs(s - j) > 0.05) return s > j ? 'shadow' : 'juno';
    return this.at.act % 2 ? 'juno' : 'shadow';
  }

  ensure(i) { while (this.entries.length <= i) this.entries.push(this.decide()); return true; }
  decide() { const u = copy(this.at), e = this.step(); e.u = u; e.mode = this.mode; this.count++; return e; }

  // Slots of an act, minus the ones there's no need to see again.
  slots(a) {
    const all = this.level.acts[a].slots; if (!this.only) return all;
    const want = all.map(s => typeof s === 'string' && s[0] === '!' && this.only.includes(s.slice(1))), last = a === this.level.acts.length - 1;
    return all.filter((s, i) => want[i] || (typeof s === 'string' && s[0] !== '!' && (want[i + 1] || want[i + 2] || (last && i >= all.length - 3))));
  }
  nextAct(a) { do a++; while (this.only && a < this.level.acts.length - 1 && !this.slots(a).length); return a; }

  step() {
    const at = this.at, acts = this.level.acts, prev = this.entries[this.entries.length - 1], after = prev && prev.kind === 'secret';
    for (;;) {
      if (at.act >= acts.length) { const n = at.loop++; const A = this.level.finale.again; return { id: this.level.finale.post, kind: 'finale', loop: n, day: 0, act: acts.length - 1, caption: A[Math.min(n, A.length - 1)] }; }
      const act = acts[at.act], slots = this.slots(at.act);
      if (at.slot < 0) { at.slot = 0; at.day = act.days[0]; return { id: 'card-' + at.act, kind: 'card', act: at.act, day: at.day }; }
      const more = slots.slice(at.slot).some(s => (typeof s !== 'string' || s[0] === '!') && !this.solved(s));
      // Something that got away comes back, but never straight after itself.
      if (!after) {
        const k = at.wait.findIndex(w => w.n <= 0 && (w.beat !== at.lastBeat || !(more || at.wait.length > 1)));
        if (k >= 0) return this.secret(at.wait.splice(k, 1)[0].beat);
      }
      let s = slots[at.slot];
      if (s !== undefined) {
        let why = null; if (typeof s !== 'string') { const t = this.lean(), b = s[t][0] === '!' ? this.beatOf[s[t].slice(1)] : -1; if (this.algo.score(t) >= 1) why = this.level.threads[t].why; s = s[t]; if (b >= 0 && this.beats[b].result) { at.slot++; continue; } }
        if (s[0] === '!') {
          if (this.beats[this.beatOf[s.slice(1)]].result === 'revealed') { at.slot++; continue; }
          if (after) return this.filler(prev);          // two in a row is one too many
          at.day = act.days[act.slots.indexOf(slots[at.slot])]; at.slot++; const e = this.secret(this.beatOf[s.slice(1)]); if (why) e.why = why; return e;
        }
        at.day = act.days[act.slots.indexOf(slots[at.slot])]; at.slot++; at.wait.forEach(w => w.n--);
        const e = { id: s, kind: 'normal', day: at.day, act: at.act }; if (why) e.why = why; return e;
      }
      if (at.wait.length) return this.filler(prev);
      at.act = this.nextAct(at.act); at.slot = -1;
    }
  }
  solved(s) { const id = typeof s === 'string' ? s : s[this.lean()]; return id[0] === '!' && this.beats[this.beatOf[id.slice(1)]].result === 'revealed'; }
  secret(beat) {
    const at = this.at, b = this.level.beats[beat], tries = this.beats[beat].tries;
    // Never the same trick twice running.
    let k = tries % b.panics.length; for (let i = 0; i < b.panics.length && trick(b.panics[k]) === at.last; i++) k = (k + 1) % b.panics.length;
    at.last = trick(b.panics[k]); at.lastBeat = beat;
    return { id: b.forms[tries % b.forms.length], kind: 'secret', beat, live: true, plan: k, v: this.beats[beat].turn, day: at.day, act: at.act };
  }
  // Breathers while something is on its way back. First a few new ones, then
  // the feed starts repeating itself (and says so).
  filler(prev) {
    const at = this.at, X = this.level.extras; at.wait.forEach(w => w.n--); let id, again = false; const n = at.extra++;
    if (n < X.length) id = X[n]; else { const seen = [...new Set(this.entries.filter(e => e.kind === 'normal' && !e.bait).map(e => e.id))], near = this.entries.slice(-5).map(e => e.id), pool = seen.concat(X).filter(p => !near.includes(p)); id = pool.length ? pool[(n * 7) % pool.length] : X[n % X.length]; again = true; }
    return { id, kind: 'normal', day: at.day, act: at.act, again };
  }
  // How to play an entry's panic.
  plan(e) {
    const b = this.level.beats[e.beat], st = this.beats[e.beat], k = e.plan || 0, r = cfg[e.mode || 'easy'], hunt = this.hunted(e), o = { tries: e.practice ? 0 : Math.min(st.tries, 2), time: b.time, first: false, ease: 1 };
    if (hunt) Object.assign(o, { hunt: true, pull: r.pull, rough: r.rough, lies: !!r.lies }); else o.tries = e.practice ? 0 : st.tries;
    return [hunt ? harden(b.panics[k], r, b.panics[(k + 1) % b.panics.length], e.beat) : b.panics[k], o];
  }

  // The cute one peeking up is a real post: lose, and that's where you land.
  bait(i) { this.redecideAfter(i); const n = this.entries[i + 1]; if (n) return; const u = copy(this.at); this.entries.push({ id: this.level.bait, kind: 'normal', bait: true, day: this.at.day, act: this.at.act, u }); this.count++; }

  redecideAfter(i) { while (this.entries.length - 1 > i) { const e = this.entries[this.entries.length - 1]; if (e.glimpsed) break; this.entries.pop(); this.count--; this.at = e.u; } }
  reveal(e, here) {
    if (!e.live) return; this.redecideAfter(here); e.live = false; e.revealed = true; if (e.practice) return;
    const b = this.level.beats[e.beat]; this.beats[e.beat].result = 'revealed'; this.stats.reveals++; if (b.key) this.found[b.id] = true;   // (only staying and liking steer the feed: everyone meets both threads' big posts)
  }
  // (how = 'dragged': the feed hauled you past it, so it doesn't count as a try.
  //  'walked': you never touched it, so you can still turn round.)
  lose(e, here, how) {
    if (!e.live) return; this.redecideAfter(here); e.live = false; e.lost = true; if (e.practice) return;
    e.walked = how === 'walked'; const st = this.beats[e.beat]; st.turn = (st.turn || 0) + 1; if (how !== 'dragged') st.tries++; this.stats.slips++;
    if (st.tries >= this.level.maxTries) st.result = 'missed'; else this.at.wait.push({ beat: e.beat, n: this.level.retryGap });
  }
  // Death wish: back to the first card of this act, with everything in it hidden again
  // (key posts you'd already found still count towards the ending).
  // Returns the place in the feed where the act starts.
  restartAct(here) {
    const a = this.entries[here].act || 0, day = this.level.acts[a].days[0]; let i = here; while (i > 0 && !(this.entries[i].kind === 'card' && this.entries[i].act === a)) i--;
    for (const s of this.level.acts[a].slots.flatMap(s => typeof s === 'string' ? [s] : Object.values(s))) if (s[0] === '!') { const k = this.beatOf[s.slice(1)], st = this.beats[k]; if (this.only && !this.only.includes(s.slice(1))) continue; st.result = null; st.tries = 0; st.turn = (st.turn || 0) + 1; }
    this.count -= this.entries.length - i; this.entries.length = i; this.at = { act: a, slot: -1, wait: [], day, last: null, lastBeat: -1, extra: this.at.extra, loop: 0 }; this.falls++; this.fresh(); return i;
  }
  // Which of the three endings has the player earned?
  ending() {
    const n = t => this.keys.filter(b => b.thread === t && this.found[b.id]).length, s = n('shadow'), j = n('juno');
    if (!this.missed.length) return 'true'; return s === j ? this.lean() : s > j ? 'shadow' : 'juno';
  }
  serialize(index) {
    const from = Math.max(0, index - 12);
    return { level: this.level.id, v: 2, index: index - from, entries: copy(this.entries.slice(from)), beats: this.beats, at: this.at, scores: this.algo.scores, stats: this.stats, only: this.only, found: this.found, count: this.count, mode: this.mode, strikes: this.strikes, low: this.low, falls: this.falls, hauls: this.hauls };
  }
  restore(s) {
    this.entries = copy(s.entries); this.beats = copy(s.beats); this.at = copy(s.at); this.algo = new Algorithm(s.scores); this.stats = Object.assign({}, this.stats, s.stats); this.only = s.only || null; Object.assign(this.found, s.found); this.count = s.count;
    if (s.mode) { this.mode = s.mode; this.strikes = s.strikes; this.low = s.low; this.falls = s.falls || 0; this.hauls = s.hauls || 0; }
  }
}
