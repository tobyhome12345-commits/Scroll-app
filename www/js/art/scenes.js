// Every illustration in the feed. scene(P, t, o, mid):
//   P = pen, t = seconds, o = options from the post's JSON,
//   mid() = call it where a stranger's shadow would fall (behind the subject).
import { TAU, lerp, clamp01, ease } from './pen.js';
const S = Math.sin, C = Math.cos;
const bump = (t, sp) => Math.abs(S(t * sp));

function bunting(P, y, cols, t) {
  P.curve(g => { g.moveTo(-10, y); g.quadraticCurveTo(200, y + 60, 410, y - 6); }, 3, '#fff4e6', 0.8);
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = -10 + 420 * u, yy = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y + 60) + u * u * (y - 6); P.at(x, yy, 1, S(t * 1.5 + i) * 0.08, () => P.poly([-14, 0, 14, 0, 0, 30], cols[i % cols.length])); }
}
function balloon(P, x, y, c, t, i) { const b = S(t * 1.1 + i * 2) * 6; P.curve(g => { g.moveTo(x, y + 34 + b); g.quadraticCurveTo(x + 12, y + 80, x - 4, y + 130); }, 2, '#fff4e6', 0.7); P.oval(x, y + b, 27, 33, c); P.oval(x - 9, y - 11 + b, 6, 9, '#ffffff', 0.45); }
function cloud(P, x, y, s, a = 0.95) { P.oval(x, y, 44 * s, 17 * s, '#ffffff', a); P.circle(x - 14 * s, y - 13 * s, 18 * s, '#ffffff', a); P.circle(x + 13 * s, y - 17 * s, 22 * s, '#ffffff', a); }
function picture(P, x, y, w, h, c, c2) { P.rect(x, y, w, h, 5, '#fff4e6'); P.rect(x + 7, y + 7, w - 14, h - 14, 2, c); P.circle(x + w / 2, y + h / 2, Math.min(w, h) * 0.18, c2); }

