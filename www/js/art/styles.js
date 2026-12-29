// The tutorial's five reveals. Each one takes an ordinary post apart in its own
// way. (Level 1's reveals are drawn by the posts themselves.)
// art.at = [x, y, size] where the shadow was standing. v.word = the word.
import { lerp, rnd, seg, ease, out, back, clamp01, poly, W, H, TAU, sketch } from './ink.js';
import { shadow } from './cast.js';
const S = Math.sin, DARK = '#15131f';
const word = (P, v, k, y, size, o = {}) => { const L = (v.word || '').split('\n'); P.letters(v.word || '', 200, y - (L.length - 1) * size * 0.42, size, o.color || 'cream', Object.assign({ write: k, edge: 9, lead: 0.92, weight: 900 }, o)); };

export const styles = {
  // It peels itself off the wall and walks up to you.
  stepout: {
    draw(P, t, k, v, o, St) {
      const C = P.C, [x, y, s] = o.at || [200, 600, 0.9], a = ease(seg(k, 0.08, 0.3)), b = ease(seg(k, 0.36, 0.74)), hop = Math.abs(S(b * Math.PI * 2)) * 14; St.whole(P, t, { hide: 1 }); P.wash('ink', 0.55 * seg(k, 0.1, 0.6));
      const X = lerp(x, 200, b), Y = lerp(y, 1010, b) - hop, z = lerp(s, 2.1, b); if (b < 0.4) P.flat([x - 60 * s, y - 4, x, y - 14, x + 60 * s, y - 4, x, y + 8], 'white', 0.5 * (1 - b * 2.5) * a); // the gap it leaves
      P.at(X, Y, [lerp(1, 0.86 + 0.14 * Math.cos(a * 9), Math.min(a, 1 - b)), 1], S(a * 6) * 0.04 * (1 - b), () => shadow(P, 0, 0, z, { t, wake: 1, solid: lerp(0.75, 0.97, a), multiply: a < 0.2, color: DARK, up: seg(k, 0.3, 0.5) * (1 - seg(k, 0.6, 0.8)) }));
      word(P, v, seg(k, 0.76, 0.95), 640, 170);
    },
  },
  // The colour runs down the page and off the bottom.
  drain: {
    under(P, o, St) { const keep = P.C; P.C = sketch(); P.fill('cream'); St.def.bg(P, o, St); St.def.live(P, 1, { hide: 1 }, o, St); if (St.def.fg) St.def.fg(P, o, St); P.C = keep; },
    draw(P, t, k, v, o, St) {
      const C = P.C, e = seg(k, 0.04, 0.62), n = 16, top = [], pts = [[-20, 960, true]]; for (let i = 0; i <= n; i++) { const x = i * (400 / n), d = rnd(i * 2.3) * 0.34, u = clamp01((e * 1.36 - d)); top.push([x, lerp(-60, 960, u * u * (3 - 2 * u))]); } pts.push([-20, top[0][1], true]); top.forEach(([x, y], i) => { pts.push([x - 9, y - 6, false], [x, y + (i % 2 ? 44 : -30) * S(e * Math.PI), false], [x + 9, y - 6, false]); }); pts.push([420, top[n][1], true], [420, 960, true]);
      St.pic(P, 'under'); if (e < 1) { P.clip(pts, () => St.whole(P, t, { hide: 1 })); P.pen(P.line(pts, true), 4); for (let i = 0; i < 9; i++) { const x = 20 + i * 45, y = top[Math.min(n, Math.round(x / 25))][1] - 30 - rnd(i) * 90, c = ['red', 'gold', 'teal', 'pink'][i % 4]; if (y > 0) P.limb([x, y, x + 1, y + 20 + rnd(i * 3) * 30], [5, 12], c, { ink: 2.6 }); } }
      const [x, y, s] = o.at || [200, 600, 0.9], q = seg(k, 0.4, 0.66); shadow(P, x, y, s * (1 + 0.06 * q), { t, wake: 1, solid: 0.97, multiply: false, color: DARK, wave: seg(k, 0.66, 0.74) }); if (k > 0.66) P.flat(poly(20, 150, 380, 146, 384, 270, 18, 276), 'ink', Math.min(1, seg(k, 0.66, 0.7)) * 0.92); word(P, v, seg(k, 0.7, 0.92), 246, 108, { edge: 0 });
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
