// Finding the wrong detail: hiding places, strikes, losing, and the lesson that teaches it.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { cfg } from '../../www/js/config.js'; import { hit, near, dress } from '../../www/js/core/hunt.js'; import { Story } from '../../www/js/core/story.js'; import { Lesson } from '../../www/js/core/lesson.js'; import { inherit } from '../../www/js/core/posts.js';
const load = f => JSON.parse(readFileSync(new URL('../../www/data/' + f, import.meta.url)));
const posts = inherit(load('posts.json')), story = load('levels/next-week.json'), find = load('levels/tutorial-find.json'), H = load('hunts.json'), MODES = ['medium', 'hard', 'death'];
const full = Object.assign({}, story, { hunts: H.hunts, looks: H.looks }), tell = (mode, o = {}) => new Story(full, structuredClone(posts), null, Object.assign({ mode }, o));
const each = fn => { for (const [id, b] of Object.entries(H.hunts)) for (const m of MODES) (b[m] || []).forEach((v, i) => fn(v, `${id} ${m} ${i}`, id, m)); };

test('every suspicious post has at least two versions of its own on every mode', () => {
  for (const b of story.beats) for (const m of MODES) { const L = (H.hunts[b.id] || {})[m] || []; assert.ok(L.length >= 2, `${b.id} ${m}`); assert.equal(new Set(L.map(v => (v.art.odd || '') + v.caption)).size, L.length, `${b.id} ${m} repeats itself`); }
  for (const id in H.hunts) { const odds = MODES.flatMap(m => H.hunts[id][m].map(v => v.art.odd).filter(Boolean)); assert.equal(new Set(odds).size, odds.length, id + ' hides the same thing on two modes'); }
});
test('every hiding place is on the picture, clear of the buttons, and big enough for a thumb', () => {
  each((v, n) => { assert.ok(v.why, n); assert.ok(v.spots.length, n); for (const s of v.spots) { const [x, y] = s; assert.ok(x > 20 && x < 380 && y > 60 && y < 740, `${n} at ${x},${y}`); assert.ok(hit(v.spots, x, y), n); for (let a = 0; a < 6.3; a += 0.4) assert.ok(hit(v.spots, x + Math.cos(a) * cfg.search.least, y + Math.sin(a) * cfg.search.least), n + ' is too fiddly'); } });
});
test('no hiding place is so big that guessing works', () => { each((v, n) => { let q = 0, all = 0; for (let x = 4; x < 400; x += 8) for (let y = 70; y < 760; y += 8) { all++; if (hit(v.spots, x, y)) q++; } assert.ok(q / all < 0.22, `${n}: ${(q / all * 100).toFixed(0)}% of the picture counts`); }); });
test('there is no pattern in where things are hidden', () => {
  for (const m of MODES) { const box = {}; let n = 0; each((v, _, id, mode) => { if (mode !== m) return; const [x, y] = v.spots[0], k = (x < 200 ? 'left ' : 'right ') + (y < 310 ? 'top' : y < 530 ? 'middle' : 'bottom'); box[k] = (box[k] || 0) + 1; n++; }); assert.equal(Object.keys(box).length, 6, `${m}: ${JSON.stringify(box)}`); assert.ok(Math.max(...Object.values(box)) / n < 0.36, `${m}: ${JSON.stringify(box)}`); }
});
test('innocent posts never have a hiding place, and never sit where the truth would be', () => { for (const [id, L] of Object.entries(H.looks)) for (const k in L) { assert.ok(!L[k].spots, id); for (const o of L[k].odd || []) assert.ok(o.at.length === 3 && o.say, id); assert.ok(!(L[k].art || {}).odd, id); } });
test('strikes: 5, 3 and 1. Fewer come back every time you run out, all of them come back in a new act', () => {
  assert.deepEqual(MODES.map(m => cfg[m].strikes), [5, 3, 1]); assert.equal(cfg.easy.strikes, 0);
  for (const m of MODES) { const f = tell(m), n = cfg[m].strikes; let was = n; for (let h = 0; h < 8; h++) { while (f.strike() > 0); f.hauls++; f.refill(); assert.ok(f.strikes >= 1 && f.strikes <= was, m); was = f.strikes; } f.fresh(); assert.equal(f.strikes, n, m); }
});
test('changing mode mid-level keeps your place and doesn’t hand back used strikes', () => {
  const f = tell('medium'); f.ensure(6); const at = f.at.act, ids = f.entries.slice(0, 5).map(e => e.id); f.strike(); f.strike(); f.setMode('hard', 4); assert.equal(f.strikes, 1); assert.equal(f.act, at); assert.deepEqual(f.entries.slice(0, 5).map(e => e.id), ids); f.ensure(8); assert.equal(f.entries[6].mode, 'hard'); assert.equal(f.entries[2].mode, 'medium'); f.setMode('easy', 6); assert.equal(f.strikes, 0); f.setMode('death', 6); assert.equal(f.strikes, 1);
});
function live(f, win) { for (let i = 0; i < 500; i++) { f.ensure(i); f.ensure(i + 1); const e = f.entries[i]; e.glimpsed = true; if (e.kind === 'finale') return f.ending(); if (e.live) win(story.beats[e.beat].id) ? f.reveal(e, i) : f.lose(e, i); } assert.fail('stuck'); }
test('all three endings can be reached on every mode', () => { const S = ['stop', 'moons', 'flats', 'bed'], J = ['kitchen', 'mirror', 'wall', 'note']; for (const m of ['easy', ...MODES]) { assert.equal(live(tell(m), () => true), 'true', m); assert.equal(live(tell(m), b => !J.includes(b)), 'shadow', m); assert.equal(live(tell(m), b => !S.includes(b)), 'juno', m); } });
test('a missed post comes back hiding something else', () => { for (const m of MODES) { const f = tell(m), seen = {}; for (let i = 0; i < 60; i++) { f.ensure(i + 1); const e = f.entries[i]; if (e.kind === 'finale') break; if (!e.live) continue; const p = f.post(e), k = (p.art.odd || '') + p.caption; assert.notEqual(seen[e.beat], k, `${m} ${e.id}`); seen[e.beat] = k; f.lose(e, i); } } });

