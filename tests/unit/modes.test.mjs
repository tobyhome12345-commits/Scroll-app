// The four difficulties, on paper: how hard each one pulls, and whether a person can still win.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { cfg } from '../../www/js/config.js'; import { Stay } from '../../www/js/core/stay.js'; import { Rng } from '../../www/js/core/rng.js'; import { harden, hit } from '../../www/js/core/hunt.js';
const load = f => JSON.parse(readFileSync(new URL('../../www/data/' + f, import.meta.url))), story = load('levels/next-week.json'), hunts = load('hunts.json');
export function duel(mode, beat, k, finger, seed) {
  const r = cfg[mode], b = story.beats[beat], hunt = r.strikes > 0, plan = hunt ? harden(b.panics[k], r, b.panics[(k + 1) % b.panics.length], beat) : b.panics[k];
  let out = null; const st = new Stay({ tension() {}, warn() {}, panic() {}, distraction() {}, survived() { out = 'won'; }, revealed() {}, lost(h) { out = h; }, reset() {} });
  st.arrive({ live: true, id: 'x' }, plan, { rng: new Rng(seed), tries: 0, first: false, ease: 1, ...(hunt ? { hunt: true, pull: r.pull, rough: r.rough } : {}) });
  let held = false, t = 0; if (hunt) st.accuse();
  while (!out && t < 120) { t += 1 / 60; const p = st.state === 'panic' ? finger(t, st) : null; if (st.state === 'panic') { if (p && !held) { st.press(p.y); held = true; } else if (!p && held) { st.lift(0, 0); held = false; } } st.update(1 / 60, { down: !!p, y: p ? p.y : 0, x: p ? p.x : 0 }, false); }
  return out || 'stuck';
}
// The same imaginary person as in core.test.mjs: late, slow-handed, runs out of screen.
export const human = (lag, speed) => { let y = 0.5, x = 0.5, gap = 0, side = 1, seen = []; return (t, st) => {
  const get = k => (st.dis || []).reduce((a, q) => Math.max(a, q[k] || 0), 0); seen.push([st.fight.y, st.fight.dir, get('grip'), get('lids')]); const [f, dir, grip, lids] = seen[Math.max(0, seen.length - 1 - Math.round(lag * 60))];
  if (gap > 0) { gap -= 1 / 60; return null; } if (grip > 0.55) { gap = 0.14; seen = []; return null; } if (lids > 0.3) { x += side * speed * 0.9 / 60; if (x > 0.62 || x < 0.38) side = -Math.sign(x - 0.5); }
  if (f > 0.08) y += dir * speed / 60; if (y > 0.92 || y < 0.08) { y = dir > 0 ? 0.4 : 0.6; gap = 0.16; return null; } return { y, x }; }; };
const PEOPLE = { quick: [0.2, 1.1], average: [0.28, 0.9], slow: [0.45, 0.6] }, MODES = ['easy', 'medium', 'hard', 'death'], rate = {}, worst = {};
for (const m of MODES) for (const who in PEOPLE) { let w = 0, n = 0, low = [2, '']; story.beats.forEach((b, i) => b.panics.forEach((p, k) => { let q = 0; for (let s = 1; s <= 24; s++) if (duel(m, i, k, human(...PEOPLE[who]), s) === 'won') q++; w += q; n += 24; if (q / 24 < low[0]) low = [q / 24, b.id + (k ? ' b' : ' a')]; })); rate[m + who] = w / n; worst[m + who] = low; }
for (const m of MODES) console.log('   ' + m.padEnd(7), Object.keys(PEOPLE).map(w => `${w} ${(rate[m + w] * 100).toFixed(0)}% (worst: ${worst[m + w][1]} ${(worst[m + w][0] * 100).toFixed(0)}%)`).join('   '));
test('pulls: every mode is harder to hold on to than the one before', () => { for (const w of ['average', 'slow']) for (let i = 1; i < 4; i++) assert.ok(rate[MODES[i] + w] <= rate[MODES[i - 1] + w] + 0.005, `${MODES[i]} ${w}`); assert.ok(rate.deathslow < rate.easyslow - 0.1); });
test('pulls: quick hands can still win every single panic, even on Death Wish', () => { for (const m of MODES) assert.ok(worst[m + 'quick'][0] >= (['hard', 'death'].includes(m) ? 0.6 : 0.75), `${m}: ${worst[m + 'quick']}`); });
test('pulls: letting go loses on every mode', () => { for (const m of MODES) story.beats.forEach((b, i) => b.panics.forEach((p, k) => assert.equal(duel(m, i, k, () => null, 3), 'let go'))); });
