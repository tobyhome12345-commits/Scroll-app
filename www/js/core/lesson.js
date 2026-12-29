// The searching tutorial (every mode but easy). One idea at a time, each
// taught by doing it, and nobody can fail it or get stuck in it.
//
// The level file lists steps. A step is one of
//   look:   ordinary posts to scroll through
//   beat:   a suspicious post to solve
//   strike: an ordinary post where a wrong guess is shown, for free
//   decoy:  something odd that isn't wrong
// Same shape as Feed and Story, so the game doesn't care. No screen in here.
import { Algorithm } from './algorithm.js';
import { cfg } from '../config.js';
import { dress } from './hunt.js';
import { again } from './again.js';

const copy = o => JSON.parse(JSON.stringify(o)), MAX = 4;

export class Lesson {
  // opts: {mode, learned: {skill: true}, practice / rest: only what's new, only: [beat ids]}
  constructor(level, posts, saved, opts = {}) {
    this.level = level; this.posts = posts; for (const id in posts) posts[id].id = id;
    this.mode = opts.mode || 'medium'; this.practice = !!opts.practice; this.learned = Object.assign({}, opts.learned); this.known = Object.assign({}, opts.learned); this.rest = !!opts.rest; this.only = opts.only || null;
    this.entries = []; this.count = 0; this.algo = new Algorithm(); this.stats = { reveals: 0, slips: 0, posts: 0, likes: 0, time: 0 }; this.worn = {};
    this.beats = level.beats.map(() => ({ tries: 0, result: null })); this.at = { step: 0, n: 0, fill: 0, pool: 0, shown: 0 }; this.demo = null; this.note = null; this.strikes = this.rules.strikes;
    if (saved) this.restore(saved);
    this.steps = this.pickSteps(); for (const b of this.level.beats) if (!this.steps.some(s => s.beat === b.id)) { const r = this.beats[this.beatAt(b.id)]; if (!r.result) r.result = b.extra ? 'extra' : 'known'; }
  }
  get rules() { return cfg[this.mode]; }
  get beat() { return this.beats.filter(b => b.result).length; }
  beatAt(id) { return this.level.beats.findIndex(b => b.id === id); }
  static steps(level, mode, learned, practice, whole) {
    const fits = level.steps.filter(s => !s.modes || s.modes.includes(mode));
    return practice ? fits.filter(s => s.teaches ? s.teaches.some(t => !learned[t]) : whole) : fits;
  }
  pickSteps() { const L = Lesson.steps(this.level, this.mode, this.known, this.practice || this.rest, this.rest); return this.only ? L.filter(s => this.only.includes(s.beat)) : L; }
  // Another mode, same lesson: only the extra post at the end changes.
  setMode(mode, here) { if (mode === this.mode || mode === 'easy') return; this.mode = mode; this.steps = this.pickSteps(); this.refill(); this.redecideAfter(here); }
  refill() { this.strikes = this.rules.strikes; }
  met() {}
  hunted(e) { return !!e.live; }
  get done() { return this.at.step >= this.steps.length; }

  def(e) { return this.level.beats[e.beat]; }
  post(e) {
    const p = this.posts[e.id]; if (e.kind !== 'secret') return p; const k = e.id + e.v; if (this.worn[k]) return this.worn[k];
    const b = this.def(e); return this.worn[k] = dress(p, { art: { fair: 1, flip: b.turn ? e.v % 2 : p.art.flip }, spots: b.spots });
  }
  plan(e) {
    const b = this.def(e), keep = p => !this.practice || !p.distraction || !this.known[p.distraction] || Array.isArray(p.distraction); let panic = b.panic.filter(keep); if (!panic.some(p => p.distraction) && panic.length < b.panic.length) panic = [{ time: 6, pull: 0.85 }];
    return [panic, { hunt: true, tries: Math.min(3, this.beats[e.beat].tries * 1.5), time: b.time, ease: b.ease || 1, pull: b.extra ? this.rules.pull : 1, rough: b.extra ? this.rules.rough * 0.6 : 0, lies: b.extra && !!this.rules.lies }];
  }

