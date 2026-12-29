// Fingers: swipes, snapping, two thumbs at once.
import test from 'node:test'; import assert from 'node:assert/strict';
import { cfg } from '../../www/js/config.js'; import { decide, Scroller } from '../../www/js/core/scroller.js'; import { Touch } from '../../www/js/core/touch.js'; import { Rng } from '../../www/js/core/rng.js'; import { Struggle } from '../../www/js/core/struggle.js';
test('gesture: 4000 random gestures never move more than one post, and flicks land where they point', () => {
  const r = new Rng(3); for (let i = 0; i < 4000; i++) { const t = r.range(-1.2, 1.2), v = r.range(-8, 8), d = decide(t, v); assert.ok([-1, 0, 1].includes(d + 0)); if (Math.abs(v) > cfg.scroll.flickVelocity && Math.sign(v) === Math.sign(t) && Math.abs(t) > cfg.scroll.flickMinTravel) assert.equal(d, Math.sign(v)); }
});
test('snap: never overshoots, at any frame rate and any release speed', () => {
  for (const fps of [24, 60, 90, 120]) for (const v of [0, 1, 4, 12, 40]) for (const from of [-0.95, -0.4, 0.4, 0.95]) { const s = new Scroller({ canGo: () => true, target() {}, land() {}, dragStart() {} }); s.pos = 5 + from; s.index = 4; s.go(5, from < 0 ? v : -v); let n = 0; while (s.mode === 'snap' && n++ < 500) { s.update(1 / fps); assert.ok(from < 0 ? s.pos <= 5.0001 : s.pos >= 4.9999, 'overshoot'); } assert.equal(s.pos, 5); assert.ok(n / fps < 0.75, 'took ' + n / fps); }
});
const mod = { pull: 1, help: 1 };
test('struggle: let go and it leaves in roughly a second or two; hold and it stays', () => {
  for (let k = 1; k < 40; k++) { const a = new Struggle(new Rng(k)); let t = 0; while (!a.update(1 / 60, 0, mod)) t += 1 / 60; assert.ok(t > 0.7 && t < 2, 'gone after ' + t); const b = new Struggle(new Rng(k)); b.grab(0.5); for (let i = 0; i < 60 * 12; i++) assert.ok(!b.update(1 / 60, 0.5, mod), 'slipped at normal pull'); }
});
test('two fingers swiping together count as one swipe, whichever one the phone reports first', () => {
  for (const order of [[1, 2], [2, 1]]) for (const lift of [[1, 2], [2, 1]]) {
    const win = {}, el = {}, had = globalThis.window; globalThis.window = { addEventListener: (t, f) => { win[t] = f; } };
    const sc = new Scroller({ canGo: () => true, target() {}, land() {}, dragStart() {} }); sc.height = 900; sc.jump(5);
    new Touch({ addEventListener: (t, f) => { el[t] = f; } }, { down: f => sc.down(f), move: f => sc.move(f), up: (f, c) => sc.up(f, c), wants: f => sc.wants(f), take: f => sc.take(f) });
    globalThis.window = had; let t = 0; const ev = (id, y) => ({ pointerId: id, clientX: id * 90, clientY: y, timeStamp: t, target: { closest: () => null } });
    el.pointerdown(ev(1, 640)); el.pointerdown(ev(2, 660)); for (let i = 1; i <= 8; i++) { t += 8; for (const id of order) win.pointermove(ev(id, 620 + id * 20 - i * 30)); }
    t += 6; for (const id of lift) { win.pointerup(ev(id, 380 + id * 20)); t += 15; } assert.equal(sc.index, 6, `order ${order}, lift ${lift}`);
  }
});

