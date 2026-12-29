// Progress and settings, on this phone only.
import { rank } from './config.js';
const S = 'dontscroll.save', O = 'dontscroll.settings', P = 'dontscroll.progress';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const save = {
  game: () => get(S), setGame: v => put(S, v),
  settings: () => Object.assign({ sound: true, buzz: true, calm: false, plays: 0, mode: 'medium' }, get(O)), setSettings: v => put(O, v),
  // What's been reached: {acts:{level:n}, found:{key:true}, best:{key:hardest mode it was found on},
  //   endings:{kind:true}, tutorial:true, learned:{skill:true}, beaten:{mode:true}}
  progress: () => Object.assign({ acts: {}, found: {}, best: {}, endings: {}, learned: {}, beaten: {} }, get(P)),
  edit(fn) { const p = save.progress(); fn(p); put(P, p); return p; },
  reach: (level, act) => save.edit(p => { p.acts[level] = Math.max(p.acts[level] || 0, act); }),
  find: (id, mode) => save.edit(p => { p.found[id] = true; p.best[id] = Math.max(p.best[id] || 0, rank(mode)); }),
  learn: list => save.edit(p => { for (const t of list) p.learned[t] = true; }),
  // Has anyone ever moved past the difficulty slider on this phone?
  chosen: () => !!(get(O) || {}).mode,
  // From before there were difficulties: the old tutorial already taught these.
  upgrade() { const p = save.progress(); if ((p.tutorial || Object.keys(p.found).length) && !Object.keys(p.learned).length) save.learn(['scroll', 'fight', 'loading', 'notice', 'cute']); },
  wipe() { put(S, null); put(P, null); },
};