  ensure(i) { while (this.entries.length <= i) { const l = this.entries[this.entries.length - 1]; if (l && (l.kind === 'ending' || l.last)) return false; this.entries.push(this.decide()); } return true; }
  decide() { const u = copy(this.at), e = this.step(); e.u = u; e.mode = this.mode; this.count++; return e; }
  filler() { const P = this.level.pool, near = this.entries.slice(-6).map(e => e.id); for (let i = 0; i < P.length; i++) { const id = P[this.at.pool++ % P.length]; if (!near.includes(id)) return { id, kind: 'normal' }; } return { id: P[0], kind: 'normal' }; }
  step() {
    const at = this.at, prev = this.entries[this.entries.length - 1]; if (at.fill > 0) { at.fill--; return this.filler(); }
    const s = this.steps[at.step]; if (!s) return this.practice ? { id: 'card-0', kind: 'card', act: 0, last: true } : { id: this.level.ending.post, kind: 'ending' };
    if (s.look) { const n = at.n++, e = { id: s.look[n], kind: 'normal', tip: (s.tips || [])[n] || '' }; if (at.n >= s.look.length) { at.step++; at.n = 0; } return e; }
    if (prev && (prev.step !== undefined || prev.kind === 'secret') && !(this.practice && prev.ok)) return this.filler();   // never two lessons in a row
    at.shown++; if (s.beat) { const k = this.beatAt(s.beat), b = this.level.beats[k]; return { id: b.post, kind: 'secret', beat: k, live: true, v: at.shown, step: at.step }; }
    return { id: s.strike || s.decoy, kind: 'normal', step: at.step, does: s.strike ? 'strike' : 'decoy' };
  }
  redecideAfter(i) { while (this.entries.length - 1 > i) { const e = this.entries[this.entries.length - 1]; if (e.glimpsed) break; this.entries.pop(); this.count--; this.at = e.u; } }
  next(e, here) { this.redecideAfter(here); e.ok = true; if (e.step !== undefined && this.at.step === e.step) { this.learn(this.steps[e.step].teaches); this.at.step++; this.at.n = 0; } }
  learn(list) { for (const t of list || []) { this.learned[t] = true; if (this.onLearn) this.onLearn(t); } }

  reveal(e, here) { if (!e.live) return; e.live = false; e.revealed = true; if (e.practice) return; this.beats[e.beat].result = 'revealed'; this.stats.reveals++; for (const o of this.entries) if (o.live && o.beat === e.beat) o.practice = true; this.next(e, here); }
  wake(e, here) { return e.kind === 'secret' && !e.live && !e.revealed && again(this, e, here); }
  lose(e, here, how) {
    if (!e.live) return; e.walked = how === 'walked'; this.redecideAfter(here); e.live = false; e.lost = true; if (e.practice) return; const st = this.beats[e.beat]; st.tries++; this.stats.slips++;
    if (st.tries >= MAX && this.at.step === e.step) { st.result = 'missed'; this.at.step++; }
  }
  // Swiped on from a lesson that isn't a fight: a decoy left alone is a decoy understood.
  left(e, here) {
    if (e.step === undefined || e.ok || e.kind === 'secret' || this.at.step !== e.step) return ''; if (e.does === 'decoy') { this.next(e, here); return this.steps[e.step].left; }
    if (++this.at.n >= 3) this.next(e, here); return '';
  }
  bait(i) { const n = this.entries[i + 1], ids = this.level.baits; if (n && n.kind === 'normal') this.entries[i + 1] = Object.assign({}, n, { id: ids[i % ids.length], bait: true }); else if (!n) { const u = copy(this.at); this.entries.push({ id: ids[i % ids.length], kind: 'normal', bait: true, u, mode: this.mode }); this.count++; } }

