import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { cfg } from '../../www/js/config.js'; import { Algorithm } from '../../www/js/core/algorithm.js'; import { Feed } from '../../www/js/core/feed.js';
import { decide, Scroller } from '../../www/js/core/scroller.js'; import { Struggle } from '../../www/js/core/struggle.js'; import { Stay } from '../../www/js/core/stay.js'; import { Rng } from '../../www/js/core/rng.js';
const load = f => JSON.parse(readFileSync(new URL('../../www/data/' + f, import.meta.url)));
const posts = load('posts.json'), level = load('levels/tutorial.json');
const mk = seed => new Feed(Object.assign({}, level, { seed }), structuredClone(posts));

test('data: every post named by a level exists, secrets have a shadow and a truth, normals never do', () => {
  for (const id of [...level.intro, ...level.pool, ...level.baits]) { assert.ok(posts[id], id); assert.ok(!posts[id].shadow, id + ' must be harmless'); }
  for (const b of level.beats) for (const f of b.forms) { assert.ok(posts[f].shadow && posts[f].truth, f); assert.ok(posts[f].tags.includes(level.watchTag), f); }
  for (const b of level.beats) assert.ok(new Set(b.forms).size >= level.maxTries, b.id + ' needs a new form for every try');
});
test('algorithm: staying, liking and revealing raise a tag, fast swipes lower it', () => {
  const a = new Algorithm(); a.left(['x'], 0.4); assert.ok(a.score('x') < 0); a.left(['y'], 6); assert.ok(a.score('y') > 0); a.liked(['z']); assert.ok(a.score('z') > 0); a.revealed(['s']); assert.ok(a.score('s') > a.score('z')); a.left(['q'], 2); assert.equal(a.score('q'), 0);
  for (let i = 0; i < 50; i++) a.liked(['z']); assert.ok(a.score('z') <= 6);
});
test('algorithm: scores clearly change what gets picked', () => {
  const share = scores => { const f = mk(5); f.algo.scores = scores; let n = 0; for (let i = 0; i < 400; i++) if (f.algo.pick(level.pool.map(p => f.posts[p]), () => undefined, f.rng).tags.includes('shadow')) n++; return n / 400; };
  const none = share({}), loved = share({ shadow: 3 }), hated = share({ shadow: -2 }); assert.ok(loved > none * 2, `${none} -> ${loved}`); assert.ok(hated < none * 0.5, `${none} -> ${hated}`);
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
// Play one secret on paper. finger(t, fight) → y of the finger, or null for "let go"
function duel(beat, finger, seed = 1, tries = 0) {
  let out = null; const st = new Stay({ tension() {}, warn() {}, panic() {}, distraction() {}, survived() { out = 'won'; }, revealed() {}, lost(h) { out = h; }, reset() {} });
  st.arrive({ live: true, id: 'x' }, level.beats.find(b => b.id === beat).panic, { rng: new Rng(seed), tries, first: false }); let held = false, t = 0;
  while (!out && t < 90) { t += 1 / 60; const y = st.state === 'panic' ? finger(t, st) : null; if (st.state === 'panic') { if (y !== null && !held) { st.press(y); held = true; } else if (y === null && held) { st.lift(0, 0); held = false; } } st.update(1 / 60, { down: held, y: y || 0 }, false); } return out;
}
const pusher = () => { let y = 0.5; return (t, st) => { const f = st.fight; if (f.y > 0.07 && f.held) y += Math.min(0.028, (f.y - 0.03) * 0.35); if (y > 0.92) { y = 0.4; return null; } return y; }; };
for (const b of level.beats) {
  test(`${b.id}: winnable by holding on and pushing back`, () => { for (let s = 1; s <= 25; s++) assert.equal(duel(b.id, pusher(), s), 'won', 'seed ' + s); });
  test(`${b.id}: lost if you never touch it`, () => { for (let s = 1; s <= 10; s++) assert.equal(duel(b.id, () => null, s), 'let go'); });
}
// A person: sees things 'lag' seconds late, drags at a human speed, re-grips when the thumb runs out of screen.
const human = (lag, speed = 0.9) => { let y = 0.5, gap = 0; const seen = []; return (t, st) => { seen.push(st.fight.y); const f = seen[Math.max(0, seen.length - 1 - Math.round(lag * 60))]; if (gap > 0) { gap -= 1 / 60; return null; } if (f > 0.08) y += speed / 60; if (y > 0.92) { y = 0.4; gap = 0.16; return null; } return y; }; };
for (const [who, lag, speed, need] of [['quick', 0.2, 1.1, 0.97], ['average', 0.28, 0.9, 0.9], ['slow', 0.45, 0.6, 0.6]]) test(`${who} human reflexes win often enough`, () => { for (const b of level.beats) { let w = 0; for (let s = 1; s <= 60; s++) if (duel(b.id, human(lag, speed), s) === 'won') w++; console.log(`   ${who} ${b.id} ${Math.round(w / 60 * 100)}%`); assert.ok(w / 60 >= need, `${b.id}: ${w}/60`); } });
test('each distraction needs its own answer', () => {
  const still = () => 0.5; let cute = 0; for (let s = 1; s <= 25; s++) { assert.equal(duel('loading', still, s), 'won'); assert.equal(duel('notice', still, s), 'won'); if (duel('cute', still, s) !== 'won') cute++; } assert.ok(cute >= 23, `just holding still beat "cute" ${25 - cute}/25 times`);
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
