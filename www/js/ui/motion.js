// Paper doesn't glide. It gets moved, a bit at a time, by somebody's hands. So
// everything here jumps from pose to pose, about fifteen times a second.
// (Reduced flashing: no poses, no tilting, just a quick quiet change.)
export const calm = () => document.body.classList.contains('calm');
const el = (cls, to) => { const e = document.createElement('div'); e.className = cls; if (to) to.append(e); return e; };

// list: what it looks like in each pose. ms: how long the whole thing takes.
export function poses(e, list, ms = 300, { delay = 0, hold = false } = {}) {
  if (!e || !e.animate) return Promise.resolve(); if (calm()) { list = [list[list.length - 1]]; ms = 1; delay = 0; if (!hold) return Promise.resolve(); }
  const a = e.animate(list.length > 1 ? list.map(p => Object.assign({ easing: 'steps(1, end)' }, p)) : [list[0], list[0]], { duration: ms, delay, fill: hold ? 'both' : 'backwards' }); return a.finished.catch(() => {});
}

// ── things that open ─────────────────────────────────────
// A sheet that arrives folded in half, and opens downwards. hinge: a box holding just the sheet.
export function unfold(hinge) {
  const s = hinge.firstElementChild, half = { clipPath: 'inset(-90px -40px 50% -40px)' }, all = { clipPath: 'inset(-90px -40px -40px -40px)' };
  if (calm()) return hinge.animate([{ opacity: 0 }, { opacity: 1 }], 160); const flap = el('flap', hinge), T = 330;
  poses(s, [half, half, half, half, all, all], T); poses(hinge, [{ transform: 'translateY(46px) rotate(-4deg)' }, { transform: 'translateY(8px) rotate(-1.6deg)' }, { transform: 'rotate(-.8deg)' }, { transform: 'rotate(.4deg)' }, { transform: 'rotate(.7deg) scale(1.012, .99)' }, { transform: 'none' }], T);
  return poses(flap, [178, 178, 118, 62, 14, 14].map((a, i) => ({ transform: `rotateX(${a}deg)`, opacity: i > 4 ? 0 : 1 })), T).then(() => flap.remove());
}
// Springs up from the bottom edge like a page in a pop-up book.
export const popUp = (e, ms = 320, delay = 0) => poses(e, [{ transform: 'rotateX(-88deg)', opacity: 0 }, { transform: 'rotateX(-58deg)' }, { transform: 'rotateX(-16deg) scaleY(1.05)' }, { transform: 'rotateX(12deg) scaleY(1.03)' }, { transform: 'rotateX(-5deg)' }, { transform: 'none' }], ms, { delay });
// Dropped on to the table.
export const drop = (e, a = -8, delay = 0, ms = 260) => poses(e, [{ transform: `translate(${-a * 3}px, -120px) rotate(${a * 2.4}deg) scale(1.25)`, opacity: 0 }, { transform: `translate(${-a}px, -34px) rotate(${a}deg) scale(1.13)`, opacity: 1 }, { transform: `rotate(${-a * 0.3}deg) scale(.97)` }, { transform: `rotate(${a * 0.12}deg) scale(1.01)` }, { transform: 'none' }], ms, { delay });
// Stuck on with tape: a slap and a wobble.
export const slap = (e, a = 5, delay = 0) => poses(e, [{ transform: `rotate(${a * 3}deg) scale(1.5)`, opacity: 0 }, { transform: `rotate(${-a}deg) scale(.92)`, opacity: 1 }, { transform: `rotate(${a * 0.4}deg) scale(1.04)` }, { transform: 'none' }], 230, { delay });
// Somebody's bumped the table.
export const rattle = (e, much = 5, n = 7) => poses(e, Array.from({ length: n + 1 }, (_, i) => { const k = 1 - i / n, s = i % 2 ? 1 : -1; return { transform: i === n ? 'none' : `translate(${(s * much * k).toFixed(1)}px, ${(-s * much * 0.5 * k * (i % 3 ? 1 : -1)).toFixed(1)}px) rotate(${(s * much * 0.16 * k).toFixed(2)}deg)` }; }), n * 48);
// One page of a folder, swapped for the next.
export const turn = e => poses(e, [{ transform: 'translateX(34px) rotate(1.6deg)', opacity: 0.2 }, { transform: 'translateX(12px) rotate(.7deg)' }, { transform: 'translateX(-5px) rotate(-.4deg)' }, { transform: 'none' }], 190);
// Folds itself up and drops out of sight.
export const putAway = e => calm() ? e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished.catch(() => {}) : poses(e, [{ transform: 'none' }, { transform: 'translateY(26px) rotate(2deg) scaleY(.8)' }, { transform: 'translateY(38vh) rotate(5deg) scaleY(.5)' }, { transform: 'translateY(110vh) rotate(9deg) scaleY(.4)' }], 180, { hold: true });
// A sign on chains: let down from the top, a bit crooked, and it takes a moment to settle.
const SWAY = (a, n = 6) => Array.from({ length: n }, (_, i) => ({ transform: i === n - 1 ? 'none' : `rotate(${(a * Math.cos(i * 2.2) * (1 - i / n)).toFixed(2)}deg)` }));
export const hang = e => calm() ? e.animate([{ opacity: 0 }, { opacity: 1 }], 160) : poses(e, [{ transform: 'translateY(-105vh) rotate(-3deg)' }, { transform: 'translateY(-48vh) rotate(-2.6deg)' }, { transform: 'translateY(-9vh) rotate(-1.4deg)' }, { transform: 'translateY(9px) rotate(1.5deg)' }, { transform: 'translateY(-4px) rotate(1deg)' }, { transform: 'rotate(-.8deg)' }, { transform: 'rotate(.3deg)' }, { transform: 'none' }], 430, { delay: 70 });
export const swing = (e, a = 1.7) => poses(e, SWAY(a), 420);
export const unhook = e => calm() ? putAway(e) : poses(e, [{ transform: 'translateY(8px) rotate(.8deg)' }, { transform: 'translateY(-34vh) rotate(2deg)' }, { transform: 'translateY(-110vh) rotate(3deg)' }], 180, { hold: true });
export const flip = (e, fn) => { if (calm()) return fn(); poses(e, [{ transform: 'scaleX(.55) rotate(-1.4deg)' }, { transform: 'scaleX(.08)' }], 110).then(() => { fn(); poses(e, [{ transform: 'scaleX(.4)' }, { transform: 'scaleX(1.08) rotate(1deg)' }, { transform: 'none' }], 170); }); };

// ── paper behind real words ──────────────────────────────
// Draws a sheet of card behind an element, however big it turns out to be.
// fn(P, w, h) draws in the element's own pixels. over: how far it may spill.
import { Ink } from '../art/ink.js';
export function backing(e, fn, { over = 30, k } = {}) {
  const c = document.createElement('canvas'); c.className = 'backing'; e.prepend(c); let W = 0, H = 0;
  const paint = () => { const w = e.offsetWidth, h = e.offsetHeight; if (!w || w === W && h === H) return; W = w; H = h; const s = k || Math.min(2.2, window.devicePixelRatio || 1); c.width = Math.round((w + over * 2) * s); c.height = Math.round((h + over * 2) * s); Object.assign(c.style, { left: -over - e.clientLeft + 'px', top: -over - e.clientTop + 'px', width: w + over * 2 + 'px', height: h + over * 2 + 'px' }); const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, over * s, over * s); const P = new Ink(g, 0); fn(P, w, h); };
  paint(); const o = new ResizeObserver(paint); o.observe(e); return { again() { W = 0; paint(); }, c };
}
