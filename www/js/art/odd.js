// Helpers for the harder versions of a suspicious post.
//
//   art.fair = 1      the obvious thing (the big shadow, the writing) stays
//                     hidden until the player has found what's really wrong
//   art.odd  = 'x'    which wrong detail is hidden in this one. Each scene
//                     draws its own; the spots live in data/hunts.json
import { clamp01 } from './ink.js';

// How much of the obvious thing is showing.
export const hid = (o, wake) => o.fair ? clamp01(((wake || 0) - 0.15) * 1.7) : 1;
// Something that only shows for a moment, over and over: 0→1→0, every
// `every` seconds, for `len` seconds. at = where in the loop it starts.
export const blip = (t, every, len, at = 0.42) => { const u = ((t - at * every) % every + every) % every; return u < len ? Math.min(1, u / 0.14, (len - u) / 0.14) : 0; };
export const faded = (P, a, fn) => { if (a <= 0.01) return; if (a >= 0.99) return fn(); P.g.save(); P.g.globalAlpha *= a; fn(); P.g.restore(); };
// The somebody in the tutorial's posts. Plain to see on easy; if the post has a
// wrong detail of its own (o.odd), nobody's there until you've found it.
export const there = (o, v) => !o.who || v.hide ? 0 : o.odd ? Math.min(1, (v.wake || 0) * 1.6) : 1;