  // ── guesses ──────────────────────────────────────────
  // Every wrong guess in here is free, but one of them shows what it would cost.
  free(e) { return e.does !== 'strike' || !!e.ok; }
  strike() { this.strikes--; return 1; }
  guessed(e, odd) { if (e.does === 'strike' && !e.ok && !this.demo) this.demo = { t: 0, e }; else if (e.does === 'decoy' && !e.ok) { e.held = true; } }
  // The demonstration: strikes run out one by one, and off you go.
  frame(dt, game, here) {
    const D = this.demo; if (!D) return; D.t += dt; if (D.off) return;
    if (this.strikes > 0) { if (D.t > 2.6) { D.t = 2.15; this.strikes--; game.showStrikes(true); game.struck(); } return; }
    if (D.t > (this.rules.strikes > 1 ? 3.6 : 4.4)) { D.off = true; this.redecideAfter(here); this.next(D.e, here); this.at.fill = cfg.search.drift; game.drift(true); }
  }
  // Nobody sees the strikes until the lesson about them.
  coy(e) { const k = this.steps.findIndex(s => s.strike); return k >= 0 && !this.demo && (this.at.step < k || this.at.step === k && e.does !== 'strike'); }
  // Tips move down out of the way when what you're after is near the top.
  tipLow(e, stay) { const b = e.kind === 'secret' && this.def(e); return !!b && !!b.low && stay.state !== 'panic'; }
  hauled(e) { this.demo = null; this.refill(); this.note = { e, t: 0 }; }

  // What to say right now. Short, and gone as soon as it's done.
  tip(e, secs, stay) {
    const s = e.step === undefined ? null : this.steps[e.step];
    if (this.note && this.note.e === e) return secs < 5 ? this.level.says.back : '';
    if (this.demo) return this.demo.off ? '' : this.demo.t < 2 && this.strikes > 0 && this.rules.strikes > 1 ? this.level.says.cost : this.level.says[this.mode === 'death' ? 'outDeath' : 'out'];
    if (!s) return e.tip && secs > 0.4 ? e.tip : '';
    if (e.does === 'strike') return e.ok ? '' : secs > cfg.search.hintOne ? s.hint : s.tip;
    if (e.does === 'decoy') return e.held ? s.held : s.tip;
    const b = this.def(e); if (stay.state === 'panic') return b.fight && stay.phaseT < 4.5 ? b.fight[stay.phase] || '' : ''; if (e.live && (stay.state === 'tension' || stay.state === 'warn')) return b.why || ''; if (!e.live || stay.state !== 'search') return '';
    // The last ones give no hints, unless it's got away from you or you're properly stuck.
    if (b.late) { const k = this.beats[e.beat].tries ? 0 : 30; return secs > cfg.search.hintTwo + k ? b.late[1] : secs > cfg.search.hintOne + k ? b.late[0] : b.tip && secs < 7 ? b.tip : ''; }
    return secs > cfg.search.hintTwo ? b.hints[1] : secs > cfg.search.hintOne ? b.hints[0] : b.tip || '';
  }

  serialize(index) { const from = Math.max(0, index - 8); return { level: this.level.id, v: 2, index: index - from, entries: copy(this.entries.slice(from)), beats: this.beats, at: this.at, stats: this.stats, scores: this.algo.scores, count: this.count, mode: this.mode, practice: this.practice, only: this.only, learned: this.learned, known: this.known, rest: this.rest }; }
  restore(s) { this.entries = copy(s.entries); this.beats = copy(s.beats); this.at = copy(s.at); this.stats = Object.assign({}, this.stats, s.stats); this.algo = new Algorithm(s.scores); this.count = s.count; this.mode = s.mode; this.practice = s.practice; this.only = s.only; this.learned = s.learned; this.known = s.known; this.rest = s.rest; this.refill(); }
}
