// Turns raw pointer events into one clean "leading finger", whatever the
// other fingers (or a palm) are doing.
import { fx, fy } from '../frame.js';
export class Touch {
  constructor(el, handlers) {
    this.fingers = new Map();
    this.lead = null;
    this.h = handlers;
    const opt = { passive: false };
    el.addEventListener('pointerdown', e => this.down(e), opt);
    window.addEventListener('pointermove', e => this.move(e), opt);
    window.addEventListener('pointerup', e => this.up(e, false), opt);
    window.addEventListener('pointercancel', e => this.up(e, true), opt);
    // Stop the webview's own scrolling, zooming and long-press menus.
    el.addEventListener('touchstart', e => { if (e.cancelable && !e.target.closest('.native')) e.preventDefault(); }, opt);
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('.native')) return;
    const f = { id: e.pointerId, x: fx(e.clientX), y: fy(e.clientY), x0: fx(e.clientX), y0: fy(e.clientY), t0: e.timeStamp, target: e.target, samples: [[e.timeStamp, fy(e.clientY)]] };
    this.fingers.set(f.id, f);
    if (!this.lead) { this.lead = f; this.h.down(f); } else if (this.h.extra && this.h.extra(f)) { this.lead = f; this.h.down(f); }
  }
  move(e) {
    const f = this.fingers.get(e.pointerId);
    if (!f) return;
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (all && all.length > 1) for (const c of all) this.sample(f, c.timeStamp, fy(c.clientY));
    else this.sample(f, e.timeStamp, fy(e.clientY));
    f.x = fx(e.clientX); f.y = fy(e.clientY);
    if (f === this.lead) this.h.move(f);
    // The leading finger is only resting and this one is really swiping: swap.
    else if (this.lead && this.h.wants && this.h.wants(f)) { this.lead = f; this.h.take(f); }
  }
  up(e, cancelled) {
    const f = this.fingers.get(e.pointerId);
    if (!f) return;
    if (!cancelled && fy(e.clientY) !== f.y) { this.sample(f, e.timeStamp, fy(e.clientY)); f.x = fx(e.clientX); f.y = fy(e.clientY); if (f === this.lead) this.h.move(f); }
    f.tUp = e.timeStamp;
    this.fingers.delete(f.id);
    if (f !== this.lead) return;
    this.lead = null;
    this.h.up(f, cancelled);
    // Another finger still resting on the glass takes over from here.
    const next = this.fingers.values().next().value;
    if (next && !this.lead) {
      next.x0 = next.x; next.y0 = next.y; next.t0 = e.timeStamp; next.samples = [[e.timeStamp, next.y]]; next.handover = true;
      this.lead = next; this.h.down(next);
    }
  }
  sample(f, t, y) {
    const s = f.samples, last = s[s.length - 1];
    if (last && t <= last[0]) { last[1] = y; return; }
    s.push([t, y]);
    if (s.length > 24) s.shift();
  }
  get touching() { return !!this.lead; }
  clear() { this.fingers.clear(); this.lead = null; }
}

// Finger speed at release in px/s, negative = upward. Uses hardware
// timestamps, so a dropped frame can't turn a flick into a miss.
export function releaseVelocity(f) {
  const s = f.samples, end = s[s.length - 1];
  if (s.length < 2) return 0;
  if (f.tUp !== undefined && f.tUp - end[0] > 70) return 0;      // paused before lifting
  // Least-squares slope over the last ~85 ms.
  let n = 0, st = 0, sy = 0, stt = 0, sty = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    const t = s[i][0] - end[0];
    if (t < -85 && n >= 2) break;
    n++; st += t; sy += s[i][1]; stt += t * t; sty += t * s[i][1];
  }
  const d = n * stt - st * st;
  return d > 1e-6 ? ((n * sty - st * sy) / d) * 1000 : 0;
}
