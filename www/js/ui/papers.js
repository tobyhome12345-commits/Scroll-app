// Everybody on the feed writes on their own sort of paper. Mr Pell's is a bread
// bag, Dez's is squared, Nana Bo has sewn round hers. It goes by who's posting
// and nothing else: a post with something wrong in it looks just like the rest.
import { Ink, poly, rnd } from '../art/ink.js';
import { sheet } from './skins.js';

const S = Math.sin;
export const WHO = { 'pell.bakes': 'pell', 'dez.fixes.it': 'dez', 'nana.bo': 'nana', 'soup.official': 'soup', 'harbour.diary': 'harbour', 'juno.and.co': 'juno', 'more.': 'more', 'last.bus.47': 'bus', 'flat.9b': 'flat', 'nightowl_ines': 'owl', 'mrs_okafor': 'post', 'pigeon.council': 'coo', 'spin.cycle': 'wash',
  // People you only meet in the comments. They get one each as well, so a funny bit of paper never means a funny sort of person.
  gull_facts: 'gull', 'fern.next.door': 'fern', 'tim.tam.tom': 'wrap', dad_of_dez: 'till', happy_person_1: 'dots', happy_person_2: 'wave', definitely_dez: 'brown' };

// Edges run round a 96 box; the corners are 24, and whatever's between them repeats.
const run = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const teeth = (y, up, n = 12) => run(n + 1, i => [i * 96 / n, y + (i % 2 ? up : 0), true]);
const face = (P, d, fill, o = {}) => { P.shape(d.map(p => [p[0], p[1] + 3.6, p[2]]), P.C.t(P.C[fill] || fill, -0.34), { ink: 3.8 }); P.shape(d, fill, { ink: 3.2, shade: o.shade === undefined ? [0, 4] : o.shade }); };
const plain = [[5, 6, true], [30, 4], [62, 5], [90, 4, true], [92, 34], [90, 60], [91, 88, true], [60, 89.4], [30, 87.6], [5, 88.6, true], [4, 60], [6, 30]];
const dashes = (P, c, w = 3) => { for (let i = 0; i < 8; i++) { const a = 6 + i * 12; P.stroke([a, 13, a + 6, 13], w, c, { flat: true }); P.stroke([a, 79, a + 6, 79], w, c, { flat: true }); P.stroke([13, a - 4, 13, a + 2], w, c, { flat: true }); P.stroke([83, a - 4, 83, a + 2], w, c, { flat: true }); } };
const SKINS = {
  pell(P, C) { const c = C.t('brown', 0.74); face(P, [...teeth(9, -5), [91, 88, true], [60, 89], [30, 88], [5, 88, true]], c); P.stroke([10, 20, 86, 20], 2, C.t('brown', 0.3), { flat: true }); return c; },
  dez(P, C) { const c = C.t('sage', 0.62); face(P, plain, c); P.clip(plain, () => { for (let i = 0; i < 4; i++) { P.stroke([12 + i * 24, 0, 12 + i * 24, 92], 1.6, C.t('teal', 0.35), { flat: true }); P.stroke([0, 12 + i * 24, 96, 12 + i * 24], 1.6, C.t('teal', 0.35), { flat: true }); } }); P.pen(P.line(plain, true), 3.2); return c; },
  nana(P, C) { const c = C.t('pink', 0.42); face(P, plain, c); dashes(P, 'red'); return c; },
  soup(P, C) { const c = C.t('cream', 0.5); face(P, plain, c); return c; },
  harbour(P, C) { const c = C.t('cream', 0.45); face(P, plain, c); P.clip(plain, () => { for (let i = -1; i < 9; i++) { const k = i % 2 ? 'red' : 'teal', x = i * 12; P.flat(poly(x, 0, x + 6, 0, x + 2, 11, x - 4, 11), k); P.flat(poly(x, 81, x + 6, 81, x + 2, 92, x - 4, 92), k); } }); P.pen(P.line(plain, true), 3.2); return c; },
  juno(P, C) { face(P, plain, 'white'); return C.white; },
  more(P, C) { const d = [[5, 16], [6, 6], [16, 4], [48, 4], [80, 4], [90, 6], [92, 16], [92, 46], [92, 76], [90, 87], [80, 89], [48, 89], [16, 89], [6, 87], [4, 76], [4, 46]]; face(P, d, C.t('gold', 0.34), { shade: 0 }); return C.t('gold', 0.34); },
  bus(P, C) { const c = C.t('teal', 0.72), d = [[5, 4, true], [91, 4, true], ...run(7, i => [i % 2 ? 86 : 92, 16 + i * 10, true]), [91, 88, true], [5, 88, true], ...run(7, i => [i % 2 ? 10 : 4, 76 - i * 10, true])]; face(P, d, c); return c; },
  flat(P, C) { const c = C.t('cream', 0.72); face(P, [[5, 5, true], [48, 4], [91, 5, true], [92, 46], ...teeth(88, -5).reverse(), [4, 46]], c, { shade: 0 }); return c; },
  owl(P, C) { const c = C.t('navy', 0.8); face(P, plain, c); return c; },
  post(P, C) { const c = C.t('gold', 0.66); face(P, plain, c); P.stroke([12, 12, 84, 12], 2.2, C.t('gold', 0.1), { flat: true }); return c; },
  coo(P, C) { const c = C.t('stone', 0.66); face(P, plain, c); P.pen(P.line(plain.map(p => [48 + (p[0] - 48) * 0.84, 46 + (p[1] - 46) * 0.82, true]), true), 2, C.t('stone', -0.3)); return c; },
  gull(P, C) { const c = C.t('teal', 0.8); face(P, plain, c); P.clip(plain, () => { P.flat(poly(0, 0, 96, 0, 96, 15, 0, 15), C.t('teal', 0.3)); for (let i = 0; i < 9; i++) P.oval(i * 12, 15, 7, 5, c, { ink: 0 }); }); P.pen(P.line(plain, true), 3.2); return c; },
  fern(P, C) { const c = C.t('sage', 0.45), d = [...run(9, i => [4 + i * 11, 6 + (rnd(i + 3) - 0.5) * 6, true]), ...run(7, i => [91 + (rnd(i + 9) - 0.5) * 4, 14 + i * 12, true]), ...run(9, i => [92 - i * 11, 88 + (rnd(i + 30) - 0.5) * 5, true]), ...run(7, i => [5 + (rnd(i + 50) - 0.5) * 4, 84 - i * 12, true])]; face(P, d, c); return c; },
  wrap(P, C) { const c = C.t('red', 0.62), d = [[5, 5, true], [91, 5, true], ...run(8, i => [i % 2 ? 87 : 93, 10 + i * 10.6, true]), [91, 88, true], [5, 88, true], ...run(8, i => [i % 2 ? 9 : 3, 83 - i * 10.6, true])]; face(P, d, c); for (const x of [14, 18, 78, 82]) P.stroke([x, 8, x, 86], 2, C.t('red', 0.2), { flat: true }); return c; },
  till(P, C) { const c = C.t('cream', 0.6); face(P, [...teeth(8, -4, 12), ...teeth(86, 4, 12).reverse()], c, { shade: 0 }); return c; },
  dots(P, C) { const c = C.t('pink', 0.55); face(P, plain, c); for (let i = 0; i < 8; i++) { P.dot(6 + i * 12, 13, 2.8, C.t('red', 0.15)); P.dot(6 + i * 12, 81, 2.8, C.t('red', 0.15)); } return c; },
  wave(P, C) { const c = C.t('gold', 0.55), d = [...run(8, i => [4 + i * 12.4, i % 2 ? 9 : 4]), ...run(6, i => [i % 2 ? 87 : 92, 18 + i * 13]), ...run(8, i => [91 - i * 12.4, i % 2 ? 84 : 89]), ...run(6, i => [i % 2 ? 9 : 4, 80 - i * 13])]; face(P, d, c); return c; },
  brown(P, C) { const c = C.t('wood', 0.66); face(P, plain, c); for (const y of [12, 82]) P.stroke([4, y, 92, y], 2, C.t('wood', 0.3), { flat: true }); return c; },
  wash(P, C) { face(P, plain, 'white'); for (const y of [10, 82]) for (let i = 0; i < 8; i++) P.stroke([4 + i * 12, y - 2.4, 10 + i * 12, y + 2.4], 2.2, C.t('teal', 0.2), { flat: true }); return C.white; },
};
// Little things stuck on the top edge, over on the right where there's nothing to read.
const BITS = {
  juno: P => { const C = P.C, c = C.t('gold', 0.55); P.at(40, 24, 1, 0.07, () => { P.flat(poly(-29, -7, 31, -7, 31, 12, -29, 12), '#17111c', 0.18); P.flat([[-30, 10, true], [-27, 5, true], [-31, 0, true], [-27, -5, true], [-30, -10, true], [30, -10, true], [27, -5, true], [31, 0, true], [27, 5, true], [30, 10, true]], c, 0.92); P.stroke([-26, -5, 26, -6], 2, 'white', { flat: true }); }); },
  soup: P => { const C = P.C; for (const s of [-1, 1]) P.at(40 + s * 17, 38, [s, 1], 0, () => { P.shape([[-13, 6, true], [-6, -20, true], [2, -27], [15, 6, true]], s < 0 ? 'white' : 'red', { ink: 3.2 }); P.shape([[-7, 4, true], [-2, -14, true], [8, 4, true]], C.t('pink', 0.1), { ink: 0 }); }); },
  dez: P => { P.at(56, 24, 1, 0.3, () => { P.oval(1, 2, 11, 11, '#17111c', { ink: 0 }); P.oval(0, 0, 10, 10, P.C.t('stone', 0.2), { ink: 3 }); P.stroke([-6, -4, 6, 4], 3.4); }); },
  nana: P => { P.at(54, 24, 1, 0, () => { P.oval(0, 0, 11.5, 11.5, 'teal', { ink: 3, shade: 3 }); for (const [x, y] of [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]]) P.dot(x, y, 1.9, 'ink'); }); },
  pell: P => { P.at(50, 26, 1, -0.12, () => { P.shape([[-18, 0], [-13, -9], [0, -12], [13, -9], [18, 0], [12, 7], [0, 9], [-12, 7]], C2(P, 'wood', 0.1), { ink: 3, shade: 3 }); for (const x of [-8, 0, 8]) P.stroke([x - 2, -6, x + 2, 0], 2.4, P.C.t('wood', -0.3), { flat: true }); }); },
  harbour: P => { P.at(56, 20, 1, 0.06, () => { P.shape([...run(6, i => [-13 + i * 5.2, -15 + (i % 2 ? 2 : 0), true]), ...run(7, i => [13 + (i % 2 ? -2 : 0), -13 + i * 5, true]), ...run(6, i => [13 - i * 5.2, 17 - (i % 2 ? 2 : 0), true]), ...run(7, i => [-13 + (i % 2 ? 2 : 0), 15 - i * 5, true])], 'white', { ink: 2.4 }); P.flat(poly(-9, -10, 9, -10, 9, 12, -9, 12), P.C.t('teal', 0.2)); P.flat(poly(-3, 10, -2, -5, 3, -5, 4, 10), 'red'); P.dot(0.5, -7, 2.6, 'gold'); }); },
  more: P => { P.at(56, 22, 1, 0.1, () => { P.oval(0, 0, 13, 13, 'red', { ink: 3 }); P.dot(-4, -2.4, 1.9, 'cream', 2.4); P.dot(4, -2.4, 1.9, 'cream', 2.4); P.stroke([-5, 3.4, 0, 6.6, 5, 3.4], 2.4, 'cream'); }); },
  bus: P => { P.at(54, 24, 1, 0, () => { P.oval(0, 0, 8, 8, 'ink', { ink: 0 }); P.oval(0, 1, 6, 6, P.C.t('teal', -0.55), { ink: 0 }); }); },
  owl: P => { for (const [x, y, r] of [[40, 24, 8], [60, 18, 5]]) P.at(x, y, r / 8, 0.2, () => P.shape(run(10, i => { const a = i / 10 * 6.283 - 1.57, q = i % 2 ? 4 : 9; return [Math.cos(a) * q, S(a) * q, true]; }), 'gold', { ink: 2.6 })); },
  coo: P => { P.at(52, 24, 1, -0.14, () => { P.shape([[-14, 6], [-6, -8], [10, -14, true], [4, 0], [-6, 10]], P.C.t('stone', 0.2), { ink: 2.8, shade: 2 }); P.stroke([-14, 6, 8, -11], 2); }); },
};
const C2 = (P, n, k) => P.C.t(n, k);
const url = c => `url(${c.toDataURL('image/png')})`, done = {};
// Make one, the first time it's needed. (warm: make the rest while nothing's going on.)
export function paperFor(user) {
  const k = WHO[user]; if (!k || done[k]) return k || ''; done[k] = 1; const R = document.documentElement.style; let fill = '';
  R.setProperty('--lb-' + k, url(sheet(96, 96, 2.25, P => { P.amp = 1; fill = SKINS[k](P, P.C); }))); R.setProperty('--lf-' + k, fill); R.setProperty('--lt-' + k, BITS[k] ? url(sheet(80, 44, 2.25, BITS[k])) : 'none'); return k;
}
// A comment, on whatever its writer had to hand.
export function scrapFor(e, user) { const k = paperFor(user); if (!k) return; e.classList.add('own'); e.style.setProperty('--sb', `var(--lb-${k})`); e.style.setProperty('--sf', `var(--lf-${k})`); }
export function warm() { const l = Object.keys(WHO).filter(u => !done[WHO[u]]); const next = () => { const u = l.shift(); if (!u) return; paperFor(u); setTimeout(next, 90); }; setTimeout(next, 700); }

