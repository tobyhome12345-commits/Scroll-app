// A scripted level: acts, two story threads, posts that come back when they
// get away, and a last post you can only beat by letting go.
// Same shape as Feed (entries, ensure, reveal, lose…), so the game doesn't
// care which one it's showing. Knows nothing about the screen.
import { Algorithm } from './algorithm.js';

const copy = o => JSON.parse(JSON.stringify(o));
export const trick = plan => [...new Set(plan.flatMap(p => [].concat(p.distraction || [])))].sort().join('+') || 'none';

export class Story {
  // opts: {act, found:{keyId:true}, only:[keyIds]}  only = just go back for these
  constructor(level, posts, saved, opts = {}) {
    this.level = level; this.posts = posts; for (const id in posts) posts[id].id = id;
    this.beatOf = {}; level.beats.forEach((b, i) => this.beatOf[b.id] = i);
    this.entries = []; this.count = 0; this.algo = new Algorithm(); this.found = Object.assign({}, opts.found); this.only = opts.only || null;
    this.beats = level.beats.map(() => ({ tries: 0, result: null })); this.lost = 0; this.won = false;
    this.stats = { reveals: 0, slips: 0, posts: 0, likes: 0, time: 0 };
    this.at = { act: this.nextAct((opts.act || 0) - 1), slot: -1, wait: [], day: 0, last: null, lastBeat: -1, extra: 0, loop: 0 };
    if (saved) this.restore(saved);
  }
  get story() { return true; }
  get act() { return this.at.act; }
  get keys() { return this.level.beats.filter(b => b.key); }
  get missed() { return this.keys.filter(b => !this.found[b.id]); }
  get done() { return this.won; }
  post(e) { return this.posts[e.id]; }

  // Which thread is the player more interested in right now?
  lean() {
    const s = this.algo.score('shadow'), j = this.algo.score('juno');
    if (Math.abs(s - j) > 0.05) return s > j ? 'shadow' : 'juno';
    return this.at.act % 2 ? 'juno' : 'shadow';
  }

  ensure(i) { while (this.entries.length <= i) this.entries.push(this.decide()); return true; }
  decide() { const u = copy(this.at), e = this.step(); e.u = u; this.count++; return e; }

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
    return { id: b.forms[tries % b.forms.length], kind: 'secret', beat, live: true, plan: k, day: at.day, act: at.act };
  }
  // Breathers while something is on its way back. First a few new ones, then
  // the feed starts repeating itself (and says so).
  filler(prev) {
    const at = this.at, X = this.level.extras; at.wait.forEach(w => w.n--); let id, again = false; const n = at.extra++;
    if (n < X.length) id = X[n]; else { const seen = [...new Set(this.entries.filter(e => e.kind === 'normal' && !e.bait).map(e => e.id))], near = this.entries.slice(-5).map(e => e.id), pool = seen.concat(X).filter(p => !near.includes(p)); id = pool.length ? pool[(n * 7) % pool.length] : X[n % X.length]; again = true; }
    return { id, kind: 'normal', day: at.day, act: at.act, again };
  }
  // How to play an entry's panic.
  plan(e) { const b = this.level.beats[e.beat], st = this.beats[e.beat]; return [b.panics[e.plan || 0], { tries: e.practice ? 0 : st.tries, time: b.time, first: false, ease: 1 }]; }

  // The cute one peeking up is a real post: lose, and that's where you land.
  bait(i) { this.redecideAfter(i); const n = this.entries[i + 1]; if (n) return; const u = copy(this.at); this.entries.push({ id: this.level.bait, kind: 'normal', bait: true, day: this.at.day, act: this.at.act, u }); this.count++; }

  redecideAfter(i) { while (this.entries.length - 1 > i) { const e = this.entries[this.entries.length - 1]; if (e.glimpsed) break; this.entries.pop(); this.count--; this.at = e.u; } }
  reveal(e, here) {
    if (!e.live) return; this.redecideAfter(here); e.live = false; e.revealed = true; if (e.practice) return;
    const b = this.level.beats[e.beat]; this.beats[e.beat].result = 'revealed'; this.stats.reveals++; if (b.key) this.found[b.id] = true;   // (only staying and liking steer the feed: everyone meets both threads' big posts)
  }
  lose(e, here) {
    if (!e.live) return; this.redecideAfter(here); e.live = false; e.lost = true; if (e.practice) return;
    const st = this.beats[e.beat]; st.tries++; this.stats.slips++;
    if (st.tries >= this.level.maxTries) st.result = 'missed'; else this.at.wait.push({ beat: e.beat, n: this.level.retryGap });
  }
  // Which of the three endings has the player earned?
  ending() {
    const n = t => this.keys.filter(b => b.thread === t && this.found[b.id]).length, s = n('shadow'), j = n('juno');
    if (!this.missed.length) return 'true'; return s === j ? this.lean() : s > j ? 'shadow' : 'juno';
  }
  serialize(index) {
    const from = Math.max(0, index - 12);
    return { level: this.level.id, v: 2, index: index - from, entries: copy(this.entries.slice(from)), beats: this.beats, at: this.at, scores: this.algo.scores, stats: this.stats, only: this.only, found: this.found, count: this.count };
  }
  restore(s) {
    this.entries = copy(s.entries); this.beats = copy(s.beats); this.at = copy(s.at); this.algo = new Algorithm(s.scores); this.stats = Object.assign({}, this.stats, s.stats); this.only = s.only || null; Object.assign(this.found, s.found); this.count = s.count;
  }
}
