// The shape of the story, on every path anybody could take through it.
import test from 'node:test'; import assert from 'node:assert/strict'; import { Rng } from '../../www/js/core/rng.js';
import { posts, level, hunts, MODES, tell, live } from './helpers.mjs';
const E = level.encounters, S = ['photo', 'moons', 'machine', 'bed'], J = ['calls', 'kitchens', 'chat', 'sticker'], NAMES = 'hold rewind behind comment compare chase freeze message steer mirror shake gulls'.split(' ');
// Every kind of player: great, hopeless, and everything in between, on every mode, on every replay.
const PATHS = []; for (const mode of MODES) for (const run of [0, 1, 2, 5]) for (const skill of [1, 0.7, 0.4, 0]) for (const love of ['shadow', 'juno', 'cat']) PATHS.push({ mode, run, skill, love });
const walk = (p, each) => { const r = new Rng(p.run * 97 + p.skill * 1000 + p.love.length * 7 + p.mode.length), F = tell({ mode: p.mode, run: p.run }); const must = {}; const end = live(F, { win: (id, tries) => r.next() < p.skill || E[id].must && (must[id] = (must[id] || 0) + 1) > 2, like: t => t === p.love, how: () => r.next() < 0.4 ? 'walked' : 'lost it' }, each); return [F, end]; };

