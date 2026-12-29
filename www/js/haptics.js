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
  reveal(amp) { this.send([26, 40, 18, 55, 34, 30, 14, 90, 190], [amp * .5, 0, amp * .35, 0, amp * .7, 0, amp * .4, 0, amp]); },
  stop() { const c = this.native(); if (c) c.nativePromise('Feel', 'stop', {}).catch(() => {}); else if (navigator.vibrate) try { navigator.vibrate(0); } catch {} },
};
