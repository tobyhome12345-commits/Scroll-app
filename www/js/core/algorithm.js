// THE FEED WATCHES BACK.
// Pure logic: no screen, no sound, no timers. Tell it what the player did,
// ask it what to show next. That's all.
import { cfg } from '../config.js';

const MIN = -4, MAX = 6;
const SIGNAL = 1.2; // a tag needs this much score before the feed admits it noticed

export class Algorithm {
  constructor(scores = {}) { this.scores = Object.assign({}, scores); }

  score(tag) { return this.scores[tag] || 0; }

  add(tags, amount) {
    for (const t of tags || []) {
      this.scores[t] = Math.round(Math.min(MAX, Math.max(MIN, this.score(t) + amount)) * 100) / 100;
    }
  }

  // ── what the player did ──────────────────────────────
  left(tags, seconds, liked) {
    const w = cfg.watch;
    if (seconds < w.fastSwipe && !liked) this.add(tags, w.skipScore);
    else if (seconds > w.lingerStart) this.add(tags, Math.min(w.lingerCap, (seconds - w.lingerStart) * w.lingerRate));
  }
  liked(tags)    { this.add(tags, cfg.watch.likeScore); }
  unliked(tags)  { this.add(tags, -cfg.watch.likeScore); }
  revealed(tags) { this.add(tags, cfg.watch.revealScore); }

  // ── what comes next ──────────────────────────────────
  interest(post) {
    const tags = post.tags || [];
    if (!tags.length) return 0;
    let love = 0, hate = 0, sum = 0;
    for (const t of tags) { const s = this.score(t); sum += s; love = Math.max(love, s); hate = Math.min(hate, s); }
    return (love + hate) * 0.7 + (sum / tags.length) * 0.3; // one strong feeling beats three lukewarm ones
  }

  // seen: Map/obj id -> how many posts ago it was last shown (undefined = never)
  weight(post, ago) {
    let w = Math.exp(this.interest(post) * cfg.watch.pickBias);
    if (ago !== undefined) w *= ago < 5 ? 0 : ago < 9 ? 0.04 : 0.25;
    return w;
  }

  pick(posts, ago, rng) {
    const ws = posts.map(p => this.weight(p, ago(p.id)));
    const total = ws.reduce((a, b) => a + b, 0);
    if (!(total > 0)) return posts[Math.floor(rng.next() * posts.length)];
    let r = rng.next() * total;
    for (let i = 0; i < posts.length; i++) { r -= ws[i]; if (r < 0) return posts[i]; }
    return posts[posts.length - 1];
  }

  // Which tag (if any) made the feed choose this post.
  reason(post) {
    let best = null, s = SIGNAL;
    for (const t of post.tags || []) if (this.score(t) >= s && (best === null || this.score(t) > s)) { best = t; s = this.score(t); }
    return best;
  }
  top(n = 3) {
    return Object.entries(this.scores).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, n);
  }
}
