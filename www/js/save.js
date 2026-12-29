// Progress and settings, on this phone only.
const S = 'dontscroll.save', O = 'dontscroll.settings', P = 'dontscroll.progress';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const save = {
  game: () => get(S), setGame: v => put(S, v),
  settings: () => Object.assign({ sound: true, buzz: true, calm: false, plays: 0 }, get(O)), setSettings: v => put(O, v),
  // What's been reached: {acts:{level:n}, found:{key:true}, endings:{kind:true}, tutorial:true}
  progress: () => Object.assign({ acts: {}, found: {}, endings: {} }, get(P)),
  edit(fn) { const p = save.progress(); fn(p); put(P, p); return p; },
  reach: (level, act) => save.edit(p => { p.acts[level] = Math.max(p.acts[level] || 0, act); }),
  find: id => save.edit(p => { p.found[id] = true; }),
  wipe() { put(S, null); put(P, null); },
};