// ── the lesson ──
// solve(tries) says whether they win that fight; everything else they just swipe past.
const walk = (mode, solve, opts = {}) => { const f = new Lesson(find, structuredClone(posts), null, Object.assign({ mode }, opts)); for (let i = 0; i < 200; i++) { f.ensure(i); f.ensure(i + 1); const e = f.entries[i]; e.glimpsed = true; if (e.kind === 'ending' || e.last) return { n: i + 1, f }; if (e.live) solve(f.beats[e.beat].tries) ? f.reveal(e, i) : f.lose(e, i); else f.left(e, i); } assert.fail(`${mode}: the lesson never ended`); };
test('the lesson teaches things in order, one at a time, and everything Level 1 needs', () => {
  const order = m => Lesson.steps(find, m, {}, false).flatMap(s => s.teaches || []), base = ['scroll', 'find', 'fight', 'strikes', 'decoys']; for (const m of MODES) { const o = order(m); assert.deepEqual(o.filter(t => base.includes(t)), base, m); for (const d of ['loading', 'notice', 'cute', 'hands', 'rewind', 'sleepy']) assert.ok(o.includes(d) && o.indexOf(d) > o.indexOf('decoys'), `${m} ${d}`); }
  assert.ok(!order('medium').includes('hard')); assert.ok(order('hard').includes('hard')); assert.ok(order('death').includes('death'));
});
test('practice after switching only covers what is new', () => {
  const fresh = Lesson.steps(find, 'medium', { scroll: 1, fight: 1, loading: 1, notice: 1, cute: 1 }, true).flatMap(s => s.teaches); assert.ok(fresh.includes('find') && fresh.includes('strikes') && !fresh.includes('scroll')); const all = Object.fromEntries(Lesson.steps(find, 'medium', {}, false).flatMap(s => s.teaches || []).map(t => [t, 1]));
  assert.equal(Lesson.steps(find, 'medium', all, true).length, 0); assert.deepEqual(Lesson.steps(find, 'hard', all, true).flatMap(s => s.teaches), ['hard']);
});
test('nobody can fail the lesson or get stuck in it, however badly it goes', () => {
  for (const m of MODES) { const good = walk(m, () => true), bad = walk(m, () => false), slow = walk(m, t => t >= 2); assert.ok(good.n < 32, `${m}: ${good.n}`); assert.ok(bad.n < 80, `${m} badly: ${bad.n}`); assert.ok(slow.n < 60, m); assert.ok(good.f.done && bad.f.done); }
  const only = walk('hard', () => true, { practice: true, learned: Object.fromEntries(Lesson.steps(find, 'medium', {}, false).flatMap(s => s.teaches || []).map(t => [t, 1])) }); assert.ok(only.n <= 5, 'hard practice took ' + only.n);
});
