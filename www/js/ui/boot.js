// The very first moment. Android shows a still picture while the app wakes up; this
// one's exactly the same, in exactly the same place. Then it blinks, ducks, and the
// hole gets ripped open until you're looking at the title screen.
import { Ink } from '../art/ink.js';
import { opening } from '../art/badge.js';
import { sound } from '../audio.js';
import { calm } from './motion.js';
const SHOWN = 520, RIP = 760, POSES = 13, SIZE = 288 / 432;

export function boot() {
  const R = document.querySelector('#boot'); if (!R) return () => {}; const born = performance.now();
  return () => {
    const go = () => {
      if (calm()) { R.classList.add('gone'); setTimeout(() => R.remove(), 300); return; }
      const c = document.createElement('canvas'), w = innerWidth, h = innerHeight, K = Math.min(1.5, window.devicePixelRatio || 1), far = Math.hypot(w, h) / 2 / (112 * SIZE) * 1.25; c.width = Math.round(w * K); c.height = Math.round(h * K); const g = c.getContext('2d'), P = new Ink(g, 0); let t0 = 0, last = -2;
      const draw = (k, blink) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(K * SIZE, 0, 0, K * SIZE, K * (w / 2 - 216 * SIZE), K * (h / 2 - 216 * SIZE)); P.K = K * SIZE; P.boil = Math.round(k * 9); opening(P, k, { far, blink }); };
      const f = now => {
        if (!t0) t0 = now; const u = (now - t0) / RIP, pose = u < 0.16 ? -1 : Math.floor((u - 0.16) / 0.84 * POSES); if (u >= 1) { R.remove(); return; } requestAnimationFrame(f);
        if (pose !== last) { last = pose; draw(pose < 0 ? 0 : (pose + 1) / POSES, pose < 0 ? 0.1 : 1); if (!c.parentNode) { R.append(c); R.classList.add('live'); } if (pose === 1) sound.rip(); }
      }; requestAnimationFrame(f);
    };
    setTimeout(go, Math.max(0, SHOWN - (performance.now() - born)));
  };
}
