// The feed: an endless list of posts, decided one at a time.
// Reads a level file and the algorithm; knows nothing about the screen.
//
// A level has "beats" (its secrets, in order). Each beat is ONE suspicious
// post at a time. Reveal it and the level moves on. Miss it and it returns a
// few posts later wearing a different form.
import { Algorithm } from './algorithm.js';
import { Rng } from './rng.js';
import { again } from './again.js';

export class Feed {
  constructor(level, posts, saved) {
    this.level = level;
    this.posts = posts; for (const id in posts) posts[id].id = id;
    this.entries = [];
    this.beats = level.beats.map(() => ({ tries: 0, result: null }));
    this.beat = 0;
    this.gapLeft = 0;
    this.rng = new Rng(level.seed || 1);
    this.algo = new Algorithm();
    this.count = 0;
    this.seen = {};       // post id -> count when last shown
    this.stats = { reveals: 0, slips: 0, posts: 0, likes: 0, time: 0 };
    if (saved) this.restore(saved);
    else this.gapLeft = this.beatGap();
  }

  // The easy tutorial has no searching in it, so no strikes either.
  get mode() { return 'easy'; }
  get strikes() { return 0; }
  setMode() {} refill() {} met() {} hunted() { return false; }

  get done() { return this.beat >= this.level.beats.length; }
  get currentBeat() { return this.level.beats[this.beat] || null; }
  liveIndex() { return this.entries.findIndex(e => e.live && !e.practice); }
  post(entry) { return this.posts[entry.id]; }

  // Normal posts to wait before the next secret. Interest in the beat's tag
  // brings it sooner; ignoring it only delays it, never cancels it.
  beatGap(afterFail) {
    const b = this.currentBeat;
    if (!b) return this.level.ending.gap;
    const [lo, hi] = afterFail ? this.level.retryGap : b.gap;
    const s = this.algo.score(this.level.watchTag);
    if (s >= 2) return lo;
    if (s < 0) return hi;
    return Math.round((lo + hi) / 2);
  }

  // Make sure entry i exists.
  ensure(i) {
    while (this.entries.length <= i) {
      const last = this.entries[this.entries.length - 1];
      if (last && last.kind === 'ending') return false;
      this.entries.push(this.decide());
    }
    return true;
  }

  decide() {
    const n = this.count++;
    const intro = this.level.intro;
    let entry;
    if (n < intro.length) entry = { id: intro[n], kind: 'normal' };
    else if (this.gapLeft <= 0 && this.liveIndex() < 0) {
      if (this.done) entry = { id: this.level.ending.post, kind: 'ending' };
      else {
        const b = this.currentBeat, st = this.beats[this.beat];
        entry = { id: b.forms[st.tries % b.forms.length], kind: 'secret', beat: this.beat, live: true };
      }
    } else {
      const cost = this.liveIndex() < 0 ? 1 : 0; // waiting only counts once the last secret is settled
      this.gapLeft -= cost;
      const pool = this.level.pool.map(id => this.posts[id]);
      const p = this.algo.pick(pool, id => this.seen[id] === undefined ? undefined : n - this.seen[id], this.rng);
      entry = { id: p.id, kind: 'normal', cost };
    }
    if (n >= intro.length && entry.kind !== 'ending') { entry.why = this.algo.reason(this.posts[entry.id]); if (entry.why) entry.whyN = this.entries.filter(e => e.why).length; }
    entry.prevSeen = this.seen[entry.id];
    this.seen[entry.id] = n;
    return entry;
  }

  // Forget posts after index i that the player hasn't laid eyes on yet, so
  // they can be chosen again with fresh scores.
  redecideAfter(i) {
    while (this.entries.length - 1 > i) {
      const e = this.entries[this.entries.length - 1];
      if (e.glimpsed) break;
      this.entries.pop();
      this.count--;
      if (e.prevSeen === undefined) delete this.seen[e.id]; else this.seen[e.id] = e.prevSeen;
      this.gapLeft += e.cost || 0;
    }
  }

  reveal(entry, here) {
    if (!entry.live) return;
    this.redecideAfter(here);
    entry.live = false; entry.revealed = true;
    if (entry.practice) return;
    this.beats[entry.beat].result = 'revealed';
    this.stats.reveals++;
    this.algo.revealed(this.posts[entry.id].tags);
    this.algo.revealed([this.level.watchTag]);
    if (entry.beat !== this.beat) return;   // an old one you went back for
    this.beat++;
    this.skipResolved();
    this.gapLeft = this.beatGap();
  }
  wake(e, here) { return e.kind === 'secret' && !e.live && !e.revealed && again(this, e, here); }

  // The secret got away. Same secret, different disguise, soon.
  lose(entry, here, how) {
    if (!entry.live) return; entry.walked = how === 'walked';
    this.redecideAfter(here);
    entry.live = false; entry.lost = true;
    if (entry.practice) return;
    const st = this.beats[entry.beat];
    st.tries++;
    this.stats.slips++;
    if (entry.beat !== this.beat) { st.result = 'missed'; return; }
    if (st.tries >= this.level.maxTries) { st.result = 'missed'; this.beat++; this.skipResolved(); this.gapLeft = this.beatGap(); }
    else this.gapLeft = this.beatGap(true);
  }

  plan(e) { const b = this.level.beats[e.beat]; return [b.panic, { tries: e.practice ? 0 : this.beats[e.beat].tries, first: e.beat === 0 && this.beats[0].tries === 0, ease: b.ease || 1 }]; }
  // The cute one peeking up is a real post: lose, and that's where you land.
  bait(i) { const n = this.entries[i + 1], ids = this.level.baits; if (n && n.kind === 'normal') this.entries[i + 1] = Object.assign({}, n, { id: ids[Math.floor(this.rng.next() * ids.length)], why: null, bait: true }); }

  skipResolved() { while (this.beat < this.beats.length && this.beats[this.beat].result === 'revealed') this.beat++; }

  // Replay, but only for the secrets the feed managed to keep.
  static retryMissed(level, posts, old) {
    const f = new Feed(level, posts);
    f.beats = old.beats.map(b => b.result === 'revealed' ? b : { tries: 0, result: null });
    f.beat = 0; f.skipResolved();
    f.algo = new Algorithm(old.algo.scores);
    f.stats.reveals = f.beats.filter(b => b.result === 'revealed').length;
    f.gapLeft = f.beatGap();
    return f;
  }

  serialize(index) {
    const from = Math.max(0, index - 8);
    return {
      level: this.level.id, v: 2, index: index - from,
      entries: this.entries.slice(from, index + 1),
      beats: this.beats, beat: this.beat, gapLeft: this.gapAt(index),
      rng: this.rng.s, scores: this.algo.scores, count: this.count - (this.entries.length - 1 - index),
      seen: this.seen, stats: this.stats,
    };
  }
  gapAt(index) {
    let g = this.gapLeft;
    for (let i = this.entries.length - 1; i > index; i--) g += this.entries[i].cost || 0;
    return g;
  }
  restore(s) {
    this.entries = s.entries.map(e => Object.assign({}, e));
    this.beats = s.beats.map(b => Object.assign({}, b));
    this.beat = s.beat; this.gapLeft = s.gapLeft; this.count = s.count;
    this.rng = new Rng(1); this.rng.s = s.rng >>> 0;
    this.algo = new Algorithm(s.scores);
    this.seen = Object.assign({}, s.seen);
    this.stats = Object.assign({}, this.stats, s.stats);
  }
}
