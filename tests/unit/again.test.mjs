// Going back to a suspicious post that got away. If it looks suspicious, it must respond.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Feed } from '../../www/js/core/feed.js'; import { Story } from '../../www/js/core/story.js'; import { Lesson } from '../../www/js/core/lesson.js'; import { inherit } from '../../www/js/core/posts.js';
const load = f => JSON.parse(readFileSync(new URL('../../www/data/' + f, import.meta.url))), posts = inherit(load('posts.json')), tut = load('levels/tutorial.json'), find = load('levels/tutorial-find.json'), next = Object.assign(load('levels/next-week.json'), load('hunts.json')), P = () => structuredClone(posts);
const FEEDS = { 'easy tutorial': () => new Feed(tut, P()), 'searching tutorial': () => new Lesson(find, P(), null, { mode: 'medium' }), ...Object.fromEntries(['easy', 'medium', 'hard', 'death'].map(m => ['level 1 ' + m, () => new Story(next, P(), null, { mode: m })])) };
const look = (f, i) => { f.ensure(i); f.ensure(i + 1); for (let k = 0; k <= i + 1; k++) if (f.entries[k]) f.entries[k].glimpsed = true; return f.entries[i]; };
const first = (f, from = 0) => { for (let i = from; i < 200; i++) { const e = look(f, i); if (e.live) return i; if (f.left) f.left(e, i); } assert.fail('no secret'); };

for (const [name, make] of Object.entries(FEEDS)) {
  test(`${name}: walk past, turn round, and it still works`, () => {
    const f = make(), i = first(f), e = f.entries[i], b = e.beat; look(f, i + 1); look(f, i + 2); f.lose(e, i + 2, 'walked'); assert.ok(!e.live); const tries = f.beats[b].tries; look(f, i);
    assert.ok(f.wake(e, i), 'it wakes up'); assert.ok(e.live); assert.equal(f.beats[b].tries, tries - 1, 'turning round undoes the miss'); assert.equal(f.entries.filter(o => o.live && o.beat === b).length, 1); f.reveal(e, i); assert.equal(f.beats[b].result, 'revealed'); assert.equal(f.stats.reveals, 1);
    for (let k = i + 1; k < i + 30; k++) { if (['ending', 'card'].includes((f.entries[k] || {}).kind) && k > i + 25) break; if (!f.ensure(k)) break; assert.ok(!(f.entries[k].live && f.entries[k].beat === b), 'solved, so it never comes back'); if (f.entries[k].live) f.reveal(f.entries[k], k); else if (f.left) f.left(f.entries[k], k); }
    assert.equal(f.stats.reveals, f.beats.filter(b => b.result === 'revealed').length);
  });
  test(`${name}: nothing that looks suspicious is ever dead, however you wander`, () => {
    let r = 7; const rnd = n => (r = (r * 1103515245 + 12345) & 0x7fffffff) % n;
    for (let run = 0; run < 40; run++) { const f = make(); let i = 0, was = 0; for (let n = 0; n < 160; n++) {
      const e = look(f, i); if (!e || e.kind === 'ending' || e.kind === 'finale' || e.last) break;
      f.entries.forEach((o, k) => { if (o.live && !o.practice && (f.hunted(o) ? i - k : Math.abs(k - i)) >= 2) f.lose(o, i, 'walked'); }); f.wake(e, i);
      if (e.kind === 'secret') { const hidden = f.gone && f.gone(e); assert.ok(e.live || e.revealed || hidden, `${name} run ${run} step ${n}: ${e.id} is dead`); if (hidden) { const p = f.post(e); assert.ok(p.free && !p.spots && !p.art.odd && p.art.fair, 'nothing wrong left to see'); } }
      if (!(f instanceof Lesson)) { const beats = f.entries.filter(o => o.live && !o.practice).map(o => o.beat); assert.equal(new Set(beats).size, beats.length, 'never two of the same one awake'); } if (!f.falls) assert.equal(f.stats.reveals, f.beats.filter(b => b.result === 'revealed').length, 'nothing counts twice');
      if (e.live && rnd(3) === 0) rnd(2) ? f.reveal(e, i) : f.lose(e, i); else if (f.left && i > was) f.left(e, i); was = i; i = Math.max(0, i + [1, 1, 1, 2, -1, -1, -2, -3][rnd(8)]); f.ensure(i);
      if (i >= f.entries.length) i = f.entries.length - 1; } }
  });
}
test('easy tutorial: you can go back for one the feed had given up on, without skipping another', () => {
  const f = new Feed(tut, P()); let i = first(f), old = f.entries[i]; for (let n = 0; n < tut.maxTries; n++) { f.lose(f.entries[i], i); i = first(f, i + 1); } assert.equal(f.beats[0].result, 'missed'); assert.equal(f.beat, 1); f.wake(old, f.entries.indexOf(old)); f.reveal(old, f.entries.indexOf(old)); assert.equal(f.beats[0].result, 'revealed'); assert.equal(f.beat, 1, 'still on the second one');
});
test('searching modes: losing the fight or the strikes empties the post, and it comes back hiding something else', () => {
  for (const m of ['medium', 'hard', 'death']) for (const how of [undefined, 'dragged']) { const f = new Story(next, P(), null, { mode: m }), i = first(f), e = f.entries[i], odd = f.post(e).art.odd; f.lose(e, i, how); assert.ok(!f.wake(e, i)); assert.ok(f.gone(e)); assert.match(f.post(e).free, /back/); const j = first(f, i + 1); let k = j; while (f.entries[k].beat !== e.beat) { f.reveal(f.entries[k], k); k = first(f, k + 1); } assert.notEqual(f.post(f.entries[k]).art.odd, odd, m); }
});
