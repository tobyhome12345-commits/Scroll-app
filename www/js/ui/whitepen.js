// The album of endings is a scrapbook: black pages, and somebody's been at it
// with a white pen. Every page has its own scribbles, and they draw themselves
// round the card as it lands. (Units: the big card's box, 340 by 300. The card
// itself sits between 72 and 268, so everything lives in the margins.)
const S = Math.sin, TAU = Math.PI * 2;
const ring = (x, y, r, ry = r, from = -1.4, much = 1.06) => { const d = []; for (let i = 0; i <= 14; i++) { const a = from + i / 14 * TAU * much; d.push(x + Math.cos(a) * r, y + S(a) * ry); } return d; };
const star = (x, y, r) => { const d = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; d.push([x + Math.cos(a) * r, y + S(a) * r, true]); } return d; };
const heart = (x, y, r) => [[x, y + r, true], [x - r, y - r * 0.1], [x - r * 0.7, y - r * 0.9], [x, y - r * 0.3, true], [x + r * 0.7, y - r * 0.9], [x + r, y - r * 0.1], [x, y + r, true]];
const zig = (x, y, w, h, n) => Array.from({ length: n + 1 }, (_, i) => [x + w * i / n, y + (i % 2 ? h : 0), true]);
const hop = (x, y, w) => [x, y, x + w * 0.25, y - w * 0.3, x + w * 0.5, y, x + w * 0.75, y - w * 0.3, x + w, y];
const arrow = (d, a) => { const n = d.length, x = d[n - 2], y = d[n - 1]; return [d, [[x + Math.cos(a - 0.5) * 11, y + S(a - 0.5) * 11, true], [x, y, true], [x + Math.cos(a + 0.5) * 11, y + S(a + 0.5) * 11, true]]]; };
// Each one: [strokes, words]. words: [text, x, y, size, colour, tilt, when]
const PAGES = {
  shadow: [[
    ...arrow([24, 74, 30, 96, 58, 104, 74, 98], Math.PI * 0.93), [[14, 150, true], [30, 128, true], [38, 156, true], [22, 172, true], [14, 150, true]], [[44, 180, true], [56, 168, true], [60, 190, true], [44, 180, true]], [[12, 196, true], [26, 190, true], [30, 212, true], [12, 196, true]],
    ...[0, 1, 2, 3].map(i => [[12 + i * 9, 238, true], [13 + i * 9, 262, true]]), [[6, 258, true], [46, 242, true]],
    ring(306, 118, 17, 21, -3.1, 1), [[289, 122], [284, 150], [286, 170]], [[323, 122], [328, 150], [326, 170]], ring(300, 116, 2.4), ring(312, 116, 2.4), [[326, 146], [334, 128], [331, 106]],
    ...[0, 1, 2, 3].map(i => [[286 + i * 9, 238, true], [287 + i * 9, 262, true]]), [[280, 258, true], [320, 242, true]], star(300, 40, 13), star(328, 62, 7)],
  [['MY arm!', 38, 56, 15, 'gold', -0.1, 0.1], ['oi!', 302, 88, 17, 'cream', 0.1, 0.7], ['ten!', 304, 286, 17, 'gold', -0.05, 0.9]]],
  juno: [[
    ring(32, 92, 21, 16), [44, 80, 52, 70, 60, 74], [22, 90, 25, 90], [38, 90, 41, 90], [25, 96, 32, 101, 39, 96],
    heart(20, 166, 11), heart(48, 188, 8), heart(22, 212, 6),
    hop(286, 76, 40), ...[[[284, 52, true], [330, 90, true]], [[328, 52, true], [286, 90, true]]],
    [[300, 196], [294, 172], [300, 168], [304, 186, true]], [[304, 186, true], [303, 160], [310, 158], [312, 184, true]], [[312, 184, true], [315, 160], [321, 162], [319, 186, true]], [[319, 186, true], [325, 172], [331, 176], [322, 204], [304, 206], [298, 192]], zig(286, 220, 46, 7, 6)],
  [['lemon', 34, 132, 16, 'gold', -0.08, 0.2], ['two', 34, 246, 17, 'cream', -0.06, 0.4], ['hugs!!', 36, 267, 17, 'cream', -0.06, 0.5], ['NO gulls', 304, 118, 15, 'red', 0.07, 0.75], ['high!', 308, 250, 16, 'gold', -0.08, 0.95]]],
  true: [[
    [4, 40, 24, 52, 44, 50, 62, 38], [[12, 46, true], [17, 62, true], [23, 51, true]], [[30, 52, true], [35, 67, true], [42, 51, true]], [[48, 48, true], [56, 60, true], [59, 41, true]],
    ring(34, 126, 23), [[34, 126, true], [44, 118, true]], [[34, 126, true], [42, 137, true]],
    [[18, 214, true], [24, 242, true], [46, 242, true], [52, 214, true], [18, 214, true]], [[24, 214, true], [22, 196, true]], [[34, 214, true], [35, 190, true]], [[44, 214, true], [49, 198, true]],
    [[284, 82, true], [330, 82, true], [320, 98, true], [294, 98, true], [284, 82, true]], [[306, 82, true], [306, 46, true], [326, 76, true], [306, 76, true]], [278, 108, 290, 103, 302, 108, 314, 103, 326, 108, 336, 103],
    ring(306, 184, 14, 14, Math.PI, 0.5), ...[0, 1, 2, 3, 4].map(i => { const a = Math.PI + 0.3 + i * 0.635; return [[306 + Math.cos(a) * 20, 184 + S(a) * 20, true], [306 + Math.cos(a) * 30, 184 + S(a) * 30, true]]; }), [280, 188, 306, 186, 334, 188]],
  [['4:10', 34, 170, 17, 'gold', -0.05, 0.25], ['last chip', 35, 266, 14, 'cream', 0.05, 0.5], ['bye!', 302, 226, 18, 'cream', -0.1, 0.8], ['again!', 306, 250, 16, 'gold', -0.05, 0.95]]],
  death: [[
    [[18, 58, true], [34, 57, true], [20, 76, true], [36, 75, true]], [[42, 38, true], [53, 37, true], [43, 50, true], [54, 49, true]],
    [[14, 152, true], [14, 124, true], [25, 134, true], [42, 134, true], [53, 123, true], [54, 152], [34, 166], [14, 152, true]], [22, 146, 26, 149, 30, 146], [38, 146, 42, 149, 46, 146], [[31, 153, true], [34, 156, true], [37, 153, true]], [[4, 146, true], [14, 149, true]], [[54, 149, true], [66, 146, true]],
    [[284, 104], [286, 86], [306, 78], [326, 86], [330, 104]], [[284, 104], [306, 112], [330, 104]], [298, 88, 301, 92], [309, 86, 312, 90], [317, 92, 320, 96], ...arrow([302, 142, 308, 132, 308, 120], Math.PI * 0.5),
    star(296, 40, 9), star(322, 52, 6), star(292, 214, 11), star(324, 196, 7), star(318, 238, 6)],
  [['snores!', 36, 192, 16, 'gold', -0.06, 0.4], ['only', 305, 160, 15, 'cream', 0.05, 0.65], ['this big', 306, 178, 15, 'cream', 0.05, 0.75], ['ok.', 36, 252, 22, 'cream', -0.1, 0.95]]],
  none: [[...[[60, 120], [280, 180]].flatMap(([x, y], i) => i ? arrow([x + 34, y + 30, x + 28, y - 4, x + 2, y - 14], 0.35) : arrow([20, y + 40, 22, y, 58, y - 12], Math.PI * 0.86)), star(30, 60, 10), star(316, 90, 12), star(318, 280, 6)],
  [['who goes', 35, 184, 14, 'cream', -0.06, 0.3], ['here?', 34, 204, 16, 'cream', -0.06, 0.4], ['there’s a', 304, 232, 14, 'gold', 0.05, 0.7], ['gap!', 306, 252, 17, 'gold', 0.05, 0.8]]],
};
// k: how much of it's been drawn, 0 to 1.
export function whitepen(P, page, k) {
  const [L, W] = PAGES[page] || PAGES.none, C = P.C, at = k * L.length; L.forEach((d, i) => {
    const u = Math.min(1, at - i); if (u <= 0) return; const pts = Array.isArray(d[0]) ? d : d.reduce((r, v, j) => (j % 2 ? r[r.length - 1].push(v) : r.push([v]), r), []); const n = Math.max(2, Math.ceil(pts.length * u)); P.stroke(pts.slice(0, n), 2.5, C.t('cream', -0.12), { flat: true });
  });
  for (const [t, x, y, z, c, a, w] of W) if (k >= w) P.at(x, y, 1, a, () => P.text(t, 0, 0, z, C.t(c, c === 'cream' ? 0 : c === 'red' ? 0.25 : 0.1)));
}
