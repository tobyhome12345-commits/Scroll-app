// Finding the wrong detail. Pure logic, no screen.
//
// Some posts hide ONE thing that can't be true, and the player has to press and
// hold on it. Where those things are is data (data/hunts.json); this file only
// knows how to read it.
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
