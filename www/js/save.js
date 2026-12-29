// Progress and settings, on this phone only.
const S = 'dontscroll.save', O = 'dontscroll.settings';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const save = {
  game: () => get(S), setGame: v => put(S, v),
  settings: () => Object.assign({ sound: true, buzz: true, plays: 0 }, get(O)), setSettings: v => put(O, v),
};
