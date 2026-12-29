// Things the tests share: the real data, imaginary players, imaginary thumbs.
import { readFileSync } from 'node:fs'; import assert from 'node:assert/strict';
import { Story } from '../../www/js/core/story.js'; import { Stay } from '../../www/js/core/stay.js'; import { Rng } from '../../www/js/core/rng.js'; import { inherit } from '../../www/js/core/posts.js';
const load = f => JSON.parse(readFileSync(new URL('../../www/data/' + f, import.meta.url)));
export const posts = inherit(load('posts.json')), hunts = load('hunts.json'), level = Object.assign(load('levels/next-week.json'), hunts), MODES = ['easy', 'medium', 'hard', 'death'];
export const tell = (opts, saved) => new Story(level, structuredClone(posts), saved, Object.assign({ born: 1.7e12 }, opts));

// Plays the whole thing on paper.  o.win(id, tries, e) → solved it?   o.how(id) → how they lose   o.like(tag)   o.from
export function live(F, o = {}, each) {
  const win = o.win || (() => true), like = o.like || (() => false); let i = o.from || 0;
  for (let n = 0; n < 700; n++, i++) {
    F.ensure(i); const e = F.entries[i], p = F.posts[e.id]; if (each) { const r = each(F, e, i); if (r) return r; } if (e.kind === 'finale') return i; if (e.kind === 'card') continue; assert.ok(p, 'no post called ' + e.id); F.ensure(i + 1); if (e.kind !== 'secret') e.glimpsed = false;
    if (e.kind === 'secret' && e.live) { const b = F.enc(e), ok = win(e.enc, F.state[e.enc].tries, e); if (ok) F.reveal(e, i); else if (e.mode === 'death' && b.must && o.fall !== false && F.rules.strikes && F.falls < 2 && F.strike() <= 0) { i = F.restartAct(i) - 1; } else F.lose(e, i, o.how ? o.how(e.enc) : 'lost it'); }
    else if (e.kind === 'run' && e.k === 0 && !win(e.enc, F.state[e.enc].tries, e)) { F.quit(e, i); }
    else if (e.kind === 'steer') { const w = F.enc(e).want, anti = F.enc(e).twist === 'stop'; if (!win(e.enc, F.state[e.enc].tries, e)) { if (e.n > 9) F.unsteer(e, i); } else if ((e.topic === w) !== anti || anti) F.steer(e, 1, i); }
    else F.algo.left(p.tags, p.tags.some(like) ? 8 : 2);
  }
  assert.fail('never reached the last post');
}
// One tug of war on paper. finger(t, stay) → {x, y} of the finger, or null for "let go".
export function duel(plan, opts, finger, seed = 1) {
  let out = null; const st = new Stay({ tension() {}, warn() {}, panic() {}, distraction() {}, survived() { out = 'won'; }, revealed() {}, lost(h) { out = h; }, reset() {}, lull() {}, fade() {} });
  st.arrive({ live: true, id: 'x' }, plan, Object.assign({}, opts, { rng: new Rng(seed) })); st.accuse(); let held = false, t = 0; const side = opts.axis === 'x';
  while (!out && t < 120) { t += 1 / 60; const p = st.state === 'panic' ? finger(t, st) : null; if (st.state === 'panic') { if (p && !held) { st.press(p.y, p.x); held = true; } else if (!p && held) { st.lift(0, 0); held = false; } } st.update(1 / 60, { down: !!p, y: p ? p.y : 0, x: p ? p.x : 0 }, false); }
  return { out: out || 'stuck', t };
}
// A person: sees things late, has slow hands, runs out of screen.
export const human = (lag, speed, side) => { let a = 0.5, b = 0.5, gap = 0, dir1 = 1, seen = []; return (t, st) => {
  const get = k => (st.dis || []).reduce((m, q) => Math.max(m, q[k] || 0), 0); seen.push([st.fight.y, st.fight.dir, get('grip'), get('lids')]); const [f, dir, grip, lids] = seen[Math.max(0, seen.length - 1 - Math.round(lag * 60))], out = () => side ? { x: a, y: b } : { y: a, x: b };
  if (gap > 0) { gap -= 1 / 60; return null; } if (grip > 0.55) { gap = 0.14; seen = []; return null; } if (lids > 0.3) { b += dir1 * speed * 0.9 / 60; if (b > 0.62 || b < 0.38) dir1 = -Math.sign(b - 0.5); }
  if (f > 0.08) a += dir * speed / 60; if (a > 0.92 || a < 0.08) { a = dir > 0 ? 0.4 : 0.6; gap = 0.16; return null; } return out(); }; };
export const PEOPLE = { quick: [0.2, 1.1], average: [0.28, 0.9], slow: [0.45, 0.6] };
