// Tap anybody in a picture and they squash, scrunch their eyes up and look
// surprised. The Junos in the feed only wobble, stiffly. They're cardboard. (The
// real one, on the pier, giggles.)
//   who: whose voice · my: how far up or down their middle is · r: how big they are
const S = Math.sin;
export const jelly = (who, fn, my, r) => (P, x, y, s = 1, p, ...o) => {
  const k = Array.isArray(s) ? Math.abs(s[1]) : s, t = P.prodded(who, x, y + my * k, r * k); if (t < 0) return fn(P, x, y, s, p, ...o);
  const e = Math.max(0, 1 - t / 0.8); if (who === 'juno' && !P.prod.real) return P.at(x, y + 190 * k, 1, S(t * 26) * 0.045 * e, () => fn(P, 0, -190 * k, s, p, ...o));
  const q = S(t * 15) * 0.1 * e, f = p && typeof p === 'object' ? { ...p, eyes: t < 0.26 ? 0 : 1, ...(who === 'juno' ? { mood: 'grin' } : {}) } : p; P.at(x, y, [1 + q, 1 - q], 0, () => fn(P, 0, 0, s, f, ...o));
};