// Scraps for comments: ripped out of something, each a bit different.
export function scraps(set) {
  const rip = (sd, tone) => P => { const C = P.C, side = (x0, y0, x1, y1, i0) => run(12, i => { const u = i / 12, e = i ? (rnd(sd * 9 + i0 + i) - 0.5) * 3.6 : 0; return [x0 + (x1 - x0) * u + (y1 === y0 ? 0 : e), y0 + (y1 - y0) * u + (y1 === y0 ? e : 0), true]; }), d = [...side(5, 6, 91, 6, 0), ...side(91, 6, 91, 88, 20), ...side(91, 88, 5, 88, 40), ...side(5, 88, 5, 6, 60)];
    P.flat(d.map(p => [p[0] + 1.6, p[1] + 5, true]), '#17111c', 0.42); P.shape(d, 'white', { ink: 3 }); P.shape(d.map(([x, y], i) => [48 + (x - 48) * (0.925 + rnd(i + sd) * 0.02), 47 + (y - 47) * (0.925 + rnd(i * 2 + sd) * 0.02), true]), tone(C), { ink: 0 }); };
  [C => C.cream, C => C.t('gold', 0.66), C => C.t('teal', 0.76), C => C.t('pink', 0.6)].forEach((t, i) => { let f; set('scrap' + i, url(sheet(96, 96, 2.25, P => { P.amp = 0.6; f = t(P.C); rip(i + 1, t)(P); }))); set('scrapf' + i, f); });
  // The pages between acts have their own: a patch off a quilt, a bookmark, a theatre ticket, a bit of the dark.
  const own = (n, sl, fn) => { let f; set(n, url(sheet(96, 96, 3, P => { P.amp = 0.8; f = fn(P, P.C); }))); set(n + 'f', f); };
  own('patch', 24, (P, C) => { face(P, plain, 'cream'); dashes(P, 'red'); return C.cream; });
  own('ribbon', 24, (P, C) => { const d = [[4, 6, true], [92, 5, true], [78, 47, true], [92, 89, true], [4, 88, true]]; face(P, d, 'teal'); return C.teal; });
  own('ticket', 24, (P, C) => { const c = C.t('gold', 0.42), d = [[5, 4, true], [91, 4, true], ...run(7, i => [i % 2 ? 85 : 92, 16 + i * 10, true]), [91, 88, true], [5, 88, true], ...run(7, i => [i % 2 ? 11 : 4, 76 - i * 10, true])]; face(P, d, c); return c; });
  own('night', 24, (P, C) => { const c = C.t('navy', -0.5); rip(9, () => c)(P); return c; });
  const strip = c => url(sheet(60, 26, 2.25, P => { P.at(30, 12, 1, 0, () => { P.flat(poly(-25, -6, 27, -6, 27, 10, -25, 10), '#17111c', 0.18); P.flat([[-26, 8, true], [-23, 3, true], [-27, -2, true], [-24, -8, true], [26, -8, true], [23, -3, true], [27, 2, true], [24, 8, true]], c(P.C), 0.93); P.stroke([-21, -4, 21, -4.6], 1.8, 'white', { flat: true }); }); }));
  set('sticky', strip(C => C.t('gold', 0.5))); set('sticky2', strip(C => C.t('teal', 0.45)));
}
