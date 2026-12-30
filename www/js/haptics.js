// Vibration. In the app it uses a tiny native plugin with real strength
// control; in a browser it falls back to plain on/off buzzes.
import { cfg } from './config.js';

export const haptics = {
  on: true, rumbleAt: 0,
  native() { const c = globalThis.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.nativePromise ? c : null; },
  send(timings, amps) {
    if (!this.on || cfg.buzz.strength <= 0) return;
    const k = cfg.buzz.strength, a = amps.map(v => Math.max(0, Math.min(255, Math.round(v * k * 255))));
    if (this.log) this.log.push([timings, a]);
    const c = this.native();
    if (c) { c.nativePromise('Feel', 'buzz', { timings, amps: a }).catch(() => {}); return; }
    // No strength control here: fake "weaker" with "shorter".
    if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) try { const p = timings.map((ms, i) => i % 2 ? ms : Math.round(ms * Math.min(1, 0.35 + a[i] / 255))); navigator.vibrate(p); } catch {}
  },
  tick(amp) { if (amp > 0.02) this.send([12], [amp]); },
  thud(amp, ms = 34) { if (amp > 0.02) this.send([ms], [amp]); },
  beat(amp) { if (amp > 0.02) this.send([22, 95, 30], [amp, 0, amp * 0.7]); },
  // Call every frame; strength follows the pull like a motor under load.
  rumble(now, amp) {
    if (now - this.rumbleAt < 0.075) return;
    this.rumbleAt = now;
    if (amp > 0.06) this.send([95], [amp]);
  },
  // A buzz that tells the same story as the picture. Beats are [when 0..1, ms, strength].
  story(id, len, amp) {
    const B = STORIES[SAME[id] || id] || [[0.05, 60, 0.6], [0.6, 160, 1]], times = [], amps = []; let at = 0;
    for (const [k, ms, a] of B) { const gap = Math.max(12, Math.round(k * len * 1000 - at)); times.push(gap, ms); amps.push(0, a * amp); at += gap + ms; } this.send(times, amps);
  },
  stop() { const c = this.native(); if (c) c.nativePromise('Feel', 'stop', {}).catch(() => {}); else if (navigator.vibrate) try { navigator.vibrate(0); } catch {} },
};
const run = (n, a, b, ms, v0, v1) => Array.from({ length: n }, (_, i) => [a + (b - a) * i / Math.max(1, n - 1), ms, v0 + (v1 - v0) * i / Math.max(1, n - 1)]);
const SAME = { street: 'stop', machine: 'wash', kitchens: 'kitchen', photo: 'pier', upstreet: 'flats', drawer: 'wall', sticker: 'note', singer: 'mirror', mirror: 'peel' };
const STORIES = {
  peel: [[0.08, 30, 0.6], [0.2, 30, 0.6], [0.3, 30, 0.6], [0.38, 30, 0.7], [0.5, 220, 1]],
  dates: [[0.18, 40, 0.6], ...run(7, 0.34, 0.66, 18, 0.3, 0.6), [0.72, 160, 1]],
  shake: [[0.2, 30, 0.4], [0.32, 30, 0.5], [0.42, 200, 0.9], [0.7, 260, 0.5]],
  gulls: [...run(8, 0.04, 0.34, 26, 0.5, 0.8), [0.45, 30, 0.6], [0.585, 260, 1], [0.74, 60, 0.4]],
  cans: [[0.14, 30, 0.5], [0.2, 30, 0.5], [0.46, 240, 0.9], [0.7, 120, 0.4]],
  door: [[0.05, 30, 0.9], [0.1, 30, 0.9], [0.15, 30, 0.9], [0.32, 30, 1], [0.37, 30, 1], [0.42, 30, 1]],
  stepout: [[0.08, 200, 0.2], [0.4, 40, 0.5], [0.52, 45, 0.65], [0.64, 50, 0.8], [0.74, 160, 1]],
  drain: [...run(10, 0.04, 0.6, 26, 0.7, 0.12), [0.7, 120, 0.8]],
  tear: [...run(12, 0.12, 0.42, 20, 0.3, 0.9), [0.46, 170, 1]],
  blind: [...run(14, 0.16, 0.56, 12, 0.25, 0.7), [0.6, 90, 1], [0.7, 30, 0.4]],
  pullout: [[0.02, 500, 0.35], [0.5, 40, 0.9], [0.66, 160, 0.7]],
  stop: [[0.0, 420, 0.7], [0.18, 40, 0.5], [0.26, 40, 0.4], [0.66, 180, 0.9]],
  wash: [...run(8, 0.02, 0.5, 45, 0.9, 0.3), [0.66, 160, 0.8]],
  pier: [[0.05, 40, 0.6], ...run(8, 0.1, 0.32, 18, 0.4, 0.8), [0.37, 140, 1]],
  kitchen: [[0.14, 80, 0.9], [0.27, 80, 0.85], [0.4, 80, 0.8], [0.52, 80, 0.75], [0.63, 20, 0.5]],
  moons: [[0.06, 20, 0.5], ...run(7, 0.12, 0.36, 16, 0.3, 0.6), [0.68, 160, 0.7]],
  flour: [...run(14, 0.16, 0.76, 18, 0.35, 0.5), [0.8, 120, 0.7]],
  pancakes: [...run(9, 0.06, 0.6, 22, 0.8, 0.4), [0.74, 60, 0.8], [0.82, 60, 0.8]],
  mirror: [[0.02, 30, 0.3], [0.1, 30, 0.3], [0.3, 60, 0.9], [0.6, 110, 1]],
  flats: [...run(16, 0.03, 0.31, 12, 0.3, 0.5), [0.7, 260, 1]],
  prints: [...run(6, 0.12, 0.56, 34, 0.7, 0.2), [0.7, 160, 0.7]],
  party: [[0.02, 90, 0.5], [0.13, 260, 0.3], [0.3, 45, 0.8], [0.38, 45, 0.8], [0.5, 60, 1]],
  wall: [...run(9, 0.05, 0.52, 16, 0.4, 0.6), [0.6, 30, 1]],
  note: [...run(5, 0.03, 0.27, 40, 0.5, 0.7), [0.4, 300, 0.25], [0.7, 300, 0.2]],
  bed: [[0.02, 45, 0.6], [0.08, 35, 0.4], [0.16, 45, 0.7], [0.22, 35, 0.5], [0.37, 120, 1], [0.64, 90, 0.8], [0.86, 400, 0.3]],
};
