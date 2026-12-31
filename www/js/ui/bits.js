// The bits and pieces round a puzzle, made once and handed to the stylesheet:
// a page out of your notebook, a strip of sticky tape, speech balloons, pins and staples.
import { Ink, poly, rnd } from '../art/ink.js';
import { staple, pin, tape } from '../art/paper.js';
const S = Math.sin;
const pic = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); const P = new Ink(g, 0); P.amp = 0.8; fn(P, P.C); return `url(${c.toDataURL('image/png')})`; };
const run = (n, f) => Array.from({ length: n }, (_, i) => f(i));

export function bits(set) {
  // Ripped out of a spiral notebook: the holes along the top tore open. (The pattern repeats every 24.)
  const page = (fill, holes) => pic(96, 96, 3, (P, C) => {
    const top = []; for (let i = 0; i < (holes ? 5 : 0); i++) { const x = 6 + i * 17; top.push([x, 4.6 + rnd(i) * 1.4, true], [x + 9.6, 4 + rnd(i + 4) * 1.6, true], [x + 8.4, 12, false], [x + 9.4, 17.6, false], [x + 13.2, 19.4, false], [x + 16.6, 17.2, false], [x + 17.2, 12, false], [x + 15.6, 4.6, true]); }
    const d = [...(holes ? top : [[6, 5, true], [48, 6, false]]), [91, 5, true], [91.6, 48, false], [91, 88, true], ...run(9, i => [82 - i * 9, 88 + (rnd(i + 11) - 0.5) * 1.6, false]), [5, 88, true], [4.6, 44, false]]; P.flat(d.map(p => [p[0] + 1.6, p[1] + 5, p[2]]), '#17111c', 0.42); P.shape(d, fill(C), { ink: 3 });
  });
  set('page', page(C => C.t('cream', 0.25), true)); set('pagef', '#fbf2dd');
  // Sticky tape, torn off with your teeth.
  set('strip', pic(96, 96, 3, (P, C) => { const z = (x, s) => run(9, i => [x + (i % 2 ? 6 : 0) * s, 7 + i * 10, true]), d = [...z(4, 1), ...z(92, -1).reverse()]; P.flat(d.map(p => [p[0] + 1.5, p[1] + 5, true]), '#17111c', 0.4); P.shape(d, C.t('gold', 0.34), { ink: 3 }); P.flat(poly(13, 12, 84, 12, 84, 17, 13, 17), 'white', 0.5); }));
  // Speech. The feed's pretend friend talks in neat, clean, round balloons…
  const balloon = (fill, line = 'ink') => pic(96, 96, 3, (P, C) => { const f = fill(C), d = [[5, 20], [9, 8], [22, 5], [48, 4.6], [74, 5], [87, 8], [91, 20], [91.4, 46], [91, 72], [87, 84], [74, 88], [48, 88.4], [22, 88], [9, 84], [5, 72], [4.6, 46]]; P.at(1.4, 4.6, 1, 0, () => P.flat(d, '#17111c', 0.4)); P.shape(d, f, { ink: 3.6, line }); });
  const tail = (fill, s) => pic(34, 30, 3, (P, C) => P.at(17, 0, [s, 1], 0, () => { const d = [[-11, 0, true], [-13, 14], [-15, 25, true], [2, 18], [9, 0, true]]; P.shape(d, fill(C), { ink: 3.6 }); P.flat(poly(-9, -4, 7.4, -4, 6.4, 3, -9.4, 3), fill(C)); }));
  const white = () => '#fffaf0', gold = C => C.gold, red = C => C.red; set('bal', balloon(white)); set('tail', tail(white, 1)); set('tail-red', tail(red, 1));
  // …and shouts when it's been caught out.
  set('bal-red', pic(96, 96, 3, P => { const e = (x0, y0, x1, y1, nx, ny) => run(4, i => i).flatMap(i => { const u = i / 4, v = (i + 0.5) / 4; return [[x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, true], [x0 + (x1 - x0) * v + nx * 7, y0 + (y1 - y0) * v + ny * 7, true]]; }), d = [...e(4, 4, 92, 4, 0, 1), ...e(92, 4, 92, 88, -1, 0), ...e(92, 88, 4, 88, 0, -1), ...e(4, 88, 4, 4, 1, 0)]; P.at(1.4, 4.6, 1, 0, () => P.flat(d, '#17111c', 0.4)); P.shape(d, 'red', { ink: 3.4 }); }));
  // Things you could say: thick card, with a tail pointing at you.
  set('tail-ask', pic(34, 30, 3, (P, C) => P.at(17, 0, [-1, 1], 0, () => { const d = [[-11, 0, true], [-13, 12], [-15, 22, true], [2, 15], [9, 0, true]]; P.at(0, 4, 1, 0, () => P.shape(d, C.t('gold', -0.36), { ink: 3.6 })); P.shape(d, gold(C), { ink: 3.2 }); P.flat(poly(-9, -4, 7.4, -4, 6.4, 3, -9.4, 3), C.t('gold', -0.36)); })));
  // What holds each comment up.
  set('fix0', pic(44, 26, 3, P => tape(P, 22, 12, 36, -0.12, { h: 14, a: 0.95 }))); set('fix1', pic(44, 26, 3, P => pin(P, 22, 12, 'red', 1.15))); set('fix2', pic(44, 26, 3, P => staple(P, 22, 12, 0.12, 1.2))); set('fix3', pic(44, 26, 3, P => pin(P, 22, 12, 'teal', 1.15))); set('fix4', pic(44, 26, 3, (P, C) => tape(P, 22, 12, 36, 0.14, { h: 14, a: 0.95, color: C.t('teal', 0.45) })));
  // A little card with one word on it.
  set('word', pic(96, 96, 3, (P, C) => { const d = [[6, 6, true], [40, 4], [90, 5, true], [91, 50], [90, 86, true], [46, 88], [5, 87, true], [4, 40]]; P.at(1.6, 5, 1, 0, () => P.flat(d, '#17111c', 0.42)); P.shape(d, C.t('cream', 0.2), { ink: 3.6 }); }));
  set('word-gold', pic(96, 96, 3, (P, C) => { const d = [[6, 6, true], [40, 4], [90, 5, true], [91, 50], [90, 86, true], [46, 88], [5, 87, true], [4, 40]]; P.at(1.6, 5, 1, 0, () => P.flat(d, '#17111c', 0.42)); P.shape(d, 'gold', { ink: 3.6 }); }));
  set('wire', pic(120, 34, 3, P => { for (const [w, c] of [[4.4, 'ink'], [1.9, 'cream']]) P.stroke([6, 33, 32, 17, 60, 3, 90, 18, 114, 33], w, c, { flat: true }); }));
  set('line', pic(120, 14, 3, P => { const d = []; for (let i = 0; i <= 12; i++) d.push(i * 10, 6 + S(i / 12 * 6.283) * 1.2); P.stroke(d, 4.4, 'ink', { flat: true }); P.stroke(d, 1.9, 'cream', { flat: true }); }));
  // The feed's boards. Smart to begin with; then chewed, torn, and stuck back together.
  const board = n => pic(96, 96, 3, (P, C) => {
    const r = (i, a) => (rnd(i * 1.7 + n) - 0.5) * a, top = n < 3 ? [[8, 5, true], [48, 4], [88, 5, true]] : run(9, i => [6 + i * 10.6, 5 + r(i, 6), true]), rt = n === 2 ? [[91, 30, true], [80, 40, false], [91, 52, true]] : n > 2 ? run(5, i => [i % 2 ? 84 : 91, 20 + i * 14, true]) : [[92, 46]], bot = n < 2 ? [[88, 89, true], [48, 90], [8, 89, true]] : run(n > 2 ? 9 : 5, i => [90 - i * (n > 2 ? 10.4 : 20.6), 88 + r(i + 20, n > 2 ? 7 : 3.4), true]), d = [...top, ...rt, ...bot];
    P.at(1.6, 5, 1, 0, () => P.flat(d, '#17111c', 0.42)); P.shape(d, n > 1 ? 'white' : C.t('gold', -0.36), { ink: 3.8 }); P.shape(n > 1 ? d.map(([x, y, c]) => [48 + (x - 48) * 0.93, 47 + (y - 47) * 0.93, c]) : d.map(([x, y, c]) => [x, y > 60 ? y - 5 : y, c]), n > 3 ? C.t('gold', -0.1) : 'gold', { ink: n > 1 ? 0 : 2.6 });
  });
  for (const n of [1, 2, 3, 4]) set('mo' + n, board(n));
  // The date on every post: a swing tag, with a hole and a bit of thread.
  const tag = c => pic(110, 96, 3, (P, C) => { const d = [[20, 5, true], [70, 6], [105, 5, true], [105.6, 48], [105, 88, true], [60, 89], [20, 88, true], [4, 64, true], [4, 30, true]]; P.at(1.5, 5, 1, 0, () => P.flat(d, '#17111c', 0.42)); P.shape(d, c, { ink: 4.2, shade: [0, 4] }); P.oval(20, 47, 7.4, 10.4, C.t(c, 0.72), { ink: 0 }); P.oval(20, 47, 4.6, 6.6, 'ink', { ink: 0 }); });
  set('tag-red', tag('red')); set('tag-teal', tag('teal')); set('thread', pic(30, 24, 3, P => { for (const [w, c] of [[4, 'ink'], [1.8, 'cream']]) P.stroke([26, 17, 15, 11, 4, 3], w, c, { flat: true }); for (const [w, c] of [[4, 'ink'], [1.8, 'cream']]) P.stroke([26, 18, 14, 18, 5, 14], w, c, { flat: true }); }));
  // A sign held up from under the stage, on two sticks.
  set('sign', pic(96, 96, 3, (P, C) => { const d = [[5, 6, true], [30, 4], [62, 5], [91, 4, true], [92, 46], [91, 82, true], [50, 84], [5, 83, true], [4, 44]]; P.at(1.4, 7, 1, 0, () => P.shape(d, C.t('wood', -0.1), { ink: 4 })); P.shape(d, C.t('cream', 0.1), { ink: 3.4 }); for (const [x, y] of [[12, 12], [84, 12], [12, 76], [84, 76]]) { P.dot(x, y, 2.6, 'ink'); P.dot(x - 0.6, y - 0.7, 1, 'stone'); } }));
  set('stick', pic(16, 60, 3, (P, C) => { P.shape(poly(3, -4, 13, -4, 13, 64, 3, 64), 'wood', { ink: 3 }); P.stroke([6.4, 0, 6, 60], 1.4, C.t('wood', -0.3), { flat: true }); }));
}
