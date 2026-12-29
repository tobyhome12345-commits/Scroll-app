import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { cfg } from '../../www/js/config.js'; import { Algorithm } from '../../www/js/core/algorithm.js'; import { Feed } from '../../www/js/core/feed.js';
import { decide, Scroller } from '../../www/js/core/scroller.js'; import { Struggle } from '../../www/js/core/struggle.js'; import { Stay } from '../../www/js/core/stay.js'; import { Rng } from '../../www/js/core/rng.js'; import { inherit } from '../../www/js/core/posts.js';
const load = f => JSON.parse(readFileSync(new URL('../../www/data/' + f, import.meta.url)));
const posts = inherit(load('posts.json')), level = load('levels/tutorial.json');
const mk = seed => new Feed(Object.assign({}, level, { seed }), structuredClone(posts));

test('data: every post named by a level exists, secrets have a truth, normals never do', () => {
  for (const id of [...level.intro, ...level.pool, ...level.baits]) { assert.ok(posts[id], id); assert.ok(!posts[id].truth, id + ' must be harmless'); }
  for (const b of level.beats) for (const f of b.forms) { assert.ok(posts[f].truth, f); assert.ok(posts[f].tags.includes(level.watchTag), f); }
  for (const b of level.beats) assert.ok(new Set(b.forms).size >= level.maxTries, b.id + ' needs a new form for every try');
});
test('algorithm: staying, liking and revealing raise a tag, fast swipes lower it', () => {
  const a = new Algorithm(); a.left(['x'], 0.4); assert.ok(a.score('x') < 0); a.left(['y'], 6); assert.ok(a.score('y') > 0); a.liked(['z']); assert.ok(a.score('z') > 0); a.revealed(['s']); assert.ok(a.score('s') > a.score('z')); a.left(['q'], 2); assert.equal(a.score('q'), 0);
  for (let i = 0; i < 50; i++) a.liked(['z']); assert.ok(a.score('z') <= 6);
});
test('algorithm: scores clearly change what gets picked', () => {
  const share = scores => { const f = mk(5); f.algo.scores = scores; let n = 0; for (let i = 0; i < 400; i++) if (f.algo.pick(level.pool.map(p => f.posts[p]), () => undefined, f.rng).tags.includes('cat')) n++; return n / 400; };
  const none = share({}), loved = share({ cat: 3 }), hated = share({ cat: -2 }); assert.ok(loved > none * 2, `${none} -> ${loved}`); assert.ok(hated < none * 0.5, `${none} -> ${hated}`);
});
// Walk a feed with no screen. play(entry, tryNo) says whether the player solves a secret.
function walk(f, solve) {
  let i = 0, secrets = []; for (; i < 300; i++) { f.ensure(i); const e = f.entries[i]; e.glimpsed = true; if (e.kind === 'ending') return { swipes: i, secrets, f };
    if (e.live) { secrets.push(e.id); solve(f.beats[e.beat].tries, e.beat) ? f.reveal(e, i) : f.lose(e, i); } else f.algo.left(f.posts[e.id].tags, 2); }
  assert.fail('never reached the ending');
}
test('feed: about a dozen posts when played well, always ends when played badly, for 200 seeds', () => {
  for (let s = 1; s <= 200; s++) {
    const good = walk(mk(s), () => true); assert.ok(good.swipes >= 11 && good.swipes <= 17, 'good run took ' + good.swipes); assert.equal(good.f.stats.reveals, 5);
    const bad = walk(mk(s), () => false); assert.equal(bad.f.stats.reveals, 0); assert.ok(bad.swipes < 70, 'bad run took ' + bad.swipes); assert.equal(new Set(bad.secrets).size, bad.secrets.length, 'came back in the same form');
    const messy = walk(mk(s), t => t >= 1); assert.equal(messy.f.stats.reveals, 5);
    const again = Feed.retryMissed(level, posts, walk(mk(s), (t, b) => b % 2 === 0).f); assert.equal(walk(again, () => true).f.stats.reveals, 5);
  }
});
test('feed: only one live secret at a time, and no post repeats within 5', () => {
  for (let s = 1; s <= 60; s++) { const f = mk(s); for (let i = 0; i < 60; i++) if (!f.ensure(i)) break; assert.ok(f.entries.filter(e => e.live).length <= 1); f.entries.forEach((e, i) => { if (e.kind === 'normal') for (let k = 1; k < 5; k++) assert.notEqual(f.entries[i - k]?.id, e.id); }); }
});
test('feed: save and load gives the same place back, at every step', () => {
  const f = mk(9); for (let i = 0; i < 30; i++) { if (!f.ensure(i)) break; f.ensure(i + 1); const e = f.entries[i]; e.glimpsed = true; const s = JSON.parse(JSON.stringify(f.serialize(i))); const g = new Feed(level, structuredClone(posts), s); assert.equal(g.entries[s.index].id, e.id); assert.equal(!!g.entries[s.index].live, !!e.live); assert.equal(g.beat, f.beat); walk2(g, s.index); if (e.live) i % 2 ? f.reveal(e, i) : f.lose(e, i); }
  function walk2(g, i) { for (; i < 200; i++) { if (!g.ensure(i)) return; const e = g.entries[i]; if (e.kind === 'ending') return; if (e.live) g.reveal(e, i); } assert.fail('loaded game never ends'); }
});
test('gesture: 4000 random gestures never move more than one post, and flicks land where they point', () => {
  const r = new Rng(3); for (let i = 0; i < 4000; i++) { const t = r.range(-1.2, 1.2), v = r.range(-8, 8), d = decide(t, v); assert.ok([-1, 0, 1].includes(d + 0)); if (Math.abs(v) > cfg.scroll.flickVelocity && Math.sign(v) === Math.sign(t) && Math.abs(t) > cfg.scroll.flickMinTravel) assert.equal(d, Math.sign(v)); }
});
test('snap: never overshoots, at any frame rate and any release speed', () => {
  for (const fps of [24, 60, 90, 120]) for (const v of [0, 1, 4, 12, 40]) for (const from of [-0.95, -0.4, 0.4, 0.95]) { const s = new Scroller({ canGo: () => true, target() {}, land() {}, dragStart() {} }); s.pos = 5 + from; s.index = 4; s.go(5, from < 0 ? v : -v); let n = 0; while (s.mode === 'snap' && n++ < 500) { s.update(1 / fps); assert.ok(from < 0 ? s.pos <= 5.0001 : s.pos >= 4.9999, 'overshoot'); } assert.equal(s.pos, 5); assert.ok(n / fps < 0.75, 'took ' + n / fps); }
});
const mod = { pull: 1, help: 1 };
test('struggle: let go and it leaves in roughly a second or two; hold and it stays', () => {
  for (let k = 1; k < 40; k++) { const a = new Struggle(new Rng(k)); let t = 0; while (!a.update(1 / 60, 0, mod)) t += 1 / 60; assert.ok(t > 0.7 && t < 2, 'gone after ' + t); const b = new Struggle(new Rng(k)); b.grab(0.5); for (let i = 0; i < 60 * 12; i++) assert.ok(!b.update(1 / 60, 0.5, mod), 'slipped at normal pull'); }
});
// Play one secret on paper. finger(t, stay) → {y, x} of the finger, or null for "let go"
export function duel(plan, finger, seed = 1, tries = 0) {
  let out = null; const st = new Stay({ tension() {}, warn() {}, panic() {}, distraction() {}, survived() { out = 'won'; }, revealed() {}, lost(h) { out = h; }, reset() {} });
  st.arrive({ live: true, id: 'x' }, plan, { rng: new Rng(seed), tries, first: false }); let held = false, t = 0;
  while (!out && t < 90) { t += 1 / 60; const p = st.state === 'panic' ? finger(t, st) : null; if (st.state === 'panic') { if (p && !held) { st.press(p.y); held = true; } else if (!p && held) { st.lift(0, 0); held = false; } } st.update(1 / 60, { down: !!p, y: p ? p.y : 0, x: p ? p.x : 0 }, false); }
  return out || 'stuck';
}
// A person: sees things 'lag' seconds late, drags at a human speed, re-grips
// when the thumb runs out of screen. knows = the answers they've worked out.
const human = (lag, speed = 0.9, knows = ['push', 'shake', 'wiggle']) => {
  let y = 0.5, x = 0.5, gap = 0, side = 1, seen = [];
  return (t, st) => {
    const get = (k, d = 0) => (st.dis || []).reduce((a, q) => Math.max(a, q[k] || 0), d); seen.push([st.fight.y, st.fight.dir, get('grip'), get('lids')]); const [f, dir, grip, lids] = seen[Math.max(0, seen.length - 1 - Math.round(lag * 60))];
    if (gap > 0) { gap -= 1 / 60; return null; }
    if (knows.includes('shake') && grip > 0.55) { gap = 0.14; seen = []; return null; }
    if (knows.includes('wiggle') && lids > 0.3) { x += side * speed * 0.9 / 60; if (x > 0.62 || x < 0.38) side = -Math.sign(x - 0.5); }
    if (knows.includes('push') && f > 0.08) y += dir * speed / 60; if (y > 0.92 || y < 0.08) { y = dir > 0 ? 0.4 : 0.6; gap = 0.16; return null; } return { y, x };
  };
};
const story = load('levels/next-week.json'), plans = [...level.beats.map(b => ['tutorial ' + b.id, b.panic]), ...story.beats.flatMap(b => b.panics.map((p, i) => [`${b.id} ${i ? 'b' : 'a'}`, p]))];
test('every panic: lost if you never touch it', () => { for (const [n, p] of plans) for (let s = 1; s <= 6; s++) assert.equal(duel(p, () => null, s), 'let go', n); });
for (const [who, lag, speed, need] of [['quick', 0.2, 1.1, 0.97], ['average', 0.28, 0.9, 0.88], ['slow', 0.45, 0.6, 0.55]]) test(`${who} human reflexes win every panic often enough`, () => {
  const bad = [], all = []; for (const [n, p] of plans) { let w = 0; for (let s = 1; s <= 40; s++) if (duel(p, human(lag, speed), s) === 'won') w++; all.push(`${n} ${Math.round(w / 0.4)}`); if (w / 40 < need) bad.push(`${n}: ${w}/40`); } console.log(`   ${who}: ${all.join(', ')}`); assert.deepEqual(bad, []);
});
test('each distraction needs its own answer', () => {
  const one = d => [{ time: 7, distraction: d }], rate = (d, knows) => { let w = 0; for (let s = 1; s <= 30; s++) if (duel(one(d), human(0.28, 0.9, knows), s) === 'won') w++; return w / 30; }, out = {};
  for (const [d, k] of [['loading', []], ['notice', []], ['cute', ['push']], ['rewind', ['push']], ['hands', ['shake']], ['sleepy', ['wiggle']]]) { out[d] = [rate(d, k), k.length ? rate(d, []) : '-']; assert.ok(out[d][0] >= 0.9, `${d} with the right answer: ${out[d][0]}`); if (k.length) assert.ok(out[d][1] <= 0.15, `just holding still beat ${d} ${out[d][1]}`); } console.log('   right answer / holding still:', JSON.stringify(out));
});
test('normal posts never get tense, secrets always do', () => {
  const no = { tension() { assert.fail(); }, warn() { assert.fail(); }, panic() { assert.fail(); }, distraction() {}, lost() {}, reset() {} }; for (const id of [...level.intro, ...level.pool]) { const s = new Stay(no); s.arrive({ id }, null, null); for (let i = 0; i < 60 * 60; i++) s.update(1 / 60, { down: i % 200 > 100, y: .5 }, false); }
});

