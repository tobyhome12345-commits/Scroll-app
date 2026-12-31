// The four cards you can collect, one for each way out. Each one's made of
// something different. (Drawn in a space 100 across and 140 down, middle at 0, 0.)
import { poly, rnd, TAU, lerp } from './ink.js';
import { juno, soup, shadow, hand, mo } from './cast.js';
import { card, ripped, tape, jag, under, stitches, cutout } from './paper.js';
const S = Math.sin;
export const CARDS = { shadow: { name: 'One Hand', by: 'You got yourself out.', c: 'navy' }, juno: { name: 'The Other Hand', by: 'You got Juno out.', c: 'gold' }, true: { name: 'Everybody Out', by: 'All of you. For real.', c: 'teal' }, death: { name: 'It Gives Up', by: 'Every clue, on Death Wish.', c: 'red' } };
export const ORDER = ['shadow', 'juno', 'true', 'death'];

// Not found yet: just the pencil line where it'll go.
export function blank(P, dark) { const g = P.g, c = dark ? 'cream' : 'ink'; g.save(); g.globalAlpha *= dark ? 0.5 : 0.35; g.setLineDash([9, 7]); g.lineWidth = 2.6; g.strokeStyle = P.C[c]; g.strokeRect(-45, -64, 90, 128); g.setLineDash([]); P.letters('?', 0, 18, 54, c, { weight: 900 }); g.restore(); }

