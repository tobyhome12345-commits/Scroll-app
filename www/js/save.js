// Progress and settings, on this phone only.
import { rank } from './config.js';
const S = 'dontscroll.save', O = 'dontscroll.settings', P = 'dontscroll.progress';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const save = {
  game: () => get(S), setGame: v => put(S, v),
  // music: on or off. tuneVol, fxVol: how loud (0 to 1). style: who's playing. tidy: menus with less in them. (There used to be one switch for all sound.)
  settings: () => { const o = get(O), old = o && o.sound === false && o.fxVol === undefined ? { music: false, fxVol: 0 } : null; return Object.assign({ music: true, tuneVol: 0.8, fxVol: 0.8, style: 'box', buzz: true, calm: false, tidy: false, plays: 0, mode: 'medium' }, old, o); }, setSettings: v => put(O, v),
  // What's been reached: {acts:{level:n}, found:{key:true}, best:{key:hardest mode it was found on},
  //   endings:{kind:true}, runs:how many times it's been finished, intro:true, learned:{skill:true}, beaten:{mode:true}}
  progress: () => Object.assign({ v: 3, acts: {}, found: {}, best: {}, endings: {}, learned: {}, beaten: {}, notes: [], runs: 0 }, get(P)),
  edit(fn) { const p = save.progress(); fn(p); put(P, p); return p; },
  reach: (level, act) => save.edit(p => { p.acts[level] = Math.max(p.acts[level] || 0, act); }),
  find: (id, mode) => save.edit(p => { p.found[id] = true; p.best[id] = Math.max(p.best[id] || 0, rank(mode)); }),
  learn: list => save.edit(p => { for (const t of list) p.learned[t] = true; }),
  // Has anyone ever moved past the difficulty slider on this phone?
  chosen: () => !!(get(O) || {}).mode,
  // From an older version? The story has been rebuilt since, so a half-played
  // game can't carry on where it was. Endings, difficulties and settings stay.
  // Returns true if there's something to tell the player about.
  upgrade() {
    const g = get(S), p = get(P), old = g && g.v !== 3, been = p && !p.v; if (old) put(S, null); if (!p) return !!old; if (!been) return !!old;
    save.edit(p => { p.v = 3; p.acts = {}; p.found = {}; p.best = {}; p.learned = {}; if (p.endings && Object.keys(p.endings).length) p.veteran = true; }); return true;
  },
  wipe() { put(S, null); put(P, null); },
};