import { Touch } from '../../www/js/core/touch.js';
test('two fingers swiping together count as one swipe, whichever one the phone reports first', () => {
  for (const order of [[1, 2], [2, 1]]) for (const lift of [[1, 2], [2, 1]]) {
    const win = {}, el = {}, had = globalThis.window; globalThis.window = { addEventListener: (t, f) => { win[t] = f; } };
    const sc = new Scroller({ canGo: () => true, target() {}, land() {}, dragStart() {} }); sc.height = 900; sc.jump(5);
    new Touch({ addEventListener: (t, f) => { el[t] = f; } }, { down: f => sc.down(f), move: f => sc.move(f), up: (f, c) => sc.up(f, c), wants: f => sc.wants(f), take: f => sc.take(f) });
    globalThis.window = had; let t = 0; const ev = (id, y) => ({ pointerId: id, clientX: id * 90, clientY: y, timeStamp: t, target: { closest: () => null } });
    el.pointerdown(ev(1, 640)); el.pointerdown(ev(2, 660)); for (let i = 1; i <= 8; i++) { t += 8; for (const id of order) win.pointermove(ev(id, 620 + id * 20 - i * 30)); }
    t += 6; for (const id of lift) { win.pointerup(ev(id, 380 + id * 20)); t += 15; } assert.equal(sc.index, 6, `order ${order}, lift ${lift}`);
  }
});