const faces = {
  // Ripped out of black paper: one hand, reaching up out of a cracked phone.
  shadow(P, t) {
    const C = P.C; ripped(P, -48, -68, 96, 136, C.t('navy', 0.12), { torn: 'trbl', amp: 3, step: 8, rim: 4, seed: 6, lift: 5, inside: () => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * 0.25; P.flat([[0, 60, true], [Math.cos(a) * 190, 60 + S(a) * 190, true], [Math.cos(a + 0.1) * 190, 60 + S(a + 0.1) * 190, true]], C.t('navy', 0.26)); } } });
    P.at(0, 48, 1, -0.05, () => { P.shape(poly(-26, -16, 26, -18, 28, 30, -26, 31), 'ink', { ink: 2.4, line: C.t('sage', -0.2) }); P.shape(poly(-21, -11, 21, -12, 22, 25, -21, 26), C.t('gold', 0.35), { ink: 0 }); });
    cutout(P, -34, -60, 70, 104, () => { P.limb([4, 46, 2, 14, -2, -14], [19, 16, 14], C.t('navy', -0.2), { ink: 2.4 }); hand(P, -2, -18, -Math.PI / 2, C.t('navy', -0.2), 'open', 1.05, { spread: 1.1 }); }, { rim: 3, torn: true, lift: 4 });
    P.at(0, 48, 1, -0.05, () => P.shape(poly(-26, 12, 27, 11, 28, 30, -26, 31), 'ink', { ink: 2.4, line: C.t('sage', -0.2) }));
    P.stroke([-24, 40, -12, 46, -16, 56, -4, 62], 1.6, 'ink'); P.stroke([24, 38, 13, 45, 17, 53], 1.6, 'ink');
  },
  // An instant photo, taped in: Juno, close up, not posing.
  juno(P, t) {
    const C = P.C; card(P, poly(-46, -66, 46, -67, 47, 66, -46, 67), 'white', { t: 3, lift: 5, ink: 2.6 }); P.clip(poly(-39, -59, 39, -59, 39, 38, -39, 38), () => { P.flat(poly(-50, -70, 50, -70, 50, 50, -50, 50), 'teal'); for (let i = 0; i < 6; i++) P.flat(poly(-60 + i * 22, -70, -50 + i * 22, -70, -80 + i * 22, 50, -90 + i * 22, 50), C.t('teal', 0.16)); juno(P, -4, 34, 0.62, { t: P.still ? 1 : t, mood: 'smile', look: [2, 0] }); });
    P.pen(P.line(poly(-39, -59, 39, -59, 39, 38, -39, 38), true), 2); P.text('hi lemon', 0, 57, 15, 'ink', { weight: 700 }); tape(P, 0, -66, 36, -0.08, { h: 14, color: 'pink' });
  },
  // A postage stamp from the pier, three of you waving.
  true(P, t) {
    const C = P.C, d = [], n = 7, m = 10; const edge = (x0, y0, x1, y1, k) => { for (let i = 0; i < k; i++) { const u = i / k, v = (i + 0.5) / k, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny); d.push([lerp(x0, x1, u), lerp(y0, y1, u), true], [lerp(x0, x1, v) + nx / l * 6, lerp(y0, y1, v) + ny / l * 6, false]); } }; edge(-48, -68, 48, -68, n); edge(48, -68, 48, 68, m); edge(48, 68, -48, 68, n); edge(-48, 68, -48, -68, m);
    card(P, d, 'cream', { t: 3, lift: 5, ink: 2.4 }); const f = poly(-37, -57, 37, -57, 37, 57, -37, 57); P.clip(f, () => {
      P.flat(poly(-50, -70, 50, -70, 50, 70, -50, 70), C.t('red', 0.3)); for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI; P.flat([[0, 6, true], [Math.cos(a - 0.1) * 120, 6 + S(a - 0.1) * 120, true], [Math.cos(a + 0.1) * 120, 6 + S(a + 0.1) * 120, true]], C.t('gold', 0.3)); } P.oval(0, 4, 21, 21, 'gold', { ink: 2.4 }); P.flat(poly(-50, 8, 50, 8, 50, 70, -50, 70), 'teal'); for (let i = 0; i < 4; i++) P.stroke([-34 + i * 14, 14 + i * 3, -22 + i * 14, 14 + i * 3], 2, C.t('teal', 0.5));
      P.shape(poly(-50, 34, 50, 34, 50, 44, -50, 44), 'wood', { ink: 2.4 }); for (const x of [-26, 26]) P.shape(poly(x - 4, 44, x + 4, 44, x + 4, 70, x - 4, 70), 'wood', { ink: 2.2 }); const up = P.still ? 0 : S(t * 5) * 2;
      for (const [x, c, h] of [[-22, 'gold', 0], [2, 'navy', 3], [24, 'teal', -2]]) { P.limb([x, 18, x + 9, 6, x + 11, -8 + up * (h ? 1 : -1)], [6, 5, 5], c, { ink: 1.8 }); P.limb([x, 18, x - 9, 22], [6, 5], c, { ink: 1.8 }); P.shape([x - 8, 34, x - 7, 14, x, 10, x + 7, 14, x + 8, 34], c, { ink: 2.2 }); P.oval(x, 4, 7, 7.6, c === 'gold' ? C.skinJ : C.skinP, { ink: 2 }); P.shape([x - 8, 4, x - 6, -5, x, -7, x + 7, -4, x + 8, 3, x, -1], 'ink', { ink: 0 }); }
    }); P.pen(P.line(f, true), 2.4); P.letters('47', 27, -41, 17, 'ink', { weight: 900 });
  },
  // A window, with something the size of a bun outside it.
  death(P, t) {
    const C = P.C, arch = k => [[-46 * k, 67 * k, true], [-46 * k, -28 * k, true], [-38 * k, -54 * k], [0, -69 * k], [38 * k, -54 * k], [46 * k, -28 * k, true], [46 * k, 67 * k, true]]; card(P, arch(1), 'red', { t: 4, lift: 5, ink: 2.8 }); P.shape(arch(0.84), 'ink', { ink: 2.2 }); P.clip(arch(0.82), () => {
      P.flat(poly(-50, -70, 50, -70, 50, 70, -50, 70), C.t('navy', -0.1)); P.oval(18, -30, 13, 13, 'cream', { ink: 0 }); P.oval(24, -34, 12, 12, C.t('navy', -0.1), { ink: 0 }); for (let i = 0; i < 9; i++) P.dot(-34 + rnd(i) * 70, -52 + rnd(i * 3) * 50, 1.2, 'cream'); mo(P, 0, 44, 0.26, { t: P.still ? 1 : t, mood: 'sad', eyes: 1, look: [0, 4], noArms: true }); P.flat(poly(-50, 44, 50, 44, 50, 80, -50, 80), C.t('sage', -0.2)); P.stroke([-40, 44, 40, 44], 2.4);
    }); P.stroke([0, -56, 0, 14], 3.4, C.t('red', -0.3), { flat: true }); P.stroke([-38, -8, 38, -8], 3.4, C.t('red', -0.3), { flat: true });
  },
};
export function endcard(P, kind, x, y, s, a = 0, o = {}) { P.at(x, y, s, a, () => o.found === false ? blank(P, o.dark) : faces[kind](P, o.t || 1)); }