export const scenes = {
  // ── a room with a big bare wall ──────────────────────
  room(P, t, o, mid) {
    const H = P.H, fl = H * 0.665;
    P.bg(o.wall || '#ffcf8f', o.wall2 || o.wall || '#ffb87a');
    if (o.stripes) for (let i = 0; i < 9; i++) P.flat(i * 50 - 10, 0, 22, fl, o.stripes, 0.35);
    P.glow(o.lampX || 90, H * 0.3, 300, '#fff6d8', 0.55);
    P.flat(-60, fl, 520, H, o.floor || '#c77b58'); P.flat(-60, fl - 12, 520, 12, '#fff4e6', 0.85);
    if (o.prop === 'party') { bunting(P, H * 0.14, ['#ff6b6b', '#4ecdc4', '#ffe66d', '#a78bfa'], t); }
    if (o.prop === 'desk' || o.prop === 'guitar') { picture(P, 48, H * 0.2, 74, 92, '#8fd3c8', '#ffe66d'); picture(P, 138, H * 0.245, 60, 60, '#ffb3c7', '#7c5cff'); }
    if (o.prop === 'dance') { P.rect(26, H * 0.2, 92, 120, 8, '#7c5cff'); P.text('GROOVE', 72, H * 0.2 + 36, 18, '#ffe66d'); P.circle(72, H * 0.2 + 78, 25, '#ff7a9c'); P.circle(72, H * 0.2 + 78, 8, '#ffe66d'); }
    mid();
    if (o.prop === 'party') {
      balloon(P, 42, H * 0.36, '#ff7a9c', t, 0); balloon(P, 82, H * 0.31, '#7cc7ff', t, 1);
      const b = bump(t, 5) * -8;
      P.buddy(96, H * 0.745, 1.02, { t, top: '#4ecdc4', hair: '#7a3b1e', hat: '#ffe66d', bob: b, armL: 2.5 + S(t * 10) * 0.2, armR: 0.5, mood: 'open' });
      P.rect(150, H * 0.66, 210, 24, 8, '#fff4e6'); P.rect(162, H * 0.66 + 20, 186, 120, 6, '#ffb3c7');
      P.rect(205, H * 0.66 - 58, 100, 60, 12, '#ffe3ef'); P.shape(g => { g.moveTo(205, H * 0.66 - 44); for (let i = 0; i <= 5; i++) g.quadraticCurveTo(215 + i * 20 - 5, H * 0.66 - 18 - (i % 2) * 8, 225 + i * 16, H * 0.66 - 44); g.lineTo(305, H * 0.66 - 58); g.lineTo(205, H * 0.66 - 58); g.closePath(); }, '#ff7a9c');
      for (let i = 0; i < 4; i++) { const x = 220 + i * 23; P.rect(x - 3, H * 0.66 - 82, 6, 25, 2, '#7cc7ff'); if (P.truth < 0.5) { P.glow(x, H * 0.66 - 90, 22, '#ffd34d', 0.5); P.oval(x + S(t * 13 + i) * 1, H * 0.66 - 90, 4, 8 + S(t * 17 + i * 3) * 1.5, '#ffb52e'); } }
    } else if (o.prop === 'dance') {
      const s = S(t * 6), d = P.truth > 0.5 ? 0 : 1;
      P.oval(200, H * 0.755, 130, 24, '#7c5cff', 0.5);
      P.buddy(o.x || 250, H * 0.755, 1.35, { t, top: '#ffe66d', stripe: '#ff7a59', legs: '#35508f', style: 'curly', hair: '#2f1c1c', skin: '#a8663f', bob: -bump(t, 6) * 10 * d, armL: 1.7 + s * 0.9 * d, armR: 1.7 - s * 0.9 * d, stepL: s * 8 * d, stepR: s * 8 * d, lean: s * 0.07 * d, mood: 'open', eyes: 'happy' });
    } else if (o.prop === 'desk') {
      P.buddy(265, H * 0.70, 1.15, { t, top: '#ff8b5e', style: 'bun', hair: '#5a2d1a', look: -0.6, armL: 0.9 + S(t * 8) * 0.08, armR: 0.4 });
      P.rect(70, H * 0.665, 290, 18, 6, '#8a5136'); P.rect(88, H * 0.665 + 16, 16, 150, 4, '#734129'); P.rect(326, H * 0.665 + 16, 16, 150, 4, '#734129');
      P.rect(120, H * 0.665 - 58, 40, 58, 5, '#ffffff'); P.curve(g => { g.moveTo(150, H * 0.665 - 100); g.quadraticCurveTo(120, H * 0.665 - 90, 134, H * 0.665 - 58); }, 5, '#4fb477'); P.oval(154, H * 0.665 - 104, 17, 9, '#4fb477', 1, -0.4); P.oval(120, H * 0.665 - 86, 15, 8, '#63cc8d', 1, 0.5);
      for (let i = 0; i < 4; i++) P.rect(180 + (i % 2) * 3, H * 0.665 - 12 - i * 11, 62, 11, 3, ['#ff7a9c', '#4ecdc4', '#ffe66d', '#7c5cff'][i]);
    } else if (o.prop === 'guitar') {
      P.rect(60, H * 0.56, 280, 90, 28, '#5f7fd6'); P.rect(44, H * 0.61, 312, 84, 26, '#7393ea');
      P.buddy(205, H * 0.745, 1.18, { t, top: '#fff4e6', stripe: '#ff7a59', style: 'long', hair: '#e8b04c', eyes: 'happy', lean: S(t * 2) * 0.04, armL: 1.2, armR: 0.9 + S(t * 11) * 0.18 });
      P.at(212, H * 0.745 - 68, 1, -0.32, () => { P.rect(-86, -5, 90, 11, 3, '#6b4632'); P.circle(26, 0, 27, '#d98b45'); P.circle(-4, 0, 20, '#d98b45'); P.circle(12, 0, 9, '#4a2b22'); P.line([-84, 0, 34, 0], 1.5, '#fff4e6', 0.8); });
    }
  },

  beach(P, t, o, mid) {
    const H = P.H, hz = H * 0.44, sun = o.sunset;
    P.bg(...(sun ? ['#5b4b9e', '#ff8f70', '#ffd08a'] : ['#53c1f0', '#a5e6f5', '#e6fbf5']));
    const sy = sun ? hz - 26 : H * 0.17;
    P.glow(sun ? 200 : 306, sy, 190, '#fff1b8', 0.7); P.circle(sun ? 200 : 306, sy, sun ? 58 : 36, '#fff1b8');
    if (!sun) { cloud(P, 90 + S(t * 0.1) * 12, H * 0.2, 1); cloud(P, 250 + S(t * 0.13) * 10, H * 0.29, 0.7); }
    P.flat(-60, hz, 520, H, sun ? '#e0697a' : '#2ea3d4');
    for (let r = 0; r < 4; r++) { const y = hz + 14 + r * 22; for (let i = 0; i < 6; i++) { const x = ((i * 86 + r * 40 + t * (6 + r * 3)) % 500) - 50; P.rect(x, y, 34 + r * 6, 4, 2, '#ffffff', sun ? 0.35 : 0.4); } }
    const tide = S(t * 0.9) * 9;
    P.shape(g => { g.moveTo(-60, H * 0.585 + tide); for (let x = -60; x <= 460; x += 40) g.quadraticCurveTo(x + 20, H * 0.585 + tide + 13, x + 40, H * 0.585 + tide); g.lineTo(460, H + 60); g.lineTo(-60, H + 60); }, '#ffffff', 0.75);
    P.shape(g => { g.moveTo(-60, H * 0.602 + tide * 0.6); g.quadraticCurveTo(200, H * 0.575 + tide * 0.6, 460, H * 0.612 + tide * 0.6); g.lineTo(460, H + 60); g.lineTo(-60, H + 60); }, sun ? '#f2b27c' : '#ffe1a0');
    mid();
    if (o.prop === 'crab') {
      const cx = 200 + S(t * 1.1) * 74 * (1 - P.truth), cy = H * 0.70; P.ground(cx, cy + 20, 50, 0.2);
      for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) P.line([cx + d * 30, cy + 4 + i * 4, cx + d * (52 + S(t * 20 + i) * 4), cy + 16 + i * 3], 6, '#e8483f'); P.line([cx + d * 34, cy - 8, cx + d * 56, cy - 30 + S(t * 4) * 5], 8, '#e8483f'); P.at(cx + d * 60, cy - 42 + S(t * 4) * 5, 1, d * 0.4, () => { P.circle(0, 0, 16, '#ff6257'); P.poly([-6, -20, 6, -20, 0, -4], sun ? '#f2b27c' : '#2ea3d4'); }); }
      P.oval(cx, cy, 44, 30, '#ff6257'); P.face(cx, cy - 6, 1.1, { t, seed: 2, mood: 'open', big: true, gap: 13 });
    } else if (o.prop === 'umbrella') {
      P.ground(280, H * 0.745, 80, 0.2); P.at(280, H * 0.735, 1, 0.12, () => { P.rect(-4, -190, 8, 195, 3, '#fff4e6'); P.shape(g => { g.arc(0, -178, 92, Math.PI, 0); g.closePath(); }, '#ff7a59'); P.shape(g => { g.ellipse(0, -178, 32, 92, 0, Math.PI, 0); g.closePath(); }, '#fff4e6'); });
      P.at(240, H * 0.735, 1, 0, () => { P.poly([-90, 0, 60, 0, 80, 22, -80, 22], '#4ecdc4'); P.flat(-60, 6, 120, 5, '#ffffff', 0.6); });
      P.rect(120, H * 0.70, 26, 36, 5, '#ffe66d'); P.line([140, H * 0.70, 148, H * 0.70 - 18], 4, '#ff7a9c');
    } else if (o.prop === 'castle') {
      const c = sun ? '#d98f58' : '#f0bf6d', y = H * 0.735; P.ground(210, y + 4, 110, 0.18);
      P.rect(130, y - 64, 160, 70, 6, c); for (const x of [122, 262]) { P.rect(x, y - 104, 38, 110, 5, c); for (let i = 0; i < 3; i++) P.flat(x + i * 14, y - 113, 9, 12, c); } P.rect(188, y - 118, 44, 60, 5, c); P.poly([180, y - 116, 240, y - 116, 210, y - 152], '#ff7a59'); P.line([210, y - 152, 210, y - 178], 3, '#6b4632'); P.poly([211, y - 178, 236 + S(t * 6) * 3, y - 170, 211, y - 162], '#ff6b6b'); P.shape(g => { g.arc(210, y - 20, 17, Math.PI, 0); g.lineTo(227, y + 5); g.lineTo(193, y + 5); }, '#a86538');
    }
  },

  camp(P, t, o, mid) {
    const H = P.H, night = o.night;
    P.bg(...(night ? ['#141a44', '#2b3673', '#5b5a9c'] : ['#8fd8e8', '#cdeed2', '#f5f1c0']));
    if (night) { for (let i = 0; i < 34; i++) { const x = (i * 97.3) % 400, y = (i * 53.7) % (H * 0.36); P.circle(x, y, 1.1 + (i % 3) * 0.6, '#ffffff', 0.5 + 0.4 * S(t * 2 + i)); } P.circle(318, H * 0.15, 28, '#fff4cf'); P.circle(306, H * 0.145, 25, '#1b2250'); }
    for (let i = 0; i < 7; i++) P.pine(i * 68 - 4, H * 0.55 + (i % 2) * 8, 1.1 + (i % 3) * 0.2, night ? '#232c5e' : '#8fc7a0');
    P.shape(g => { g.moveTo(-60, H * 0.565); g.quadraticCurveTo(200, H * 0.525, 460, H * 0.57); g.lineTo(460, H + 60); g.lineTo(-60, H + 60); }, night ? '#2f3f5e' : '#7ec277');
    if (night) P.glow(200, H * 0.66, 260, '#ff9a4d', 0.5);
    mid();
    const y = H * 0.70;
    P.ground(104, y, 88, 0.22); P.poly([20, y, 186, y, 104, y - 118], '#ff7a59'); P.poly([78, y, 130, y, 104, y - 118], '#3a2348'); P.poly([104, y - 118, 130, y, 148, y], '#ffa07e');
    if (o.prop === 'fire') {
      const fy = H * 0.735; for (const d of [-1, 1]) P.at(250, fy, 1, d * 0.28, () => P.rect(-42, -8, 84, 14, 7, '#6b4632'));
      if (P.truth < 0.7) for (let i = 0; i < 3; i++) { const h = [76, 54, 32][i] + S(t * (9 + i * 3)) * 7, w = [28, 20, 12][i]; P.shape(g => { g.moveTo(250 - w, fy - 6); g.quadraticCurveTo(250 - w, fy - h * 0.5, 250 + S(t * 7 + i) * 7, fy - h); g.quadraticCurveTo(250 + w, fy - h * 0.5, 250 + w, fy - 6); g.closePath(); }, ['#ff6b3d', '#ffa53d', '#ffe66d'][i], 0.95); }
      P.buddy(330, H * 0.735, 0.95, { t, top: '#4ecdc4', beanie: '#7c5cff', look: -1, armL: 1.3, armR: 0.3 }); P.line([297, H * 0.735 - 78, 268, H * 0.735 - 66], 3, '#6b4632'); P.rect(260, H * 0.735 - 73, 15, 13, 5, '#ffffff');
    } else { P.buddy(290, H * 0.73, 1.05, { t, top: '#ffe66d', legs: '#5a7fb8', beanie: '#ff6b6b', armL: 2.6 + S(t * 7) * 0.25, armR: 0.3, mood: 'open' }); }
  },

  street(P, t, o, mid) {
    const H = P.H, fl = H * 0.68, wall = o.wall || '#f4a27a';
    P.bg(wall, o.wall2 || wall);
    for (let r = 0; r < 14; r++) for (let i = 0; i < 6; i++) if ((r * 7 + i * 3) % 5 === 0) P.rect(i * 76 - 20 + (r % 2) * 30, r * 36 + 20, 44, 14, 3, '#ffffff', 0.18);
    P.flat(-60, fl, 520, H, o.ground || '#8d86a8'); P.flat(-60, fl, 520, 14, '#fff4e6', 0.55);
    for (let i = 0; i < 5; i++) P.line([i * 110 - 40, fl + 16, i * 130 - 90, H], 2, '#5c5678', 0.35);
    if (o.prop !== 'icecream') { P.rect(32, H * 0.18, 86, 104, 8, '#fff4e6'); P.rect(41, H * 0.18 + 9, 68, 86, 4, '#7cc7ff'); P.flat(73, H * 0.18 + 9, 5, 86, '#fff4e6'); P.rect(26, H * 0.18 + 104, 98, 20, 6, '#b8574a'); for (let i = 0; i < 4; i++) { P.circle(42 + i * 22, H * 0.18 + 98 + S(t * 1.3 + i) * 1.5, 11, ['#ff7a9c', '#ffe66d', '#ffffff', '#ff7a59'][i]); } }
    mid();
    if (o.prop === 'laundry') {
      const y = H * 0.335; P.curve(g => { g.moveTo(-10, y - 10); g.quadraticCurveTo(200, y + 34, 410, y - 16); }, 3, '#ffffff', 0.9);
      const w = i => S(t * 1.8 + i) * 0.09; P.at(38, y + 6, 1, w(0), () => { P.rect(-22, 0, 44, 56, 5, '#4ecdc4'); }); P.at(346, y - 2, 1, w(1), () => { P.rect(-9, 0, 15, 46, 6, '#ff7a59'); P.rect(12, 0, 15, 46, 6, '#ff7a59'); });
      P.at(292, y + 5, 1, w(2), () => { P.rect(-20, 0, 40, 40, 4, '#ffe66d'); P.rect(-34, 0, 20, 16, 5, '#ffe66d'); P.rect(14, 0, 20, 16, 5, '#ffe66d'); });
      P.cat(100, H * 0.745, 1.15, { t, color: '#e8a04c', sleepy: true });
    } else if (o.prop === 'icecream') {
      const x = 120, y = H * 0.745; P.ground(x + 10, y + 6, 105, 0.22);
      P.rect(x - 76, y - 110, 170, 96, 14, '#fff4e6'); P.rect(x - 76, y - 58, 170, 14, 2, '#ff7a9c'); for (const d of [-44, 62]) { P.circle(x + d, y - 8, 21, '#4a4468'); P.circle(x + d, y - 8, 8, '#fff4e6'); }
      P.rect(x + 2, y - 262, 7, 156, 3, '#6b4632'); for (let i = 0; i < 6; i++) P.shape(g => { g.moveTo(x + 5, y - 292); g.lineTo(x - 91 + i * 32, y - 232); g.quadraticCurveTo(x - 75 + i * 32, y - 216, x - 59 + i * 32, y - 232); g.closePath(); }, i % 2 ? '#fff4e6' : '#4ecdc4');
      P.poly([x - 34, y - 112, x - 8, y - 112, x - 21, y - 150 + 76], '#e0a458'); P.circle(x - 21, y - 122, 15, '#ffb3c7'); P.circle(x - 21, y - 142, 12, '#fff0b8'); P.circle(x - 21, y - 156, 4, '#ff4d5e');
      P.buddy(x + 160, y + 4, 1.05, { t, top: '#7c5cff', style: 'curly', hair: '#2f1c1c', skin: '#c98757', armL: 1.9 + S(t * 3) * 0.1, armR: 0.3, eyes: 'happy', mood: 'open', look: -1 }); P.poly([x + 107, y - 118, x + 125, y - 118, x + 116, y - 90], '#e0a458'); P.circle(x + 116, y - 125, 11, '#9be3c0');
    } else if (o.prop === 'bus') {
      P.rect(60, H * 0.745 - 200, 9, 204, 3, '#fff4e6'); P.circle(64, H * 0.745 - 206, 30, '#4ecdc4'); P.text('41', 64, H * 0.745 - 205, 27, '#ffffff');
      P.rect(112, H * 0.745 - 48, 200, 14, 5, '#8a5136'); P.rect(112, H * 0.745 - 92, 200, 12, 5, '#8a5136'); P.rect(126, H * 0.745 - 40, 11, 44, 3, '#4a4468'); P.rect(288, H * 0.745 - 40, 11, 44, 3, '#4a4468');
      P.buddy(130, H * 0.75, 1.05, { t, top: '#ff7a9c', beanie: '#ffe66d', look: S(t * 0.8), mood: 'smile', stepR: S(t * 6) * 3 });
    }
  },

  kitchen(P, t, o, mid) {
    const H = P.H, y = H * 0.655;
    P.bg(o.wall || '#9ee0d0', o.wall2 || '#c9f0dd');
    for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) P.rect(i * 48 - 14, r * 48 + H * 0.05, 43, 43, 5, '#ffffff', 0.16 + ((r * 3 + i * 5) % 4) * 0.035);
    if (o.shelf !== false) { P.rect(-10, H * 0.27, 150, 12, 4, '#8a5136'); P.rect(14, H * 0.27 - 48, 34, 48, 6, '#ff7a59'); P.rect(56, H * 0.27 - 38, 28, 38, 6, '#ffe66d'); P.rect(92, H * 0.27 - 54, 28, 54, 8, '#7cc7ff'); }
    mid();
    P.flat(-60, y, 520, H, o.table || '#d98b5a'); P.flat(-60, y, 520, 14, '#ffffff', 0.25);
    const py = y + 52;
    if (o.prop === 'pancakes') {
      const j = S(t * 3) * 3 * (1 - P.truth); P.ground(200, py + 20, 128, 0.25); P.oval(200, py + 8, 132, 26, '#ffffff'); P.oval(200, py + 3, 104, 17, '#e4ecf5');
      for (let i = 0; i < 6; i++) { const yy = py - 8 - i * 21, xx = 200 + S(t * 3 - i * 0.45) * i * 0.9 * (1 - P.truth); P.rect(xx - 86, yy - 14, 172, 24, 12, i % 2 ? '#e8a552' : '#dd9440'); P.oval(xx, yy - 13, 84, 10, '#f7c779'); }
      const ty = py - 135; P.shape(g => { g.ellipse(200 + j, ty + 6, 66, 12, 0, 0, TAU); }, '#a8521f');
      for (let i = 0; i < 4; i++) { const L = 34 + ((t * 26 + i * 31) % 56); P.rect(146 + i * 34 + j * 0.5, ty + 4, 13, Math.min(L, 94), 7, '#a8521f'); }
      P.at(200 + j * 1.4, ty - 8, 1, S(t * 3) * 0.05, () => { P.rect(-22, -16, 44, 24, 6, '#fff0a8'); });
      P.face(200, py - 62, 1.3, { t, seed: 1, gap: 20 });
      P.curve(g => { g.moveTo(262, ty - 150); g.quadraticCurveTo(222 + j, ty - 60, 214 + j, ty - 12); }, 7, '#a8521f'); P.at(284, ty - 160, 1, -0.5, () => { P.rect(-30, -26, 64, 44, 12, '#ffe66d'); P.rect(34, -16, 14, 26, 7, '#ffe66d'); });
    } else if (o.prop === 'ramen') {
      P.ground(200, py + 40, 130, 0.25); P.oval(200, py - 40, 136, 34, '#fff4e6'); P.oval(200, py - 40, 120, 26, '#e8894a');
      for (let i = 0; i < 6; i++) P.curve(g => { const x = 120 + i * 22; g.moveTo(x, py - 38); g.quadraticCurveTo(x + 16, py - 56 + S(t * 2 + i) * 4, x + 36, py - 34); }, 6, '#ffe3a0');
      P.oval(152, py - 48, 26, 17, '#ffffff'); P.circle(154, py - 48, 10, '#ffb52e'); P.oval(248, py - 46, 24, 13, '#ff9fae'); P.rect(258, py - 84, 28, 42, 3, '#2f5d46'); for (let i = 0; i < 6; i++) P.circle(178 + i * 13, py - 38 + (i % 3) * 5, 3.6, '#63cc8d');
      P.shape(g => { g.moveTo(64, py - 40); g.quadraticCurveTo(82, py + 40, 142, py + 44); g.lineTo(258, py + 44); g.quadraticCurveTo(318, py + 40, 336, py - 40); g.quadraticCurveTo(200, py + 10, 64, py - 40); }, '#ff6257'); P.face(200, py + 14, 1.2, { t, seed: 6, gap: 17, eyes: 'happy', mood: 'open' });
      if (P.truth < 0.5) for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; P.oval(150 + i * 50 + S(t * 2 + i) * 10, py - 80 - u * 130, 13 + u * 20, 10 + u * 13, '#ffffff', 0.38 * (1 - u)); }
      P.at(290, py - 92, 1, 0.5, () => { P.rect(-4, -120, 7, 150, 3, '#6b4632'); P.rect(9, -120, 7, 150, 3, '#6b4632'); });
    } else if (o.prop === 'cake') {
      P.ground(200, py + 34, 120, 0.25); P.rect(192, py - 6, 16, 42, 4, '#e4ecf5'); P.oval(200, py + 34, 54, 11, '#e4ecf5'); P.oval(200, py - 8, 126, 22, '#ffffff');
      const a = t * 0.8; P.rect(110, py - 86, 180, 78, 14, '#fff0f5'); P.rect(140, py - 142, 120, 58, 12, '#ffb3d6');
      for (let i = 0; i < 9; i++) { const an = a + i * TAU / 9; if (C(an) > -0.1) { P.circle(200 + S(an) * 86, py - 84 + C(an) * 5, 9, '#ff7a9c'); } }
      for (let i = 0; i < 7; i++) { const an = -a + i * TAU / 7; if (C(an) > -0.1) P.circle(200 + S(an) * 56, py - 140 + C(an) * 4, 7, '#fff4e6'); }
      P.circle(200, py - 154, 13, '#ff4d5e'); P.curve(g => { g.moveTo(200, py - 166); g.quadraticCurveTo(206, py - 180, 216, py - 182); }, 3, '#4fb477'); P.face(200, py - 48, 1.15, { t, seed: 9, gap: 16 });
      const px = 200 + S(t * 1.6) * 60; P.at(px, py - 176, 1, S(t * 1.6) * 0.25, () => { P.poly([-20, -64, 20, -64, 0, 0], '#7cc7ff'); P.rect(-22, -78, 44, 18, 8, '#5aa8e6'); });
    }
  },

  window(P, t, o, mid) {
    const H = P.H, snow = o.weather === 'snow', wy = H * 0.15, wh = H * 0.47;
    P.bg(o.wall || '#c58fb5', o.wall2 || '#9d6fa3');
    P.rect(44, wy - 12, 312, wh + 24, 16, '#fff4e6'); P.rect(58, wy, 284, wh, 8, snow ? '#7f9bd1' : '#4d6695');
    P.g.save(); P.g.beginPath(); P.g.rect(58, wy, 284, wh); P.g.clip();
    for (let i = 0; i < 5; i++) P.rect(48 + i * 62, wy + wh - 80 - (i * 37) % 60, 52, 200, 4, snow ? '#5f79b3' : '#374b78');
    for (let i = 0; i < 10; i++) P.rect(60 + (i * 53) % 270, wy + wh - 60 - (i * 31) % 50, 8, 10, 1, '#ffe08a', 0.8);
    if (snow) for (let i = 0; i < 26; i++) { const u = (t * 0.12 + i * 0.137) % 1; P.circle(58 + ((i * 61) % 284) + S(t + i) * 9, wy + u * wh, 2 + (i % 3), '#ffffff', 0.9); }
    else for (let i = 0; i < 22; i++) { const u = (t * 0.9 + i * 0.171) % 1, x = 58 + (i * 61) % 284; P.line([x, wy + u * wh, x - 3, wy + u * wh + 15], 2, '#cfe4ff', 0.55); }
    if (o.outside) mid();
    P.g.restore();
    P.flat(196, wy, 9, wh, '#fff4e6'); P.flat(58, wy + wh * 0.42, 284, 9, '#fff4e6');
    if (!o.outside) mid();
    for (const d of [-1, 1]) P.shape(g => { const x = 200 + d * 172; g.moveTo(x - d * -34, wy - 40); g.lineTo(x - d * 34, wy - 40); g.quadraticCurveTo(x - d * 14 + S(t * 0.8) * 4, wy + wh * 0.5, x - d * 6, wy + wh + 60); g.lineTo(x + d * 40, wy + wh + 60); g.closePath(); }, o.curtain || '#ffb36b');
    P.rect(24, wy + wh + 10, 352, 22, 7, '#fff4e6');
    P.cat(o.catX || 150, wy + wh + 14, 1.25, { t, color: o.cat || '#5b5470', sleepy: o.sleepy });
    P.rect(276, wy + wh - 40, 42, 52, 8, '#ff7a59'); for (const [dx, dy, r] of [[-20, -30, -0.6], [0, -44, 0], [20, -30, 0.6]]) P.oval(297 + dx, wy + wh - 32 + dy, 10, 28, '#63b77f', 1, r);
    P.rect(-20, H * 0.76, 440, 200, 40, '#7a4f86');
  },

  field(P, t, o, mid) {
    const H = P.H; P.bg('#6fcdf5', '#bfeef5', '#f2fbe0');
    P.glow(80, H * 0.14, 150, '#fff6c8', 0.9); P.circle(80, H * 0.14, 32, '#ffe98a');
    cloud(P, 280 + S(t * 0.1) * 16, H * 0.16, 1.1); cloud(P, 130 + S(t * 0.12) * 12, H * 0.27, 0.75);
    P.shape(g => { g.moveTo(-60, H * 0.54); g.quadraticCurveTo(110, H * 0.42, 460, H * 0.53); g.lineTo(460, H); g.lineTo(-60, H); }, '#8fd17c');
    P.tree(332, H * 0.55, 1.05, '#4fae68');
    P.shape(g => { g.moveTo(-60, H * 0.60); g.quadraticCurveTo(260, H * 0.53, 460, H * 0.62); g.lineTo(460, H + 60); g.lineTo(-60, H + 60); }, '#6cbf66');
    mid();
    for (let i = 0; i < 16; i++) { const x = (i * 67) % 400, y = H * (0.63 + ((i * 29) % 34) / 100); P.circle(x, y, 4, ['#ffffff', '#ffe66d', '#ff9fc0'][i % 3]); }
    if (o.prop === 'dog') { const j = P.truth > 0.5 ? 0 : bump(t, 4.5) * 26; P.dog(185, H * 0.73 - j, 1.3, { t }); const bx = 318, by = H * 0.70 - bump(t, 4.5) * 74; P.ground(bx, H * 0.735, 16, 0.2); P.circle(bx, by, 14, '#ff5d73'); }
    if (o.prop === 'kite') { const kx = 250 + S(t * 0.9) * 46, ky = H * 0.26 + C(t * 1.3) * 18; P.curve(g => { g.moveTo(132, H * 0.735 - 112); g.quadraticCurveTo(170, H * 0.42, kx, ky); }, 2, '#ffffff', 0.9); P.at(kx, ky, 1.15, 0.5 + S(t) * 0.15, () => { P.poly([0, -44, 30, 0, 0, 52, -30, 0], '#ff7a59'); P.poly([0, -44, 30, 0, 0, 0], '#ffe66d'); P.poly([0, 52, -30, 0, 0, 0], '#7c5cff'); }); P.buddy(110, H * 0.735, 1.12, { t, top: '#ff7a9c', legs: '#35508f', style: 'bun', hair: '#2f1c1c', skin: '#d99a6c', armR: 2.4 + S(t * 2) * 0.1, armL: 0.4, mood: 'open', look: 1 }); }
  },

  pendulum(P, t, o, mid) {
    const H = P.H; P.bg('#2c2458', '#4a3a86'); mid();
    const cy = H * 0.5; P.circle(200, cy, 164, '#3a2f70'); P.circle(200, cy, 152, '#f7dcae');
    const g = P.g; g.save(); g.beginPath(); g.arc(200, cy, 152, 0, TAU); g.clip();
    const cols = ['#ff7a59', '#4ecdc4', '#7c5cff', '#ff7a9c'], n = 260, T = t * 0.55;
    const px = u => 200 + S(u * 3.0) * 128 * C(u * 0.071), py = u => cy + S(u * 2.02 + 1) * 128 * C(u * 0.05);
    for (let k = 0; k < 4; k++) { g.beginPath(); for (let i = 0; i <= n / 4; i++) { const u = T * 3 - (k * n / 4 + i) * 0.06; i ? g.lineTo(px(u), py(u)) : g.moveTo(px(u), py(u)); } g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = P.col(cols[k], 0.95 - k * 0.18); g.stroke(); }
    g.restore(); const X = px(T * 3), Y = py(T * 3); P.line([200, -20, X, Y - 32], 3, '#ffffff', 0.7); P.poly([X - 15, Y - 34, X + 15, Y - 34, X, Y], '#ffe66d');
  },

  pottery(P, t, o, mid) {
    const H = P.H, y = H * 0.68; P.bg('#f7d9b8', '#eeb98e'); P.rect(-10, H * 0.2, 430, 12, 3, '#a86b45');
    for (let i = 0; i < 5; i++) { const x = 40 + i * 80, h = 34 + (i * 17) % 26; P.rect(x - 17, H * 0.2 - h, 34, h, 12, ['#4ecdc4', '#ff7a59', '#fff4e6', '#7c5cff', '#ffe66d'][i]); P.rect(x - 11, H * 0.2 - h - 8, 22, 12, 4, ['#4ecdc4', '#ff7a59', '#fff4e6', '#7c5cff', '#ffe66d'][i]); }
    mid();
    P.flat(-60, y + 26, 520, H, '#a86b45'); P.ground(200, y + 34, 140, 0.25); P.oval(200, y + 20, 138, 28, '#6b4632'); P.oval(200, y + 13, 128, 24, '#8a5d45');
    const br = 0.5 + 0.5 * S(t * 0.7), wob = S(t * 11) * 1.2, r = i => { const u = i / 10; return (44 + 46 * S(u * Math.PI * (0.75 + br * 0.35) + 0.25) + (u > 0.85 ? 12 : 0)); };
    P.shape(g => { for (let i = 0; i <= 10; i++) g.lineTo(200 - r(i) + wob, y + 12 - i * 17); for (let i = 10; i >= 0; i--) g.lineTo(200 + r(i) + wob, y + 12 - i * 17); g.closePath(); }, '#d9774f');
    for (let i = 1; i < 10; i += 2) { const off = (t * 3 + i) % 2 - 1; P.oval(200 + wob + off * r(i) * 0.5, y + 12 - i * 17, r(i) * 0.36, 2.6, '#f2a07c', 0.75); }
    P.oval(200 + wob, y - 158, r(10), 12, '#a8522f');
    const hy = y - 74 + S(t * 0.7) * 34; for (const d of [-1, 1]) { P.line([200 + d * 260, hy + 70, 200 + d * (r(5) + 34), hy + 6], 32, '#7c5cff'); P.oval(200 + d * (r(5) + 14), hy, 27, 19, '#e8ac82', 1, d * 0.4); for (let i = 0; i < 3; i++) P.line([200 + d * (r(5) + 16), hy - 10 + i * 9, 200 + d * (r(5) - 6), hy - 12 + i * 9], 9, '#e8ac82'); }
  },

  // Hands making a bunny. The shadow has an owner: perfectly normal.
  puppets(P, t, o, mid) {
    const H = P.H; P.bg('#ffdf9e', '#f7b267'); P.glow(200, H * 0.42, 230, '#fffbe6', 0.95); mid();
    const w = S(t * 3) * 0.14, sh = '#7a4a2e';
    const bunny = (x, y, s, c, a) => P.at(x, y, s, 0, () => { P.oval(0, 0, 56, 48, c, a); P.at(-12, -36, 1, -0.18 + w, () => P.oval(0, -44, 14, 52, c, a)); P.at(18, -34, 1, 0.25 - w, () => P.oval(0, -42, 14, 50, c, a)); P.oval(-54, 12, 26, 18, c, a); P.rect(-24, 30, 60, 130, 24, c, a); });
    if (o.animal === 'bird') P.at(200, H * 0.4 + S(t * 2) * 8, 1.15, 0, () => { const f = S(t * 5) * 34; for (const d of [-1, 1]) P.shape(g => { g.moveTo(0, 10); g.quadraticCurveTo(d * 60, -60 - f, d * 128, -34 - f * 1.3); g.quadraticCurveTo(d * 70, 10 - f * 0.3, 0, 36); }, sh, 0.8); P.oval(0, 4, 17, 36, sh, 0.9); P.circle(0, -34, 15, sh, 0.9); });
    else { bunny(206, H * 0.38, 1.2, sh, 0.82); if (P.truth < 0.5) P.circle(178, H * 0.38 - 8, 6, '#ffe9b8'); }
    const y = H * 0.70; for (const d of [-1, 1]) { P.line([200 + d * 150, H * 0.86, 200 + d * 42, y + 18], 46, d < 0 ? '#4ecdc4' : '#ff7a59'); P.oval(200 + d * 24, y, 34, 27, '#f2b98c', 1, d * 0.5); }
    for (let i = 0; i < 2; i++) P.at(188 + i * 26, y - 16, 1, (i ? 0.25 : -0.18) + (i ? -w : w), () => P.rect(-8, -56, 16, 62, 8, '#f2b98c')); P.rect(140, y - 10, 40, 15, 7, '#f2b98c');
  },
  // Tiny cat, enormous shadow. Also normal: look, it's attached.
  bigcat(P, t, o, mid) {
    const H = P.H; P.bg('#ffc9a3', '#ff9e80'); P.glow(330, H * 0.7, 380, '#fff3c9', 0.8); mid();
    const c = '#8c4a52', tl = S(t * 1.6) * 0.2; P.at(168, H * 0.70, 1, 0, () => {
      P.curve(g => { g.moveTo(-60, -60); g.quadraticCurveTo(-150, -80 + tl * 80, -120, -190 + tl * 60); }, 24, c, 0.8); P.oval(0, -110, 92, 118, c, 0.8); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; P.circle(C(a) * 82, -258 + S(a) * 76 + S(t * 1.6) * 2, 32, c, 0.8); } P.circle(0, -258, 84, c, 0.8); });
    P.flat(-60, H * 0.70, 520, H, '#b8605a'); P.flat(-60, H * 0.70, 520, 9, '#fff4e6', 0.6); P.cat(268, H * 0.755, 0.72, { t, color: '#f0a24e' });
  },
  dial(P, t, o, mid) {
    const H = P.H, y = H * 0.55, a = t * 0.5; P.bg('#a8e0c0', '#dff2b8'); mid(); P.ground(200, y + 90, 170, 0.18); P.oval(200, y + 20, 156, 104, '#b9a88c'); P.oval(200, y, 156, 104, '#efe2c4');
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; P.oval(200 + C(an) * 128, y + S(an) * 84, 8, 6, i % 3 ? '#b9a88c' : '#ff7a59'); }
    P.shape(g => { g.moveTo(200, y); g.lineTo(200 + C(a - 0.09) * 118, y + S(a - 0.09) * 78); g.lineTo(200 + C(a + 0.09) * 118, y + S(a + 0.09) * 78); g.closePath(); }, '#5c4a5e', 0.75); P.poly([192, y + 4, 210, y + 4, 204, y - 112], '#ff7a59');
    const sx = 200 - C(a) * 150, sy = H * 0.2 - S(a) * 40; P.glow(sx, sy, 90, '#fff6c8', 0.9); P.circle(sx, sy, 26, '#ffe066'); P.face(sx, sy - 2, 0.8, { t, seed: 4, eyes: 'happy' });
  },

  space(P, t, o, mid) {
    const H = P.H; P.bg('#150f3a', '#2a1a5e', '#5a2f7e'); for (let i = 0; i < 60; i++) P.circle((i * 83.1) % 400, (i * 47.9) % H, 0.9 + (i % 3) * 0.7, '#ffffff', 0.45 + 0.45 * S(t * 1.6 + i * 1.3)); mid();
    const y = H * 0.45, r = 92; P.at(200, y, 1, -0.32, () => { P.g.beginPath(); P.g.ellipse(0, 0, 176, 42, 0, Math.PI, TAU); P.g.lineWidth = 19; P.g.strokeStyle = P.col('#ffd08a'); P.g.stroke(); });
    P.circle(200, y, r, '#ff8f70'); P.g.save(); P.g.beginPath(); P.g.arc(200, y, r, 0, TAU); P.g.clip(); for (let i = 0; i < 4; i++) P.rect(((t * 16 + i * 90) % 360) - 0, y - 66 + i * 36, 120, 15, 8, '#ffb08a', 0.8); P.g.restore(); P.face(200, y - 4, 2, { t, seed: 2, gap: 14, big: true });
    P.at(200, y, 1, -0.32, () => { P.g.beginPath(); P.g.ellipse(0, 0, 176, 42, 0, 0, Math.PI); P.g.lineWidth = 19; P.g.strokeStyle = P.col('#ffd08a'); P.g.stroke(); });
    const a = t * 0.7; P.circle(200 + C(a) * 150, y + 190 + S(a) * 26, 25, '#9be3d8'); P.face(200 + C(a) * 150, y + 188 + S(a) * 26, 0.7, { t, seed: 7, mood: 'o' });
  },

  // The bait.
  cutie(P, t, o, mid) {
    const H = P.H; P.bg(o.sky || '#ffe3f1', o.sky2 || '#ffc4de'); for (let i = 0; i < 12; i++) { const u = (t * 0.08 + i * 0.083) % 1; P.heart((i * 71) % 400 + S(t + i) * 12, H * (1 - u), 0.7 + (i % 3) * 0.3, '#ffffff', 0.65); }
    P.shape(g => { g.moveTo(-60, H * 0.66); g.quadraticCurveTo(200, H * 0.6, 460, H * 0.66); g.lineTo(460, H + 60); g.lineTo(-60, H + 60); }, o.floor || '#ff9fc8'); mid();
    const hop = P.truth > 0.5 ? 0 : bump(t, 3.2) * 26;
    P.puff(200, H * 0.72 - hop, 1.55, { t, color: o.color, color2: o.color2, wave: true, tilt: S(t * 1.6) * 0.06, look: S(t * 0.9), mood: 'open' });
    P.puff(72, H * 0.745 - bump(t + 0.4, 4) * 16, 0.5, { t: t + 1, color: '#fff3c4', color2: '#ffdf80' }); P.puff(332, H * 0.75 - bump(t + 0.9, 4) * 16, 0.44, { t: t + 2, color: '#cfeeff', color2: '#9fd4ff' });
  },

  // Next week.
  you(P, t, o, mid) {
    const H = P.H; P.bg('#1c1a3d', '#352b5e'); P.flat(-60, H * 0.70, 520, H, '#241f45');
    P.rect(36, H * 0.16, 104, 130, 8, '#4a4380'); P.rect(45, H * 0.16 + 9, 86, 112, 4, '#0f1130'); P.circle(104, H * 0.16 + 42, 15, '#fff4cf'); P.flat(86, H * 0.16 + 9, 4, 112, '#4a4380');
    mid();
    P.glow(200, H * 0.53, 250, '#9fb4ff', 0.6);
    P.rect(56, H * 0.60, 288, 200, 44, '#5a4a94'); P.rect(40, H * 0.655, 320, 200, 40, '#6b59ab');
    const b = S(t * 1.5) * 1.5, y = H * 0.70 + b; // someone, from behind, lit by a small screen
    P.rect(134, y - 84, 132, 190, 52, '#2f6f86'); P.circle(200, y - 128, 47, '#2f1f2b'); P.rect(150, y - 100, 100, 30, 15, '#3b8aa5');
    P.line([250, y - 40, 292, y - 74], 26, '#2f6f86'); P.circle(296, y - 82, 14, '#f2b98c');
    P.at(302, y - 128, 1, 0.1, () => { P.rect(-31, -56, 62, 112, 10, '#0b0918'); P.rect(-26, -51, 52, 102, 6, '#ffb3d6'); const u = (t * 0.16) % 1, k = u < 0.12 ? ease(u / 0.12) : 1; P.g.save(); P.g.beginPath(); P.g.rect(-26, -51, 52, 102); P.g.clip(); P.puff(0, 40 + (1 - k) * 100, 0.36, { t, noGround: true }); if (k < 1) { P.flat(-26, -51 - k * 102, 52, 102, '#ffcf8f'); } P.g.restore(); });
  },
};
export const sceneNames = Object.keys(scenes);