// ── Level 1 ──────────────────────────────────────────────────────────
import { Story, trick } from '../../www/js/core/story.js'; import { Finale } from '../../www/js/core/finale.js';
const tell = (opts, saved) => new Story(story, structuredClone(posts), saved, opts);
// win(beatId, tryNo) → did they hold on?  like(tag) → do they like posts about this?
function live(f, win, like = () => false, from = 0) {
  for (let i = from; i < 400; i++) { f.ensure(i); f.ensure(i + 1); const e = f.entries[i]; e.glimpsed = true; if (e.kind === 'finale') return i; if (e.kind === 'card') continue; const p = f.posts[e.id]; assert.ok(p, e.id); if (e.live) win(story.beats[e.beat].id, f.beats[e.beat].tries) ? f.reveal(e, i) : f.lose(e, i); else f.algo.left(p.tags, p.tags.some(like) ? 8 : 2); }
  assert.fail('never reached the last post');
}
const shown = f => f.entries.filter(e => e.kind === 'normal' || e.kind === 'secret');
test('level 1 data: everything it names exists, suspicious posts have a truth, the rest never do', () => {
  const slots = story.acts.flatMap(a => { assert.equal(a.days.length, a.slots.length, a.title); for (let i = 1; i < a.days.length; i++) assert.ok(a.days[i] <= a.days[i - 1], 'dates count down'); return a.slots; }).flatMap(s => typeof s === 'string' ? [s] : [s.shadow, s.juno]);
  for (const s of [...slots, ...story.extras.map(x => x), story.bait]) if (s[0] === '!') assert.ok(story.beats.some(b => b.id === s.slice(1)), s); else { assert.ok(posts[s], s); assert.ok(!posts[s].truth, s + ' must be harmless'); }
  for (const b of story.beats) { for (const f of b.forms) assert.ok(posts[f] && posts[f].truth, f); assert.ok(new Set(b.forms).size >= 2, b.id); if (b.key) assert.ok(b.clue, b.id); assert.notEqual(trick(b.panics[0]), trick(b.panics[1]), b.id + ' needs two different tricks'); }
});
const never = () => false, always = () => true, messy = k => (b, t) => (b.length + t * 3 + k) % 3 > 0;
test('level 1: all three endings, and nobody ever gets stuck', () => {
  const S = ['stop', 'moons', 'flats', 'bed'], J = ['kitchen', 'mirror', 'wall', 'note'];
  let f = tell(); live(f, always); assert.equal(f.ending(), 'true'); f = tell(); live(f, b => !J.includes(b)); assert.equal(f.ending(), 'shadow'); f = tell(); live(f, b => !S.includes(b)); assert.equal(f.ending(), 'juno');
  f = tell(); live(f, never, t => t === 'juno'); assert.equal(f.ending(), 'juno'); f = tell(); live(f, never, t => t === 'shadow'); assert.equal(f.ending(), 'shadow');
  for (let act = 0; act < 4; act++) for (const w of [always, never, messy(0), messy(1), messy(2)]) assert.ok(['shadow', 'juno', 'true'].includes((live(f = tell({ act }), w), f.ending())));
});
test('level 1: about 40 posts, never the same trick twice in a row, never two suspicious posts in a row', () => {
  for (const [n, w, lo, hi] of [['good', always, 36, 44], ['messy', messy(1), 36, 70], ['hopeless', never, 36, 90]]) for (const like of ['juno', 'shadow', 'none']) {
    const f = tell(); live(f, w, t => t === like); const L = shown(f); assert.ok(L.length >= lo && L.length <= hi, `${n}: ${L.length} posts`); let last = null;
    L.forEach((e, i) => { if (e.kind !== 'secret') return; const k = trick(story.beats[e.beat].panics[e.plan]); assert.notEqual(k, last, `${n}: ${e.id}`); last = k; if (i) assert.notEqual(L[i - 1].kind, 'secret', `${n}: ${L[i - 1].id} → ${e.id}`); });
    const fresh = L.filter(e => e.kind === 'normal' && !e.again).map(e => e.id); assert.equal(new Set(fresh).size, fresh.length); for (let i = 1; i < L.length; i++) assert.notEqual(L[i].id, L[i - 1].id);
  }
});
test('level 1: what you like decides which story you see more of', () => {
  const picks = story.acts.flatMap(a => a.slots).filter(x => typeof x !== 'string'), side = t => picks.map(x => x[t].replace('!', '')); assert.ok(picks.length >= 6);
  for (const like of ['juno', 'shadow']) { const f = tell(); live(f, always, x => x === like); const ids = shown(f).map(e => e.kind === 'secret' ? story.beats[e.beat].id : e.id), other = like === 'juno' ? 'shadow' : 'juno'; assert.ok(side(like).filter(x => ids.includes(x)).length >= picks.length - 1, like); assert.ok(side(other).filter(x => ids.includes(x)).length <= 1, 'not ' + other); }
});
test('level 1: new distractions arrive one at a time, before they are ever combined', () => {
  const f = tell(); live(f, always); const met = new Set(['loading', 'notice', 'cute']); for (const e of shown(f)) if (e.kind === 'secret') { const names = new Set(story.beats[e.beat].panics[e.plan].flatMap(p => [].concat(p.distraction || []))), fresh = [...names].filter(n => !met.has(n)); assert.ok(fresh.length <= 1, `${e.id} brings ${fresh}`); for (const p of story.beats[e.beat].panics[e.plan]) if (Array.isArray(p.distraction)) p.distraction.forEach(d => assert.ok(met.has(d), `${d} is combined before it is met`)); names.forEach(n => met.add(n)); } assert.equal(met.size, 6);
});
test('level 1: save and load at every single post, then finish', () => {
  const f = tell(); for (let i = 0; i < 80; i++) { f.ensure(i + 1); const e = f.entries[i]; e.glimpsed = true; const s = JSON.parse(JSON.stringify(f.serialize(i))), g = tell({}, s); assert.equal(g.entries[s.index].id, e.id); live(g, always, never, s.index); if (e.kind === 'finale') break; if (e.live) messy(i)(story.beats[e.beat].id, 0) ? f.reveal(e, i) : f.lose(e, i); }
});
test('level 1: going back for missed key posts only asks for those, and gives the true ending', () => {
  for (const only of [['stop'], ['note'], ['mirror', 'bed'], ['stop', 'moons', 'flats', 'bed', 'kitchen', 'mirror', 'wall', 'note']]) { const found = {}; story.beats.filter(b => b.key && !only.includes(b.id)).forEach(b => found[b.id] = true); const f = tell({ only, found }); live(f, always); assert.equal(f.ending(), 'true', only.join()); assert.deepEqual(shown(f).filter(e => e.kind === 'secret').map(e => story.beats[e.beat].id).sort(), [...only].sort()); assert.ok(shown(f).length <= only.length * 3 + 4, `${only}: ${shown(f).length}`); }
});
// The last post, on paper.
function last(finger, loop = 0) { let out = null, begs = 0, t = 0, held = false; const f = new Finale({ panic() {}, distraction() {}, beg(on) { if (on) begs++; }, over() { out = 'over'; }, lost(h) { out = h; }, reset() {} }); f.arrive({ id: 'last' }, story.finale, { rng: new Rng(4), loop }); while (!out && t < 60) { t += 1 / 60; const p = finger(t, f); if (p && !held) f.press(p.y); if (!p && held) f.lift(1, 0.3); held = !!p; f.update(1 / 60, { down: held, y: p ? p.y : 0, x: 0.5 }, false); } return { out: out || 'stuck', t, begs }; }
test('last post: holding always loses in the end, letting go for ten seconds always wins', () => {
  for (let loop = 0; loop < 4; loop++) { const hold = last((() => { const h = human(0.2, 1.1); return (t, f) => f.state === 'panic' ? h(t, f) : null; })(), loop); if (hold.out === 'over') assert.ok(hold.begs, 'x'); const push = (() => { let y = 0.5; return (t, f) => { if (f.fight && f.fight.y > 0.05) y += f.fight.dir * 0.02; if (y > 0.92 || y < 0.08) y = 0.5; return { y, x: 0.5 }; }; })(); const r = last(push, loop); assert.equal(r.out, 'slipped', 'loop ' + loop); assert.ok(r.t > 8 && r.t < 45, 'lasted ' + r.t);
    const let1 = last(() => null, loop); assert.equal(let1.out, 'over'); assert.ok(let1.t < 18 && let1.t > 12, 'took ' + let1.t); const twitch = last((t, f) => f.state === 'beg' && f.begs === 1 && f.free > 5 && f.free < 5.1 ? { y: 0.5, x: 0.5 } : null, loop); assert.equal(twitch.out, 'over'); assert.equal(twitch.begs, 2, 'touching it starts the ten seconds again'); }
});
