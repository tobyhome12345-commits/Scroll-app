// Decoys: odd things that are perfectly innocent. Every one of them is TRUE,
// which is what makes them good at looking wrong. A post asks for one with
// art.quirk, and explains it (post.odd) if somebody holds it by mistake.
import { TAU, poly, rnd } from './ink.js';
import { sign } from './props.js';
const S = Math.sin;

// Somebody who hasn't put it down yet. (Look at their fingers.)
export const theirs = P => { P.shape('-31,-54 -24,-61 24,-61 31,-54 31,54 24,61 -24,61 -31,54', C2(P.C, 'navy'), { ink: 4, shade: 6, lit: 3 }); P.oval(-16, -44, 6, 6, 'ink', { ink: 2 }); P.letters('more.', 0, 10, 23, 'gold', { weight: 900 }); };
// k: 0 they're holding it, 1 it's nearly on the table, 1.4 it's flat on its face.
export function phone(P, who, k = 0) {
  const [x, y, skin, up, a = 0.1] = HOLD[who], C = P.C, d = Math.max(0, (k - 1) / 0.4), h = 1 - Math.min(1, k); if (d < 1) holding(x, y + 118 * Math.min(1, k), skin, up, a, h, d).fg(P);
  else P.at(x, y + 128, [1.1, 0.62], a * 1.6, () => { P.dark([-30, -46, 38, -46, 40, 64, -28, 66], 0.35); theirs(P); });
}
const holding = (x, y, skin, up, a = 0.1, h = 1, d = 0) => ({ fg(P) { const C = P.C; if (h > 0) P.light(poly(x - 26, y - 46, x + 26, y - 46, up[0] + 62, up[1], up[0] - 62, up[1]), 0.3 * h, C.t('gold', 0.75)); P.at(x, y, [1.1, 1.1 - 0.48 * d], a, () => { theirs(P); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { P.limb([s * 40, 12 + i * 15, s * 20, 10 + i * 15], [15, 13], '#2a2940', { ink: 2.8 }); } }); } });
const C2 = (C, n) => C.t(n, 0.08);
const HOLD = { pell: [200, 596, 'skinP', [204, 400]], nana: [112, 560, 'skinN', [122, 400], -0.08], dez: [306, 590, 'skinD', [224, 420], 0.2] };

export const quirks = {
  pell: holding(...HOLD.pell), nana: holding(...HOLD.nana), dez: holding(...HOLD.dez),
  // A shop's OPEN sign, from the inside.
  nepo: { bg(P) { P.stroke('74,170 98,150 124,170', 2); P.shape(poly(62, 170, 136, 167, 137, 202, 63, 205), 'red', { ink: 3, shade: 4 }); P.letters('OPEN', 100, 195, 25, 'cream', { mirror: true }); } },
  // The night window of a bus is a mirror.
  r47: { fg(P) { P.g.save(); P.g.globalAlpha *= 0.7; P.letters('47', 326, 322, 44, 'gold', { mirror: true }); P.g.restore(); } },
  // The moon, out in the daytime.
  daymoon: { bg(P) { const C = P.C; P.g.save(); P.g.globalAlpha *= 0.8; P.clip([300, 118, 320, 126, 327, 144, 320, 162, 300, 169, 281, 162, 274, 144, 281, 126], () => { P.oval(300, 144, 25, 25, 'white', { ink: 0 }); for (const [x, y, r] of [[291, 136, 5], [306, 150, 6], [308, 132, 3]]) P.dot(x, y, r, C.t('sage', 0.45)); P.oval(320, 134, 22, 27, C.t('sage', 0.56), { ink: 0 }); }); P.g.restore(); } },
  // Two lamps, two shadows.
  twolamps: { bg(P) { P.flat([172, 648, 214, 650, 262, 700, 268, 720, 238, 716, 196, 676], 'ink', 0.42, 'multiply'); P.flat([176, 648, 140, 650, 92, 700, 86, 720, 116, 716, 158, 676], 'ink', 0.42, 'multiply'); } },
  // Boats reflect upside down. That's how it works.
  boatglass: { live(P, t) { const C = P.C; P.g.save(); P.g.globalAlpha *= 0.5; P.at(97, 558 + S(t * 1.1) * 1.5, [1, -0.62], 0.02, () => { P.flat('-58,-2 -50,-34 56,-36 60,-6 40,2 -40,3', 'red'); P.flat('-30,-40 4,-118 6,-40', 'cream'); P.flat('12,-40 14,-112 44,-42', 'cream'); }); P.g.restore(); for (let i = 0; i < 6; i++) P.stroke([44 + rnd(i) * 20, 566 + i * 11, 96, 564 + i * 11, 140 + rnd(i * 3) * 18, 567 + i * 11], 3.2, C.t('teal', 0.02), { flat: true }); } },
  // Somebody knitted the king a scarf.
  kingscarf: { fg(P) { P.limb([131, 603, 141, 608, 152, 603], [9, 10, 9], 'red', { ink: 2 }); P.limb([148, 606, 153, 618, 151, 629], [7, 6, 6], 'red', { ink: 2 }); for (const y of [614, 621]) P.stroke([147, y, 155, y], 1.4, 'cream'); } },
  // A star that moves. (It's a satellite. Go and look, they really do.)
  satellite: { live(P, t) { const u = (t * 0.045 + 0.1) % 1; P.dot(-10 + u * 430, 236 - u * 120, 2.6 + 0.5 * S(t * 9), 'white'); } },
  // Leaning, that's all.
  wonky: { bg(P) { P.at(222, 330, 1, 0.42, () => { P.dark(poly(-20, -24, 28, -24, 28, 34, -20, 34), 0.25); P.shape(poly(-25, -30, 25, -30, 25, 30, -25, 30), 'gold', { ink: 3 }); P.flat(poly(-18, -23, 18, -23, 18, 23, -18, 23), P.C.t('sage', 0.4)); P.shape('-10,23 -12,4 0,-8 12,4 10,23', 'teal', { ink: 1.8 }); P.oval(0, -8, 8, 8, P.C.skinP, { ink: 1.8 }); }); } },
};
