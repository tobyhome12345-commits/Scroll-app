// The one thing that keeps turning up. A shadow with nobody to cast it.
// Same shape in every post, so players learn to recognise it.
import { TAU, clamp01, lerp } from './pen.js';

// a: {x, y (feet), h, lean, flip}  s: {t, wake 0..1, reach 0..1, truth 0..1, step 0..1, word, write 0..1}
export function drawShadow(P, a, s) {
  const g = P.g, H = P.H, step = s.step || 0;
  const h = lerp(a.h, H * 0.475, step);
  const x = lerp(a.x, 200, step), y = lerp(a.y * H, H * 0.735, step);
  const k = h / 300, wake = s.wake || 0, t = s.t || 0;
  const sway = Math.sin(t * (0.55 + wake * 0.5)) * (0.012 + 0.018 * wake) + (a.lean || 0) * (1 - step);
  const base = lerp(a.dark || 0.5, 0.94, step);
  const soft = lerp(1, 0.4, step);
  // Drawn solid off to one side, then laid down see-through, so limbs don't
  // show through each other. The faint bigger copies make a cheap soft edge.
  const o = stamp(t, wake, s.reach || 0, step);
  g.save();
  g.translate(x, y); g.rotate(sway); g.scale(k * (a.flip ? -1 : 1), k);
  const alpha = g.globalAlpha;
  for (const [grow, al] of [[1.055, base * 0.13 * soft], [1.025, base * 0.22 * soft], [1, base]]) {
    g.globalAlpha = alpha * al;
    g.drawImage(o, -W / 2 * grow, -(HGT - 20) - (grow - 1) * 160, W * grow, HGT * grow);
  }
  g.globalAlpha = alpha;
  // Fully awake, it has eyes. Only just.
  const eyes = Math.max(clamp01((wake - 0.72) / 0.28) * 0.75, step);
  if (eyes > 0) {
    g.fillStyle = `rgba(238,234,255,${eyes})`;
    const blink = (t % 4.3) < 0.12 ? 0.15 : 1;
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(headX(t, wake) + d * 8.5, -272, 3.6, 4.8 * blink, 0, 0, TAU); g.fill(); }
  }
  g.restore();
}
const W = 260, HGT = 340;
let sheet = null;
function stamp(t, wake, reach, step) {
  const q = 1.5;
  if (!sheet) { sheet = document.createElement('canvas'); sheet.width = W * q; sheet.height = HGT * q; }
  const c = sheet.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sheet.width, sheet.height);
  c.setTransform(q, 0, 0, q, W * q / 2, (HGT - 20) * q);
  c.fillStyle = c.strokeStyle = 'rgb(16,9,36)';
  figure(c, t, wake, reach, 0, step);
  return sheet;
}
const headX = (t, wake) => Math.sin(t * 0.8) * 2 * (1 + wake);

function figure(g, t, wake, reach, grow, step) {
  const hx = headX(t, wake);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(hx, -270, 23 + grow, 28 + grow, Math.sin(t * 0.7) * 0.06 + wake * 0.14 * (1 - step), 0, TAU); g.fill();
  // Too-long body, narrowing to nothing much at the hips.
  g.beginPath();
  g.moveTo(-9 - grow, -250); g.quadraticCurveTo(-36 - grow, -236, -34 - grow, -200);
  g.quadraticCurveTo(-24 - grow, -150, -21 - grow, -108); g.lineTo(-17 - grow, 0); g.lineTo(-3 + grow * .3, 0); g.lineTo(0, -100);
  g.lineTo(3 - grow * .3, 0); g.lineTo(17 + grow, 0); g.lineTo(21 + grow, -108);
  g.quadraticCurveTo(24 + grow, -150, 34 + grow, -200); g.quadraticCurveTo(36 + grow, -236, 9 + grow, -250); g.closePath(); g.fill();
  // Arms that reach the knees, and fingers.
  g.lineWidth = 11 + grow * 1.6;
  const swing = Math.sin(t * 0.9) * 3;
  arm(g, -30, -222, -46 + swing, -150, -40 + swing * 1.6, -72, grow);
  // The other arm lifts as it notices you: it wants to say something.
  const up = clamp01(Math.max(reach, wake * 0.55, step * 0.0));
  arm(g, 30, -222, lerp(46, 74, up), lerp(-150, -206, up), lerp(40, 92, up) + swing, lerp(-72, -286, up), grow);
}
function arm(g, x0, y0, x1, y1, x2, y2, grow) {
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1), w = g.lineWidth;
  g.lineWidth = 3.6 + grow;
  for (const d of [-0.5, -0.17, 0.17, 0.5]) { g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 + Math.cos(a + d) * 21, y2 + Math.sin(a + d) * 21); g.stroke(); }
  g.lineWidth = w;
}

// The word it was trying to show you, scratched on in chalk.
// `clear` is how far down the logo reaches (camera cutouts push it lower): the
// word always fits between that and the top of the shadow's head.
export function drawWord(P, word, write, t, clear = 44) {
  if (!word || write <= 0) return;
  const g = P.g, lines = word.split('\n');
  const head = P.H * 0.263, tall = (lines.length - 1) * 0.92 + 0.72;
  const size = Math.max(44, Math.min(92, 330 / (Math.max(...lines.map(l => l.length)) * 0.62), (head - clear - 6) / tall));
  const top = (clear + head) / 2 - (lines.length - 1) * size * 0.46;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${size}px Fredoka, sans-serif`;
  const total = lines.join('').length; let n = 0;
  lines.forEach((l, i) => {
    const w = g.measureText(l).width; let x = 200 - w / 2;
    for (const ch of l) {
      const cw = g.measureText(ch).width, a = clamp01(write * total - n); n++;
      if (a > 0) {
        const j = (n * 7.3) % 1, wob = Math.sin(t * 9 + n) * 0.7;
        g.save(); g.translate(x + cw / 2, top + i * size * 0.92 + wob); g.rotate((j - 0.5) * 0.13);
        g.fillStyle = `rgba(244,242,255,${a * 0.93})`; g.fillText(ch, 0, 0);
        g.strokeStyle = `rgba(244,242,255,${a * 0.35})`; g.lineWidth = 1.4; g.strokeText(ch, 1.6 + wob * 0.6, -1.5);
        g.restore();
      }
      x += cw;
    }
  });
  g.restore();
}
