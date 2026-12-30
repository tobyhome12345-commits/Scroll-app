// Good manners for the music. On a phone, Android says when somebody rings, when another app's
// already playing something, and when the headphones come out. (See EarsPlugin.java.)
import { music } from './music/index.js';
import { sound } from './audio.js';
import { save } from './save.js';

const cap = () => { const c = globalThis.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.nativePromise ? c : null; };
export const ears = {
  app: null, hushed: false,
  // Before anything makes a noise: is the speaker free?
  async start(force) {
    const c = cap(); this.n = (this.n || 0) + 1; const n = this.n; if (c && save.settings().music) { let free = true; try { free = (await c.nativePromise('Ears', 'start', { force: !!force })).free !== false; } catch {} if (n !== this.n) return; music.busy = !free; }
    if (document.hidden || this.hushed) return; sound.wake(); if (c) sound.unlock(); music.sync();
  },
  // Somebody touched the music controls: they'd like to hear it.
  want() { this.hushed = false; if (music.busy && cap()) return this.start(true); sound.wake(); sound.unlock(); },
  unhush() { if (!this.hushed) return; this.hushed = false; sound.wake(); },
  hear(what) {
    const a = this.app; if (what === 'back') { music.busy = false; sound.ducked = 1; if (!this.hushed && !document.hidden) sound.wake(); music.sync(); }
    else if (what === 'duck') sound.ducked = 0.3; else if (what === 'lost') { music.busy = true; music.sync(); }     // (someone else's turn. The effects are still ours.)
    else if (what === 'pause' || what === 'noisy') { this.hushed = what === 'noisy'; sound.sleep(); if (a && a.playing && !a.settings.open && !a.notes.open) a.settings.show(); }
  },
};
globalThis.onEars = w => ears.hear(w);
