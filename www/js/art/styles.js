// The tutorial's five reveals. Each one takes an ordinary post apart in its own
// way. (Level 1's reveals are drawn by the posts themselves.)
// art.at = [x, y, size] where the shadow was standing. v.word = the word.
import { lerp, rnd, seg, ease, out, back, clamp01, poly, W, H, TAU, sketch } from './ink.js';
import { shadow, mo, pell, nana, dez, soup } from './cast.js';
import { cloud } from './props.js';
import { phoneBack } from './scenes/found.js';
const S = Math.sin, DARK = '#15131f';
const word = (P, v, k, y, size, o = {}) => { const L = (v.word || '').split('\n'); P.letters(v.word || '', 200, y - (L.length - 1) * size * 0.42, size, o.color || 'cream', Object.assign({ write: k, edge: 9, lead: 0.92, weight: 900 }, o)); };

const leaf = (P, x, y, s, a, [d, n, m], head, col, foot) => P.at(x, y, s, a, () => { const C = P.C; P.dark(poly(-78, -96, 92, -100, 96, 118, -74, 122), 0.34); for (const k of [2, 1]) P.shape(poly(-84 + k * 3, -100 + k * 5, 84 + k * 3, -102 + k * 5, 84 + k * 3, 108 + k * 5, -84 + k * 3, 110 + k * 5), C.t('cream', -0.08 * k), { ink: 3 }); P.shape(poly(-84, -104, 84, -106, 85, 106, -84, 108), 'white', { ink: 4.4 }); P.shape(poly(-84, -104, 84, -106, 84, -54, -84, -52), col, { ink: 3.6 }); P.letters(d, 0, -68, 40, 'cream', { neat: true }); P.letters(n, 0, 58, 122, 'ink', { weight: 900, neat: true }); P.letters(m, 0, 92, 32, C.t(col, -0.05), { neat: true }); for (const i of [-1, 1]) P.limb([i * 44, -122, i * 44, -92], [8, 8], 'stone', { ink: 2.6 }); P.letters(head, 0, -136, 38, 'cream', { edge: 9, weight: 900 }); if (foot) P.letters(foot, 0, 146, 32, 'gold', { edge: 8, weight: 900 }); });