test('data: everything the level names exists, and every encounter teaches one short fact', () => {
  for (const [id, b] of Object.entries(E)) { assert.ok(posts[b.post], b.post); assert.ok(NAMES.includes(b.type), b.type); assert.ok(b.fact && b.fact.length <= 92, `${id}: ${b.fact.length} letters`); assert.ok(b.tip && b.tip.length < 110, id + ' tip'); for (const t of b.through || []) assert.ok(posts[t], t); for (const l of Object.values(b.topics || {})) for (const t of l) assert.ok(posts[t], t); if (b.key) assert.ok(b.clue && level.threads[b.thread], id); }
  const names = level.acts.flatMap(a => a.slots.flatMap(s => s.mix ? s.mix.flat() : [s])).flatMap(s => typeof s === 'string' ? [s] : Object.values(s).filter(x => typeof x === 'string')); for (const n of names) assert.ok(n[0] === '!' ? E[n.slice(1)] : posts[n], n); for (const n of [...level.extras, ...level.junk, level.bait, level.finale.post]) assert.ok(posts[n], n);
  for (const n of Object.keys(hunts.looks)) assert.ok(posts[n] && !E[n], 'look for nothing: ' + n); for (const n of Object.keys(hunts.hunts)) assert.equal(E[n].type, 'hold', n); assert.equal(Object.values(E).filter(b => b.key).length, 8);
});
test('never the same kind of encounter twice in a row, on any path', () => {
  for (const p of PATHS) { let last = null, lastEnc = null; walk(p, (F, e) => { if (!['secret', 'run', 'steer'].includes(e.kind)) return; if (e.enc === lastEnc) return; const t = F.enc(e).type; assert.ok(t !== last, `${JSON.stringify(p)}: ${lastEnc} then ${e.enc}, both ${t}`); last = t; lastEnc = e.enc; }); }
});
test('the finale is always reached, and nobody is kept for ever', () => { let max = 0; for (const p of PATHS) { const [F, end] = walk(p); assert.ok(F.entries[end].kind === 'finale'); if (p.skill === 1) assert.ok(end < 82, `${JSON.stringify(p)} took ${end} posts`); max = Math.max(max, end); } console.log('   longest: ' + max + ' posts'); assert.ok(max < 240, 'longest ' + max); });
test('every act answers its question before it ends, however badly it goes', () => {
  for (const p of PATHS) { const seen = new Set(); let act = 0; walk(p, (F, e) => { if (e.kind === 'secret' && e.revealed) seen.add(e.enc); if (e.kind === 'card' && e.act > act || e.kind === 'finale') { const must = level.acts[act].slots.filter(s => typeof s === 'string' && s[0] === '!' && E[s.slice(1)].must).map(s => s.slice(1)); for (const m of must) assert.ok(F.notes.includes(m), `${JSON.stringify(p)}: act ${act} ended without ${m}`); act = e.act; } }); }
});
test('scroll past something the story needs, and it comes back once and shows you', () => {
  const need = Object.values(E).filter(b => b.show).map(b => b.id); assert.deepEqual(need, ['bench', 'pairs', 'cans']);
  for (const mode of MODES) { const F = tell({ mode }), told = {}; live(F, { fall: false, win: (id, tries, e) => { if (e && e.told) told[id] = (told[id] || 0) + 1; return !!(e && e.told) || !!E[id].must; }, how: () => 'walked' }); for (const id of need) { assert.ok(F.notes.includes(id), mode + ' never learned ' + id); assert.equal(told[id], 1); } }
});
test('holding on through a pull is at most a third of the encounters', () => { for (const p of PATHS.filter(p => p.skill === 1)) { const n = {}; walk(p, (F, e) => { if (e.kind === 'secret') n[e.type] = (n[e.type] || 0) + 1; }); const all = Object.values(n).reduce((a, b) => a + b); assert.ok(n.hold / all <= 1 / 3, JSON.stringify(n)); assert.ok(Object.keys(n).length >= 11, JSON.stringify(n)); } });
test('every kind comes back at least once, with a twist', () => { for (const t of ['rewind', 'behind', 'comment', 'compare', 'chase', 'freeze', 'message', 'steer']) { const l = Object.values(E).filter(b => b.type === t && !b.id?.startsWith('b-')); assert.ok(l.length >= 2 && l.some(b => b.twist), t); } });
test('clues from an earlier game count, until everybody has been saved once', () => {
  const F = tell({ mode: 'medium', run: 1 }), all = Object.fromEntries(F.keys.map(k => [k.id, true])); live(F, { fall: false, win: id => id !== 'calls' || false });
  assert.notEqual(F.ending(), 'true'); assert.notEqual(F.ending({ found: { photo: true }, endings: {} }), 'true'); assert.equal(F.ending({ found: all, endings: { shadow: true } }), 'true'); assert.notEqual(F.ending({ found: all, endings: { true: true } }), 'true');
});
test('an ending says how many clues you really missed, and never none', () => { for (const lose of [['photo'], ['calls'], ['photo', 'moons'], ['calls', 'chat', 'sticker'], S, J, [...S, ...J]]) { const F = tell({ mode: 'medium' }); live(F, { fall: false, win: id => !lose.includes(id) }); const k = F.ending(), n = lose.filter(x => E[x].thread !== k).length; assert.equal(F.gap(k), n); assert.ok(n > 0 && n < 5); } });
test('the ending agrees with the clue page, which remembers earlier games', () => {
  const F = tell({ mode: 'hard', run: 1 }); live(F, { fall: false, win: id => !['photo', 'calls'].includes(id) }); const p = { found: { calls: true }, endings: { shadow: true } };
  assert.equal(F.ending(p), 'juno'); assert.equal(F.gap('juno', p), 1);  // (all of Juno's are on the page, so she's the one who gets out)
  assert.equal(F.ending({ found: { photo: true }, endings: {} }), 'shadow'); assert.equal(F.ending({ found: { photo: true, calls: true }, endings: {} }), 'true'); assert.notEqual(F.ending({ found: { photo: true, calls: true }, endings: { true: true } }), 'true');
});
test('all three endings, on every mode, whichever thread you follow', () => {
  for (const mode of MODES) for (const run of [0, 1, 3]) { const end = lose => { const F = tell({ mode, run }), n = {}; live(F, { fall: false, win: id => !lose.includes(id) || E[id].must && (n[id] = (n[id] || 0) + 1) > 1 }); return F.ending(); }; assert.equal(end([]), 'true'); assert.equal(end(J), 'shadow'); assert.equal(end(S), 'juno'); }
});
test('what you like decides which story you see more of', () => { for (const run of [0, 1, 2]) for (const love of ['shadow', 'juno']) { const F = tell({ run }); live(F, { like: t => t === love }); const ids = F.entries.map(e => e.enc); assert.ok(ids.includes(love === 'shadow' ? 'flour' : 'pancakes'), love + run); const more = ['singer', 'prints', 'drawer'].filter(x => ids.includes(x)); assert.deepEqual(more, !run ? [] : [run % 2 ? 'singer' : love === 'shadow' ? 'prints' : 'drawer'], love + run); } });
test('a second playthrough is in a different order, with different clues', () => { const order = run => { const F = tell({ run }); live(F); return F.entries.filter(e => e.kind === 'secret').map(e => e.enc + (e.v || 0)); }; const a = order(0), b = order(1), c = order(2); assert.notDeepEqual(a, b); assert.notDeepEqual(b, c); assert.deepEqual(order(0), a); });
test('scroll past something and it asks once more, then leaves you alone', () => { for (const mode of MODES) for (const run of [0, 1]) { const F = tell({ mode, run }), n = {}; let i = 0, left = 400; while (left--) { F.ensure(i); const e = F.entries[i]; if (e.kind === 'finale') break; if (e.kind === 'secret' && e.live) { const b = F.enc(e); n[e.enc] = (n[e.enc] || 0) + 1; if (b.must) F.reveal(e, i); else { F.ensure(i + 1); F.lose(e, i, 'walked'); } } else if (e.kind === 'steer') F.steer(e, 1, i); i++; } assert.ok(left > 0, 'stuck'); for (const k in n) if (!k.startsWith('b-')) assert.ok(n[k] <= 2, `${k} came ${n[k]} times`); } });
test('no place twice in a row, not even while you are training the feed', () => { const pl = F => { let bad = 0; F.entries.forEach((e, i) => { const q = x => x && x.kind !== 'card' && F.posts[x.id] && F.posts[x.id].art && F.posts[x.id].art.scene; if (i && e.kind === 'steer' && q(e) && q(e) === q(F.entries[i - 1])) bad++; }); return bad; }; for (const mode of MODES) for (const run of [0, 1, 2, 3]) { const F = tell({ mode, run }); live(F); assert.equal(pl(F), 0, mode + run); } });
test('save and load at every single post', () => {
  for (const [mode, run] of [['easy', 0], ['medium', 1], ['death', 2]]) for (const skill of [1, 0.5]) { const r = new Rng(5), n = {}; let i = 0, F = tell({ mode, run }), left = 400; while (left--) { F.ensure(i); let e = F.entries[i]; if (e.kind === 'finale') break; if (e.kind === 'run') { i++; continue; } const s = JSON.parse(JSON.stringify(F.serialize(i))); F = tell({}, s); i = s.index; e = F.entries[i]; assert.equal(F.mode, mode); const k = F.enc(e); F.ensure(i + 1);
    if (e.kind === 'secret' && e.live) { if (r.next() < skill || k.must && (n[e.enc] = (n[e.enc] || 0) + 1) > 1) F.reveal(e, i); else F.lose(e, i, 'lost it'); } else if (e.kind === 'steer') F.steer(e, 1, i); i++; } assert.ok(left > 0, 'stuck'); if (skill === 1) assert.equal(F.ending(), 'true'); }
});
test('going back for the clues you missed only asks for those, and gets the true ending', () => {
  for (const mode of MODES) for (const only of [['bed'], ['calls'], ['photo', 'chat'], ['moons', 'machine', 'sticker'], J, S]) { const found = Object.fromEntries([...S, ...J].filter(k => !only.includes(k)).map(k => [k, true])), F = tell({ mode, only, found, run: 1 }), end = live(F), got = F.entries.filter(e => e.kind === 'secret').map(e => e.enc); assert.equal(F.ending(), 'true'); for (const k of only) assert.ok(got.includes(k), k); assert.ok(got.length <= only.length + 3, got.join()); assert.ok(end < only.length * 6 + 9, `${only}: ${end} posts`); }
});
test('starting from any act works, and you already know the answers so far', () => { for (const mode of MODES) for (const act of [1, 2, 3, 4]) { const F = tell({ mode, act }); assert.equal(F.at.act, act); if (act > 1) assert.ok(F.notes.includes('mirror')); if (act > 2) assert.ok(F.notes.includes('shake')); live(F); } });
test('only one live encounter at a time', () => { for (const p of PATHS.filter(p => p.run < 2)) walk(p, (F, e, i) => { const n = F.entries.slice(0, i + 1).filter(e => e.kind === 'secret' && e.live && !e.lost).length; assert.ok(n <= 1 + (e.kind === 'secret' ? 0 : 0), n + ' live'); }); });
test('strikes: none on easy, then 5, 3 and 1. Nothing in the first chapter costs one', () => { assert.deepEqual(MODES.map(m => tell({ mode: m }).rules.strikes || 0), [0, 5, 3, 1]); const F = tell({ mode: 'death' }); walk({ mode: 'death', run: 0, skill: 1, love: 'cat' }, (F, e) => { if (e.act === 0) assert.ok(F.safe(e)); }); assert.ok(F); });
test('changing mode in the middle keeps your place and your used strikes', () => { const F = tell({ mode: 'medium', act: 2 }); F.ensure(3); F.strike(); F.strike(); const at = F.entries.slice(0, 2).map(e => e.id); F.setMode('hard', 1); assert.equal(F.strikes, 1); assert.deepEqual(F.entries.slice(0, 2).map(e => e.id), at); F.setMode('medium', 1); assert.equal(F.strikes, 3); F.setMode('easy', 1); live(F, { from: 1 }); });

