// 90+ varied swipes. Each one says how far the feed should move; anything else is a miss or a double.
import { open, sleep } from './robot.mjs';
const R = await open(), { w, h } = R; let bad = 0, n = 0; const rnd = (a, b) => a + (b - a) * Math.random();
// Keep the harness on ordinary posts, far from the end of the level.
await R.page.evaluate(() => { const f = game.feed; f.decide = function () { const n = this.count++; const p = this.level.pool; return { id: p[(n * 7) % p.length], kind: 'normal', cost: 0 }; }; f.redecideAfter(0);
  window.frames = []; let l = 0; const t = now => { if (l) frames.push([now - l, game.scroller.moving]); l = now; requestAnimationFrame(t); }; requestAnimationFrame(t); window.maxJump = 0; });
async function check(name, want, act, wait = true) { const a = await R.page.evaluate(() => game.scroller.index); await act(); if (wait) await R.settled(); const b = await R.page.evaluate(() => game.scroller.index); n++; if (b - a !== want) { bad++; console.log(`  MISS ${name}: wanted ${want}, got ${b - a}`); } }
const up = (d, ms, o) => () => R.swipe(d, ms, o), S = [];
for (let i = 0; i < 4; i++) await R.swipe(300, 90).then(R.settled);
for (const ms of [28, 40, 60, 90, 130, 200, 320]) for (const d of [55, 110, 220, 420]) if (d / ms / h * 1000 > 0.6) S.push([`flick up ${d}px/${ms}ms`, 1, up(d, ms)], [`flick down ${d}px/${ms}ms`, -1, up(-d, ms)]);
for (const c of [0.6, 1.6]) S.push([`curved ${c}`, 1, up(200, 120, { curve: c })], [`curved back ${c}`, -1, up(-200, 120, { curve: c })]);
S.push(['slow long drag', 1, up(430, 900)], ['slow long drag back', -1, up(-430, 900)], ['slow short drag stays', 0, up(120, 900)], ['tiny wobble stays', 0, up(5, 80)], ['thumb arc', 1, up(260, 120, { arc: 110 })], ['thumb arc back', -1, up(-260, 120, { arc: -110 })], ['sideways stays', 0, () => R.swipe(12, 120, { arc: 220 })],
  ['flick from the very bottom', 1, up(180, 80, { y: h - 12 })], ['flick on the label', 1, up(180, 80, { x: 90, y: h - 60 })], ['flick starting on like', 1, up(180, 80, { x: w - 45, y: h - 70 })], ['down from the wordmark', -1, up(-240, 90, { y: 30 })], ['down on the menu dots', -1, up(-240, 90, { x: w - 30, y: 30 })],
  ['drag up, change mind, flick down', 0, async () => { await R.down(200, 650); for (let i = 1; i <= 12; i++) { await R.move(200, 650 - i * 20); await sleep(10); } for (let i = 1; i <= 6; i++) { await R.move(200, 410 + i * 26); await sleep(9); } await R.up(); }],
  ['drag, pause, let go early', 0, async () => { await R.down(200, 650); for (let i = 1; i <= 10; i++) { await R.move(200, 650 - i * 18); await sleep(9); } await sleep(260); await R.up(); }],
  ['drag, pause past a third', 1, async () => { await R.down(200, 750); for (let i = 1; i <= 20; i++) { await R.move(200, 750 - i * 18); await sleep(9); } await sleep(260); await R.up(); }],
  ['palm resting, other thumb flicks', 1, async () => { await R.down(390, 860, 3); await sleep(60); await R.down(180, 640, 0); for (let i = 1; i <= 8; i++) { await R.move(180, 640 - i * 30, 0); await sleep(8); } await R.up(0); await sleep(40); await R.up(3); }],
  ['two fingers together', 1, async () => { await R.down(120, 640, 0); await R.down(300, 660, 1); for (let i = 1; i <= 8; i++) { R.fingers.set(0, [120, 640 - i * 30]); await R.move(300, 660 - i * 30, 1); await sleep(8); } await R.up(0); await R.up(1); }],
  ['system steals the touch', 0, async () => { await R.down(200, 700); for (let i = 1; i <= 6; i++) { await R.move(200, 700 - i * 20); await sleep(8); } await R.cancel(); }]);
for (const s of S) await check(...s);
for (let r = 0; r < 4; r++) { const k = 5; await check(`${k} rapid flicks, no waiting`, k, async () => { for (let i = 0; i < k; i++) { await R.swipe(rnd(120, 300), rnd(40, 90)); await sleep([25, 70, 120, 200][r]); } }); n += k - 1; }
await check('rapid up up down up', 2, async () => { for (const d of [220, 220, -220, 220]) { await R.swipe(d, 60); await sleep(60); } }); n += 3;
// 1:1: the post must sit exactly where the finger is (minus the starting slop).
await R.down(200, 700); await R.move(200, 690); await sleep(40); let worst = 0; for (const y of [660, 600, 520, 470, 560]) { await R.move(200, y); await sleep(50); const p = await R.page.evaluate(() => (game.scroller.pos - game.scroller.index) * game.H); worst = Math.max(worst, Math.abs(p - (693 - y))); } await R.move(200, 700); await sleep(200); await R.up(); await R.settled();
const f = await R.page.evaluate(() => { const m = frames.filter(x => x[1]).map(x => x[0]).sort((a, b) => a - b); return { moving: m.length, p50: m[m.length >> 1], p95: m[Math.floor(m.length * .95)], p99: m[Math.floor(m.length * .99)], max: m[m.length - 1], over33: m.filter(x => x > 34).length, scale: game.scale }; });
console.log(`${n} swipes, ${bad} wrong. finger-follow error ${worst.toFixed(1)}px. frames while moving:`, JSON.stringify(f), 'errors', R.errors.length);
await R.close(); process.exit(bad || worst > 1.5 || R.errors.length ? 1 : 0);