export const styles = {
  // Two calendars. They don't agree. (v.today, v.then: 'WED 6 JAN', and so on)
  dates: {
    draw(P, t, k, v, o, St) {
      const C = P.C, T = (v.today || 'WED 6 JAN').split(' '), N = (v.then || 'WED 13 JAN').split(' '), z = ease(seg(k, 0, 0.16)); St.whole(P, t, {}); P.wash('ink', 0.62 * z); leaf(P, lerp(-140, 106, back(seg(k, 0.04, 0.2))), 380, 1, -0.05, T, 'TODAY', 'teal'); if (k < 0.3) return; const n = 7, q = seg(k, 0.32, 0.66), i = Math.min(n, Math.floor(q * (n + 1))), f = (q * (n + 1)) % 1;
      const day = j => { const D = new Date(2000, 0, 1); return [N[0], String(((+T[1] + j - 1) % 31) + 1), T[2]]; }; leaf(P, lerp(560, 294, back(seg(k, 0.26, 0.38))), 392, 1, 0.05, i >= n ? N : [['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][(['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].indexOf(T[0]) + i) % 7], day(i)[1], N[2]], 'THIS POST', 'red', k > 0.66 ? '7 DAYS AWAY!' : '');
      if (i < n && q > 0) P.at(294 + f * 90, 392 + f * f * 420, 1, f * 2, () => P.shape(poly(-84, -104, 84, -106, 85, 106, -84, 108), 'white', { ink: 4 })); const w = seg(k, 0.68, 0.92); if (w > 0) P.letters(v.word || 'IT HASN’T\nHAPPENED YET', 200, 146, 68, 'cream', { write: w, edge: 12, weight: 900, lead: 0.9 });
    },
  },
  // Caught, with a boxful of other people's names.
  busted: {
    draw(P, t, k, v, o, St) {
      const C = P.C, z = ease(seg(k, 0.04, 0.3)), tear = seg(k, 0.04, 0.3); P.fill(C.t('navy', 0.04)); P.light('200,-20! 400,700! 0,700!', 0.14, C.t('gold', 0.6)); P.flat(poly(-10, 660, 410, 656, 410, 900, -10, 900), C.t('brown', -0.2)); P.at(200, 640, 1, 0, () => mo(P, 0, 0, 1.7, { t, mood: k > 0.5 ? 'sad' : 'happy', look: k > 0.5 ? [S(t * 2) * 8, 5] : [0, 6], armL: k > 0.44 ? 1 : 0.1, armR: k > 0.44 ? 1 : 0.1, hands: true, eyes: 1 }));
      P.shape(poly(30, 636, 370, 630, 384, 700, 16, 706), 'wood', { ink: 4.6, shade: [0, 8] }); P.shape(poly(16, 700, 384, 696, 384, 900, 16, 900), C.t('wood', -0.18), { ink: 4 }); const masks = [['pell', 78, 610, -0.2], ['nana', 322, 606, 0.16], ['dez', 200, 664, 0.04]]; masks.forEach(([w, x, y, a], i) => P.at(x, y, 0.5, a + S(t * 2 + i) * 0.03, () => { P.limb([0, 40, 0, 150], [16, 16], C.t('gold', 0.3), { ink: 4 }); (w === 'pell' ? pell : w === 'nana' ? nana : dez)(P, 0, w === 'pell' ? 110 : 70, 0.9, { t: 1, eyes: 1, body: false }); }));
      for (let i = 0; i < 5; i++) { const q = back(seg(k, 0.3 + i * 0.05, 0.42 + i * 0.05)); if (q > 0) P.at([70, 206, 334, 84, 322][i], [300, 262, 310, 408, 420][i], 0.62 * q, [-0.1, 0.05, 0.12, -0.07, 0.08][i], () => { P.shape('-88,-30 -78,-40 78,-42 88,-30 88,28 78,38 -40,38 -58,60 -62,38 -78,38 -88,28', 'cream', { ink: 5, shade: 5 }); P.letters(['great post!!', 'keep going!!', 'so good!!', 'next one!!', 'don’t stop!!'][i], 0, 12, 34, 'ink', { weight: 900 }); }); }
      if (tear < 1) P.at(0, -900 * z * z, 1, 0, () => St.whole(P, t, {})); const w = seg(k, 0.56, 0.84); if (w > 0) P.letters(v.word || 'THE FEED\nWROTE THEM!', 200, 150, 76, 'cream', { write: w, edge: 13, weight: 900, lead: 0.9 });
    },
  },
  // Three phones, face down. Three people, outside.
  putdown: {
    draw(P, t, k, v, o, St) {
      const C = P.C; if (k < 0.12) { St.whole(P, t, {}); P.wash('white', seg(k, 0.02, 0.12)); return; } P.fill(C.t('sage', 0.4)); P.oval(330, 290, 46, 46, 'gold', { ink: 0 }); cloud(P, 90, 300, 0.8); P.flat('-10,500 120,470 280,486 410,460 410,900 -10,900', C.t('teal', 0.25)); P.stroke('-10,500 120,470 280,486 410,460', 3.6);
      [[72, 520, 0.62, pell, { mood: 'proud' }], [200, 526, 0.72, nana, { mood: 'smile' }], [330, 520, 0.66, dez, { mood: 'grin' }]].forEach(([x, y, s, f, p], i) => P.at(x, y - Math.abs(S(t * 3 + i)) * 9 + (1 - back(seg(k, 0.14 + i * 0.08, 0.28 + i * 0.08))) * 320, 1, 0, () => f(P, 0, 0, s, Object.assign({ t: t + i }, p)))); P.shape(poly(-10, 588, 410, 582, 410, 900, -10, 906), 'wood', { ink: 4 }); for (const y of [640, 700, 770]) P.stroke([-10, y, 410, y - 5], 2.4, C.t('wood', -0.25));
      for (let i = 0; i < 3; i++) { const q = seg(k, 0.36 + i * 0.08, 0.44 + i * 0.08); if (q > 0) P.at(78 + i * 122, lerp(200, 652, q * q), 1, (i - 1) * 0.14 + (1 - q) * 1.6, () => { P.dark([-30, -46, 36, -46, 38, 56, -28, 58], 0.35); phoneBack(P, 0, 0, 0.44, 0, { lemon: false }); }); } const w = seg(k, 0.6, 0.86); if (w > 0) P.letters(v.word || 'PUT IT\nDOWN.', 200, 160, 108, 'cream', { write: w, edge: 15, weight: 900, lead: 0.88 });
    },
  },
  // It peels itself off the wall and walks up to you.
  stepout: {
    draw(P, t, k, v, o, St) {
      const C = P.C, [x, y, s] = o.at || [200, 600, 0.9], a = ease(seg(k, 0.08, 0.3)), b = ease(seg(k, 0.36, 0.74)), hop = Math.abs(S(b * Math.PI * 2)) * 14; St.whole(P, t, { hide: 1 }); P.wash('ink', 0.55 * seg(k, 0.1, 0.6));
      const X = lerp(x, 200, b), Y = lerp(y, 1010, b) - hop, z = lerp(s, 2.1, b); if (b < 0.4) P.flat([x - 60 * s, y - 4, x, y - 14, x + 60 * s, y - 4, x, y + 8], 'white', 0.5 * (1 - b * 2.5) * a); // the gap it leaves
      P.at(X, Y, [lerp(1, 0.86 + 0.14 * Math.cos(a * 9), Math.min(a, 1 - b)), 1], S(a * 6) * 0.04 * (1 - b), () => shadow(P, 0, 0, z, { t, wake: 1, solid: lerp(0.75, 0.97, a), multiply: a < 0.2, color: DARK, up: seg(k, 0.3, 0.5) * (1 - seg(k, 0.6, 0.8)) }));
      word(P, v, seg(k, 0.76, 0.95), 640, 170, { by: 'shadow' });
    },
  },
  // The colour runs down the page and off the bottom.
  drain: {
    under(P, o, St) { const keep = P.C; P.C = sketch(); P.fill('cream'); St.def.bg(P, o, St); St.def.live(P, 1, { hide: 1 }, o, St); if (St.def.fg) St.def.fg(P, o, St); P.C = keep; },
    draw(P, t, k, v, o, St) {
      const C = P.C, e = seg(k, 0.04, 0.62), n = 16, top = [], pts = [[-20, 960, true]]; for (let i = 0; i <= n; i++) { const x = i * (400 / n), d = rnd(i * 2.3) * 0.34, u = clamp01((e * 1.36 - d)); top.push([x, lerp(-60, 960, u * u * (3 - 2 * u))]); } pts.push([-20, top[0][1], true]); top.forEach(([x, y], i) => { pts.push([x - 9, y - 6, false], [x, y + (i % 2 ? 44 : -30) * S(e * Math.PI), false], [x + 9, y - 6, false]); }); pts.push([420, top[n][1], true], [420, 960, true]);
      St.pic(P, 'under'); if (e < 1) { P.clip(pts, () => St.whole(P, t, { hide: 1 })); P.pen(P.line(pts, true), 4); for (let i = 0; i < 9; i++) { const x = 20 + i * 45, y = top[Math.min(n, Math.round(x / 25))][1] - 30 - rnd(i) * 90, c = ['red', 'gold', 'teal', 'pink'][i % 4]; if (y > 0) P.limb([x, y, x + 1, y + 20 + rnd(i * 3) * 30], [5, 12], c, { ink: 2.6 }); } }
      const [x, y, s] = o.at || [200, 600, 0.9], q = seg(k, 0.4, 0.66); shadow(P, x, y, s * (1 + 0.06 * q), { t, wake: 1, solid: 0.97, multiply: false, color: DARK, wave: seg(k, 0.66, 0.74) }); word(P, v, seg(k, 0.7, 0.92), 246, 124, { edge: 16, line: 'cream', color: 'ink' });
    },
  },
  // Two hands take hold of the picture and tear it in half.
  tear: {
    draw(P, t, k, v, o, St) {
      const C = P.C, rip = ease(seg(k, 0.12, 0.42)), open = ease(seg(k, 0.36, 0.7)), e = [[214, -70]]; for (let i = 1; i <= 26; i++) e.push([200 + S(i * 1.7) * 13 + (rnd(i) - 0.5) * 22 + (i - 13) * -1.6, -70 + i * 40]); P.fill('ink'); P.light('200,-60! 420,900! -20,900!', 0.05, 'white');
      shadow(P, 200, lerp(980, 930, open), 1.7, { t, wake: seg(k, 0.4, 0.55), solid: 1, multiply: false, color: C.t('navy', -0.3) }); word(P, v, seg(k, 0.7, 0.92), 660, 150);
      const ripY = lerp(-70, 970, rip), side = sd => { const d = sd * (open * 168 + (rip < 1 ? 5 : 8)), a = sd * open * 0.09, edge = e.map(([x, y]) => [x + (y > ripY ? 0 : 0), y]); P.g.save(); P.g.translate(200 + d, 900); P.g.rotate(a); P.g.translate(-200, -900); const poly2 = [...edge.map(p => [p[0], p[1], true]), [200 + sd * 260, 970, true], [200 + sd * 260, -70, true]]; P.clip(poly2, () => St.whole(P, t, { hide: 1 })); P.shape([...edge.filter(p => p[1] <= ripY).map(p => [p[0], p[1], true]), ...edge.filter(p => p[1] <= ripY).reverse().map(([x, y], i) => [x + sd * (7 + rnd(i) * 7), y, true])], 'white', { ink: 2.6 }); P.g.restore(); };
      if (rip < 1 && open === 0) { St.whole(P, t, { hide: 1 }); const E = e.filter(p => p[1] <= ripY); if (E.length > 1) P.shape([...E.map(([x, y]) => [x - 7 * (1 - y / 1000), y, true]), ...E.slice().reverse().map(([x, y]) => [x + 9 * (1 - y / 1000), y, true])], 'ink', { ink: 5, line: C.white }); } else { side(-1); side(1); }
      if (open < 1) for (const sd of [-1, 1]) { const X = 200 + sd * (18 + open * 168), Y = 118 - open * 20 + (1 - seg(k, 0.02, 0.12)) * -160; for (let i = 0; i < 4; i++) P.limb([X - sd * 6, Y - 40 + i * 17, X + sd * 26, Y - 44 + i * 18], [13, 9], DARK, { ink: 2, line: C.t('sage', -0.3) }); }
    },
  },
  // Pulled up like a blind.
  blind: {
    draw(P, t, k, v, o, St) {
      const C = P.C, n = 7, u = ease(seg(k, 0.16, 0.6)), snap = seg(k, 0.02, 0.14), y0 = -40, h = 970, fall = S(seg(k, 0.6, 0.8) * Math.PI * 3) * 14 * (1 - seg(k, 0.6, 0.8)); P.fill(C.t('navy', -0.5)); for (let i = 0; i < 40; i++) P.dot(rnd(i) * 400, 120 + rnd(i * 3) * 560, 1 + rnd(i) * 1.6, 'cream'); shadow(P, 200, 1000, 1.9, { t, wake: seg(k, 0.36, 0.5), solid: 1, multiply: false, color: DARK, up: seg(k, 0.2, 0.3) * (1 - seg(k, 0.62, 0.74)) }); word(P, v, seg(k, 0.7, 0.94), 640, 112);
      const show = lerp(1, 0.1, u), g = P.g; for (let i = 0; i < n; i++) { const a = y0 + h / n * i, H1 = h / n, Y = y0 + (H1 * show) * i + fall + (snap < 1 ? S(snap * 9) * 5 : 0); g.save(); g.translate(0, Y); g.scale(1, show); g.beginPath(); g.rect(-20, 0, 440, H1 + 0.6); g.clip(); g.translate(0, -a); St.whole(P, t, { hide: 1 }); g.restore(); if (u > 0 && u <= 1) { g.save(); g.globalAlpha *= Math.min(1, u * 3) * (i % 2 ? 0.45 : 0.12); g.fillStyle = C.ink; g.fillRect(-20, Y, 440, H1 * show); g.restore(); if (u > 0.04) P.stroke([-10, Y + H1 * show, 200, Y + H1 * show + 1, 410, Y + H1 * show], 2.4, 'ink', { flat: true }); } }
      const by = y0 + h * show + fall; if (u > 0) { P.shape(poly(-20, by - 4, 420, by - 4, 420, by + 14, -20, by + 14), 'wood', { shade: [0, 4], ink: 3.4 }); P.stroke([200, by + 12, 200, by + 52], 2.4, C.t('cream', -0.1)); P.oval(200, by + 58, 7, 9, 'red', { ink: 2.6 }); }
    },
  },
  // The camera pulls back. The whole post was on a phone. It's holding the phone.
  pullout: {
    draw(P, t, k, v, o, St) {
      const C = P.C, z = ease(seg(k, 0.04, 0.5)), s = lerp(1, 0.31, z), cx = 200, cy = lerp(444, 636, z), g = P.g; P.fill(C.t('navy', -0.62));  shadow(P, 200, 1112, 2.15, { t, wake: seg(k, 0.34, 0.52), solid: 1, multiply: false, color: DARK });
      const w = 200 * s, h = 444 * s; P.flat(poly(cx - w, cy - h, cx + w, cy - h, cx + 150, 330, cx - 150, 330), C.t('gold', 0.5), 0.1 * z);
      g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-200, -444); P.shape(poly(-34, -46, 434, -46, 434, 934, -34, 934), 'ink', { ink: 10, line: C.t('navy', 0.25) }); g.beginPath(); g.rect(-6, -6, 412, 900); g.clip(); St.whole(P, t, { hide: 1 }); g.restore();
      const hd = seg(k, 0.1, 0.34); for (const sd of [-1, 1]) { const X = cx + sd * (w + 34 * s + (1 - hd) * 180), Y = cy + h * 0.32; const c = C.t('navy', -0.45), O = { ink: 2.6, line: C.t('sage', -0.35) }; P.limb([X + sd * 150, 1010, X + sd * 44, Y + 120, X + sd * 14, Y + 16], [70, 52, 44], c, O); for (let i = 0; i < 4; i++) P.limb([X + sd * 16, Y - 40 + i * 20, X - sd * 16, Y - 42 + i * 21], [18, 13], c, O); P.limb([X + sd * 14, Y + 30, X - sd * 24, Y + 4], [20, 14], c, O); }
      word(P, v, seg(k, 0.6, 0.86), 246, 92);
    },
  },
};