test('nothing comes back after an act has had its big moment, even if you walk straight past it', () => {
  for (const run of [0, 1, 2, 3, 4]) for (const skip of ['machine', 'photo', 'bench', 'moons', 'kitchens', 'chat', 'prints', 'drawer', 'singer', 'nobody', 'bed', 'sticker', 'flour']) {
    const F = tell({ run, mode: 'hard' }); let done = null, been = 0; for (let i = 0; i < 400; i++) {
      F.ensure(i); const e = F.entries[i], b = e.enc && F.enc(e); if (e.kind === 'finale') break; if (e.kind === 'card') done = null; for (const w of F.leftBehind(i)) F.lose(w, i, 'walked');
      if (done && e.kind !== 'normal') assert.fail(`${e.enc} came back after ${done} (${skip} skipped, run ${run})`);
      if (e.kind === 'secret' && e.live && !(e.enc === skip && been++ < 1)) { F.reveal(e, i); if (b.must) done = e.enc; } else if (e.kind === 'steer') F.steer(e, 1, i); assert.ok(i < 399, 'it ends');
    }
  }
});
// "Count to ten" is how you get out. Nothing you missed is allowed to turn up after it and make you forget.
test('the last thing you find out is how to get out', () => { for (const p of PATHS) { let bed = 0; walk(p, (F, e) => { if (e.kind === 'secret') { if (e.enc === 'bed') bed = 1; else assert.ok(!bed || E[e.enc].type !== 'freeze' && level.bridges.includes(e.enc), `${JSON.stringify(p)}: ${e.enc} after the note`); } }); } });
test('a note never asks something you already know', () => {
  for (const [id, b] of Object.entries(E)) if (b.known) { assert.ok(E[b.known.id], id); assert.ok(b.known.fact.length <= 92, id); const F = tell(); assert.equal(F.fact(id), b.fact); F.notes.push(id, b.known.id); assert.equal(F.fact(id), b.fact, 'it was a good question at the time'); F.notes.reverse(); assert.equal(F.fact(id), b.known.fact); }
  assert.ok(Object.values(E).filter(b => b.fact.trim().endsWith('?')).every(b => b.known || b.id === 'photo'), 'every question knows when it’s been answered');
});
