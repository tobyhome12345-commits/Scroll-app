// Finding the wrong detail. Pure logic, no screen.
//
// On every mode but easy, a suspicious post hides ONE thing that can't be
// true, and the player has to press and hold on it. Where those things are is
// data (data/hunts.json); this file only knows how to read it.
import { cfg } from '../config.js';

// Spots are in picture units (400 wide, 888 tall): [x, y, r] is a circle,
// [x, y, w, h] a box around x, y. A detail can have several.
export function near(s, x, y) {
  const dx = Math.abs(x - s[0]), dy = Math.abs(y - s[1]);
  return s.length > 3 ? Math.hypot(Math.max(0, dx - s[2] / 2), Math.max(0, dy - s[3] / 2)) : Math.hypot(dx, dy) - s[2];
}
export function hit(spots, x, y, c = cfg.search) {
  return (spots || []).some(s => near(s, x, y) <= c.reach || Math.hypot(x - s[0], y - s[1]) <= c.least);
}

// A post, wearing its costume for this mode.
export function dress(post, ...looks) {
  const p = Object.assign({}, post); p.art = Object.assign({}, post.art);
  for (const L of looks) if (L) { const { art, ...rest } = L; Object.assign(p, rest); Object.assign(p.art, art); }
  // On short phones the picture is cropped. Make sure the crop never hides the detail.
  if (p.spots) { p.art.top = Math.min(...p.spots.map(s => s[1] - (s.length > 3 ? s[3] / 2 : s[2]))); p.art.low = Math.max(...p.spots.map(s => s[1] + (s.length > 3 ? s[3] / 2 : s[2]))); }
  return p;
}

// ── harder panics ──────────────────────────────────────
// Which distraction to stack on which, and what it says.
// (Two at once is a lot, so it never lasts longer than 7.5 seconds. Pop-up
// plus hands is the meanest pair, so 5.)
const PARTNER = {
  loading: ['cute', null], cute: ['hands', null], notice: ['hands', ['this way!', 'come on!', 'hey!']],
  hands: ['loading', ['let me!', 'nearly got you', 'let go']], rewind: ['loading', ['going back', 'nearly there', 'let go']], sleepy: ['loading', ['shhh', 'shhh', 'shhh']],
};
const LULLS = ['ok. you win.', 'fine. all done.', 'that’s it. well done.'];
// panic: list of phases. next: another panic to chain on (death wish).
export function harden(panic, rules, next, n = 0) {
  const two = p => {
    if (!rules.double || !p.distraction || Array.isArray(p.distraction)) return p;
    const [name, says] = PARTNER[p.distraction]; return Object.assign({}, p, { time: Math.min(p.time, p.distraction === 'cute' ? 5 : 7.5), distraction: [p.distraction, name], texts: [p.text || null, says] });
  };
  let out = panic.map((p, i) => i === panic.length - 1 || !p.distraction ? two(p) : p);
  // It says you've won. You haven't.
  if (rules.chain && next) out = out.concat([{ time: 1.7, pull: 0.3, lull: LULLS[n % LULLS.length] }], next.filter(p => p.distraction).slice(0, 2).map(p => Object.assign({}, p, { time: Math.min(p.time, 7) })));
  return out;
}
export const LIES = ['LET GO TO WIN', 'NEW RULE: SWIPE', 'WRONG POST', 'THIS ONE’S FINE', 'YOU MISSED IT', 'FINGERS OFF'];
