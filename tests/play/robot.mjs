// A robot thumb. Sends real touch input through Chromium's input pipeline,
// and knows how to play every kind of encounter (well, badly, or not at all).
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from '../../tools/serve.mjs';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const TYPES = ['hold', 'rewind', 'behind', 'comment', 'compare', 'chase', 'freeze', 'message', 'steer', 'mirror', 'shake', 'gulls'];

// opts go straight to app.play: {act, only}. pier: true = start with the intro.
export async function open({ w = 412, h = 915, dpr = 1, out = 'tests/out', tweaks, css, opts = {}, progress, settings, store, title, pier, seed, record } = {}) {
  settings = Object.assign({ mode: 'easy', ...(process.env.TUNE ? { style: process.env.TUNE } : {}) }, settings); progress = Object.assign({ v: 3, acts: {}, found: {}, endings: {}, best: {}, beaten: {}, learned: {}, runs: 0, scores: {} }, progress);
  const srv = await serve(), browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true, bypassCSP: true });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => { errors.push(e.message); errors.length < 3 && console.log('PAGE ERROR', e.stack); }); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/AudioContext|GPU|WebGL/i.test(m.text())) { errors.push(m.text()); console.log('CONSOLE', m.text()); } });
  await ctx.addInitScript(([p, o, t, s, seed]) => { if (seed !== undefined) { let a = seed * 9301 + 7; Math.random = () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; }; } if (sessionStorage.seeded) return; sessionStorage.seeded = 1; if (s) { for (const k in s) localStorage.setItem(k, s[k]); return; } if (t) localStorage.setItem('dontscroll.tweaks', JSON.stringify(t)); localStorage.setItem('dontscroll.progress', JSON.stringify(p)); localStorage.setItem('dontscroll.settings', JSON.stringify(o)); }, [progress, settings, tweaks, store, seed]);
  // record: keep a copy of everything that reaches the speaker (window.rec, window.bits).
  if (record) await ctx.addInitScript(() => { const was = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) { if (to instanceof AudioDestinationNode && !(to.context instanceof OfflineAudioContext) && !window.rec) { const s = to.context.createMediaStreamDestination(); was.call(this, s); const r = window.rec = new MediaRecorder(s.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 }); window.bits = []; r.ondataavailable = e => bits.push(e.data); r.start(1000); } return was.call(this, to, ...a); }; });
  await page.goto(srv.url); await page.waitForFunction('window.ready === true', null, { timeout: 15000 }); if (css) await page.addStyleTag({ content: css });
  if (!title && !pier) { await page.evaluate(o => { app.title.hide(); if (o.act || o.only) app.play(o); else app.play(); }, opts); if (!opts.act && !opts.only) await page.evaluate(() => app.intro.end1()); await page.waitForFunction('window.game.arrived !== null && !game.ended'); await sleep(700); }
  if (pier) await page.evaluate(() => { app.title.hide(); app.play(); });
  const cdp = await ctx.newCDPSession(page), R = { page, ctx, browser, errors, w, h, cdp, fingers: new Map(), log: [] };
  // On squat screens the game sits in a column. The robot thinks in game pixels; its fingers land on glass.
  const F = R.frame = await page.evaluate(() => { const r = document.querySelector('#app').getBoundingClientRect(), k = r.width / document.querySelector('#app').clientWidth; return { x: r.left, y: r.top, k, w: document.querySelector('#app').clientWidth, h: document.querySelector('#app').clientHeight }; }), at = (p, id) => ({ x: p[0] * F.k + F.x, y: p[1] * F.k + F.y, id });
  w = R.w = F.w; h = R.h = F.h; R.local = p => p && [(p[0] - F.x) / F.k, (p[1] - F.y) / F.k, ...p.slice(2)];
  const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...R.fingers.entries()].map(([id, p]) => at(p, id)) });
  R.down = (x, y, id = 0) => { R.fingers.set(id, [x, y]); return send('touchStart'); };
  R.move = async (x, y, id = 0) => { R.fingers.set(id, [x, y]); send('touchMove').catch(() => {}); };   // fired without waiting, like a real screen
  R.up = (id = 0) => { const p = R.fingers.get(id); R.fingers.delete(id); return cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: R.fingers.size && p ? [at(p, id)] : [] }); };
  R.cancel = () => { R.fingers.clear(); return cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); };
  // from → to in ms, one finger
  R.drag = async (x, y, X, Y, ms = 260, { lift = true, start = true, curve = 1 } = {}) => { if (start) await R.down(x, y); const t0 = performance.now(); let k = 0; while (k < 1) { await sleep(8); k = Math.min(1, (performance.now() - t0) / ms); const e = Math.pow(k, curve); await R.move(x + (X - x) * e, y + (Y - y) * e); } if (lift) await R.up(); };
  R.swipe = (dist = 380, ms = 120, { x = w * 0.55, y = dist > 0 ? h * 0.72 : h * 0.3 } = {}) => R.drag(x, y, x, y - dist, ms);
  R.tap = async (x, y, id = 0) => { await R.down(x, y, id); await sleep(45); await R.up(id); };
  R.until = (fn, arg, timeout = 9000) => page.waitForFunction(fn, arg, { timeout, polling: 30 });
  R.settled = () => R.until(() => game.ended || game.play && game.play.constructor.name === 'Chase' && !game.play.done || game.scroller.mode === 'idle' && !game.haul, null, 15000);
  R.shot = async name => { await page.screenshot({ path: (name.includes('/') ? name : `${out}/${name}`) + '.png' }); };
  R.s = () => page.evaluate(() => {
    const g = game, s = g.stay, f = s.fight, F = g.feed, sc = g.scroller, e = F && F.entries[sc.index], p = g.play; if (g.ended || !e) return { ended: true };
    return { i: sc.index, pos: sc.pos, mode: sc.mode, id: e.id, kind: e.kind, enc: e.enc, type: e.type || e.kind, act: e.act, live: !!e.live, revealed: !!e.revealed, over: !!e.over, state: s.state, y: f ? f.y : 0, x: f ? f.x : 0, dir: f ? f.dir : 0, grip: s.grip, held: !!(f && f.held), axis: s.opts && s.opts.axis, play: p && !p.done ? p.constructor.name : null, haul: !!g.haul, strikes: F.strikes, tip: g.hintS || '', tags: (F.posts[e.id] || {}).tags, got: p && p.got, count: F.count };
  });
  // Picture → glass
  R.glass = (x, y) => page.evaluate(([x, y]) => { const p = game.glassAt(x, y); return [Math.max(4, Math.min(game.W - 4, p[0])), Math.max(4, Math.min(game.H - 4, p[1]))]; }, [x, y]);
  R.box = sel => page.evaluate(sel => { const c = game.cardFor(game.scroller.index).el, e = c.querySelector(sel) || document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); const a = document.querySelector('#app').getBoundingClientRect(), k = a.width / document.querySelector('#app').clientWidth; return b.width ? [(b.left + b.width / 2 - a.left) / k, (b.top + b.height / 2 - a.top) / k, b.width / k, b.height / k] : null; }, sel);
  R.peek = fn => page.evaluate(fn);
  // Press and hold until the ring has closed.
  R.press = async (x, y, ms = 1500) => { await R.down(x, y); const t0 = performance.now(); while (performance.now() - t0 < ms) { await sleep(40); if (await page.evaluate(() => !game.hold || game.hold.done)) break; } await R.up(); await sleep(60); };
  // Hang on through a pull, pushing back like a person would.
  R.fight = async ({ push = true, x = w * 0.55, y = h * 0.5, onTick, max = 60000, lazy = 0 } = {}) => {
    const t0 = performance.now(); let fy = y, fx = x, wig = 30; if (!R.fingers.size) await R.down(fx, fy);
    while (performance.now() - t0 < max) {
      const s = await page.evaluate(() => { const s = game.stay, f = s.fight; return { state: s.state, y: f ? f.y : 0, dir: f ? f.dir : 0, held: !!(f && f.held), grip: s.grip, lids: s.lids || 0, axis: s.opts && s.opts.axis, danger: f ? f.danger || 0 : 0 }; }); if (s.state !== 'panic' && s.state !== 'warn' && s.state !== 'tension') break; if (onTick) await onTick(s);
      if (s.state !== 'panic' || lazy) { await sleep(40); if (lazy && s.state === 'panic') { await R.up(); await sleep(lazy); await R.down(x, y); } continue; }
      const side = s.axis === 'x', lim = side ? w : h, p = side ? fx : fy;
      if (push && s.held && (s.grip > 0.62 || Math.abs(s.y) > 0.07 && (s.dir > 0 ? p > lim * 0.88 : p < lim * 0.14))) { await R.up(); await sleep(80); if (side) { fx = w * (s.dir > 0 ? 0.3 : 0.7); } else fy = h * (s.dir > 0 ? 0.42 : 0.62); await R.down(fx, fy); }
      else if (push && s.held && Math.abs(s.y) > 0.05) { const d = s.dir * Math.min(38, (Math.abs(s.y) - 0.03) * lim * 0.4); if (side) fx += d; else fy += d; if (s.lids > 0.3) wig = -wig; await R.move(fx + (s.lids > 0.25 ? wig : 0), fy); } else if (s.lids > 0.25) { wig = -wig; await R.move(fx + wig, fy); }
      await sleep(28);
    }
    await R.up(); return page.evaluate(() => game.stay.state);
  };
  R.close = async () => { await browser.close(); srv.close(); };
  return R;
}

// ── how to win each one ────────────────────────────────
// ctx: {R, on(stage)}: on('before' | 'during' | 'after') lets a script take pictures.
const alive = R => R.page.evaluate(() => !!(game.play && !game.play.done) && !game.haul && !game.ended);
const E = (R, sel) => R.box(sel);
export const solve = {
  async Tag(R) { const b = await E(R, '.date'); await R.press(b[0], b[1]); },
  async Hold(R, { during } = {}) {
    if (!(await R.page.evaluate(() => ['tension', 'warn', 'panic'].includes(game.stay.state)))) { const p = await R.peek(() => { const s = (game.play.post.spots || [])[0]; return s && game.glassAt(s[0], s[1]); }); if (!p) return; const x = Math.max(6, Math.min(R.w - 6, p[0])); await R.down(x, p[1]); const t0 = performance.now(); while (performance.now() - t0 < 1800 && !(await R.page.evaluate(() => game.stay.state !== 'search'))) await sleep(40); if (await R.page.evaluate(() => game.stay.state === 'search')) { await R.up(); return; } await R.fight({ x, y: p[1], onTick: during }); } else await R.fight({ onTick: during });
  },
  async Rewind(R, { during } = {}) {
    const st = () => R.peek(() => { const p = game.play; return p && p.when !== undefined ? { u: p.u, when: p.when, wide: p.wide, done: p.done } : null; }), tape = await R.peek(async () => (await import('./js/config.js')).cfg.play.tape); let x = R.w * 0.5, y = R.h * 0.42; await R.down(x, y); await sleep(60); const t0 = performance.now(); let sign = 0;
    while (performance.now() - t0 < 14000) { const s = await st(); if (!s || s.done) break; let d = ((s.when - s.u + 1.5) % 1) - 0.5; if (Math.abs(d) < s.wide * 0.55) { if (during) await during(); await sleep(45); continue; } if (!sign) { sign = 1; await R.move(x + Math.sign(d) * 16, y); x += Math.sign(d) * 16; await sleep(20); continue; } const dx = Math.max(-26, Math.min(26, d * R.w * tape)); x += dx; if (x > R.w - 14 || x < 14) { await R.up(); await sleep(40); x = dx > 0 ? R.w * 0.2 : R.w * 0.8; await R.down(x, y); await sleep(20); x += Math.sign(dx) * 16; await R.move(x, y); } else await R.move(x, y); await sleep(26); }
    await R.up();
  },
  async Behind(R, { during } = {}) {
    for (let n = 0; n < 8 && await alive(R); n++) {
      const t = await R.peek(() => { const p = game.play, top = [...p.order].reverse().map(i => p.bits[i]).filter(b => !b.off), h = p.bits.find(b => b.hides); if (h.off) return { ask: p.ask && game.glassAt(...h.at), open: !p.find(h.at[0], h.at[1], 0) }; const b = p.find(h.at[0], h.at[1], 0) || top[0]; return { at: game.glassAt(...b.at) }; });
      if (t.ask) { if (during) await during(); await R.press(...t.ask); await sleep(200); continue; } if (!t.at) { await sleep(250); continue; }
      const [x, y] = t.at; await R.drag(x, y, x + (x > R.w / 2 ? -1 : 1) * 130, y - 40, 260, { lift: false }); if (during) await during(); await R.up(); await sleep(350);
    }
  },
  async Cups(R, { during } = {}) { await R.until(() => !game.play || game.play.mode === 'pick', null, 20000); if (during) await during(); const p = await R.peek(() => { const p = game.play; return game.glassAt(...p.spot(p.bits[p.good].slot)); }); await R.drag(p[0], p[1], p[0] + 20, p[1] - 130, 240); await sleep(1100); },
  async Comment(R, { during } = {}) { await R.until(() => !game.play || game.play.n >= game.play.lines.length, null, 12000); await sleep(400); if (during) await during(); const i = await R.peek(() => game.play.lines.findIndex(l => l.one)), b = await E(R, `[data-c="${i}"]`), out = await R.peek(() => game.play.real && game.play.way); if (out) { await R.drag(b[0], b[1], b[0] + out * R.w * 0.4, b[1] - 10, 300); await sleep(900); return; } await R.press(b[0], b[1]); await sleep(300); },
  async Compare(R, { during } = {}) {
    await sleep(500); await R.drag(R.w * 0.8, R.h * 0.45, R.w * 0.2, R.h * 0.46, 170); await sleep(550); if (during) await during(); const back = await R.peek(() => { const p = game.play.pair; return !p.spotsB && !!game.play.enc.put; }); if (back) { await R.drag(R.w * 0.2, R.h * 0.45, R.w * 0.8, R.h * 0.46, 170); await sleep(550); }
    const p = await R.peek(() => { const q = game.play.pair, s = (game.play.side && q.spotsB || q.spots)[0]; return game.glassAt(s[0], s[1]); }); if (await R.peek(() => game.play.enc.put)) { await R.drag(p[0], p[1], p[0] + 6, p[1] + R.w * 0.32, 300); await sleep(1300); return; } await R.press(p[0], p[1]); await sleep(900);
  },
  async Chase(R, { during } = {}) {
    let y = R.h * 0.7, dn = false; const t0 = performance.now(), up = await R.peek(() => game.play.up); await sleep(1700);
    while (performance.now() - t0 < 45000) {
      const s = await R.peek(() => { const p = game.play; return p && p.s !== undefined && !p.done && game.scroller.mode === 'free' ? { y: p.y, st: p.state, pos: game.scroller.pos, end: p.goal } : null; }); if (!s) break; if (during) await during(s);
      const want = s.st === 'home' ? 0 : Math.max(-0.05, Math.min(0.13, (s.y - 0.48) * 0.35)); if (!dn) { y = up ? R.h * 0.25 : R.h * 0.78; await R.down(R.w * 0.6, y); dn = true; await sleep(12); y += up ? 16 : -16; await R.move(R.w * 0.6, y); }
      if (want > 0.002 || want < -0.01) { y += (up ? 1 : -1) * want * R.h; await R.move(R.w * 0.6, y); } if (up ? y > R.h * 0.86 : y < R.h * 0.16) { await R.up(); dn = false; await sleep(30); } await sleep(30);
    }
    if (dn) await R.up(); await sleep(700);
  },
  async Steer(R) {   // one post at a time: like the right ones, skip the rest
    const s = await R.peek(() => ({ wanted: game.play.wanted, stop: game.play.anti, got: game.play.got, secret: game.entry.kind === 'secret' })); if (s.secret) { await sleep(900); return; } if (s.wanted && !s.got && !s.stop) { const b = await E(R, '.like'); await R.tap(b[0], b[1]); await sleep(500); } if (s.wanted && s.stop) await sleep(1800); await R.swipe(); await R.settled();
  },
  async Freeze(R, { during } = {}) { if (during) { await sleep(2600); await during(); } await R.until(() => !game.play || game.play.done, null, 25000); },
  async Creep(R, { during } = {}) {
    const t0 = performance.now(); while (performance.now() - t0 < 50000) { const s = await R.peek(() => { const p = game.play; return p && p.p !== undefined && !p.done ? { st: p.state, at: game.glassAt(p.enc.pull[0], p.y + 10), got: p.got } : null; }); if (!s || s.got) break; if (s.st !== 'away') { if (R.fingers.size) await R.up(); await sleep(50); continue; } let [x, y] = s.at; await R.down(x, y); for (let i = 0; i < 40; i++) { const st = await R.peek(() => game.play && game.play.state); if (st !== 'away') break; y += 9; await R.move(x, Math.min(R.h - 8, y)); if (i === 8 && during) await during(); await sleep(26); if (y > R.h - 12) break; } await R.up(); await sleep(60); }
    await sleep(700);
  },
  async Message(R, { during } = {}) { const t0 = performance.now(); while (performance.now() - t0 < 60000 && await alive(R)) { if (!(await R.peek(() => game.play && game.play.ready))) { await sleep(80); continue; } if (during) await during(); const b = await E(R, '.opt1[data-k="ask"]'); await sleep(250); if (b) await R.tap(b[0], b[1]); await sleep(250); } },
  async Cans(R, { during } = {}) { const t0 = performance.now(); let k = 0; while (performance.now() - t0 < 60000 && await alive(R)) { if (during && ++k === 6) await during(); if (!(await R.peek(() => game.play && game.play.ready))) { await sleep(80); continue; } await sleep(350); if (during) await during(); const b = await E(R, '.cans [data-w="swap"]'); await sleep(200); if (b) await R.tap(b[0], b[1]); await sleep(250); } },
  async Mirror(R, { during } = {}) {
    const t0 = performance.now(); while (performance.now() - t0 < 60000 && await alive(R)) { const s = await R.peek(() => { const p = game.play; if (p.clear) return { lemon: game.glassAt(200, 380) }; const b = p.bits.filter(b => !b.off && b.born > 0.6 && Math.abs(200 - b.at[0]) < b.size[0] / 2 + 14 && Math.abs(380 - b.at[1]) < b.size[1] / 2 + 14).pop(); return { b: b && game.glassAt(...b.at) }; });
      if (s.lemon) { await R.down(...s.lemon); for (let i = 0; i < 120; i++) { await sleep(50); if (i === 12 && during) await during(); if (await R.peek(() => !game.play || game.play.done || !game.play.pin)) break; } await R.up(); } else if (s.b) { await R.drag(s.b[0], s.b[1], s.b[0] + (Math.random() < 0.5 ? -150 : 150), s.b[1] - 60, 110); await sleep(40); } else await sleep(40); }
  },
  async Shake(R, { during } = {}) {
    const t0 = performance.now(); while (performance.now() - t0 < 80000 && await alive(R)) { const s = await R.peek(() => { const p = game.play; return { p: p.p, step: p.step, at: p.spot && game.glassAt(...p.spot) }; }); if (s.p === 'show' && s.step === 'palm') { await R.down(...s.at); for (let i = 0; i < 90; i++) { await sleep(50); if (i === 20 && during) await during('palm'); if (!(await alive(R))) break; } await R.up(); } else if (s.p === 'show' && (s.step === 'high' || s.step === 'low')) { await sleep(120); await R.tap(...s.at); await sleep(80); if (during) await during(s.step); } else await sleep(30); }
  },
  async Gulls(R, { during } = {}) {
    const t0 = performance.now(); let dn = false; while (performance.now() - t0 < 70000 && await alive(R)) { const s = await R.peek(() => { const p = game.play, i = p.real, x = 72 + (i % 3) * 128, y = 262 + Math.floor(i / 3) * 158; return { p: p.p, s: p.s, at: game.glassAt(x, y + 40), left: p.left, scare: p.scare }; }); if (s.p === 'find') { if (!dn) { await R.down(R.w / 2, R.h * 0.7); dn = true; } await R.move(...s.at); if (during && s.scare > 0.7) await during('scare'); } else if (dn) { await R.up(); dn = false; } if (s.p === 'bye' && s.s > 2.8) { if (during) await during('bye'); const p = await R.glass(s.left ? 115 : 285, 420); await R.press(...p); await sleep(300); } await sleep(50); } if (dn) await R.up();
  },
};

// Have a go, then give the game a moment to notice.
export async function attempt(R, name, o = {}) { try { await solve[name](R, o); } catch (e) { if (!/null|undefined/.test(e.message)) throw e; } for (let i = 0; i < 30; i++) { if (await R.peek(() => !game.play || game.play.done || !(game.play.fin || game.play.wins || game.play.got && !['Hold', 'Behind', 'Steer'].includes(game.play.constructor.name)))) break; await sleep(60); } }

// Play on until something says stop. style: 'good' | 'mixed' (loses some) | 'bad' (walks past everything it can)
// see: {post(s), before(s), during(s), after(s), card(s)} are for taking pictures.
export async function playOn(R, { style = 'good', dwell = 500, see = {}, stop, maxMs = 900000, rand = Math.random, like = 0.2, love = 'none' } = {}) {
  const t0 = performance.now(), trail = []; let last = -1, stuckAt = 0, same = 0;
  while (performance.now() - t0 < maxMs) {
    await R.settled(); let s = await R.s(); if (s.ended) return { why: 'ended', trail }; if (s.haul) { await sleep(120); continue; }
    if (s.i !== last) { trail.push(s); last = s.i; same = 0; if (see.post) await see.post(s); } else if (++same > 40) { return { why: 'stuck', trail, s }; } if (stop && await stop(s, trail)) return { why: 'stop', trail, s };
    if (s.kind === 'finale') { if (see.finale) await see.finale(s); await finale(R, see); return { why: 'finale', trail }; }
    if (s.kind === 'card') { await sleep(dwell + 500); if (see.card) await see.card(s); await R.swipe(); await sleep(60); continue; }
    if (s.play) {
      const must = await R.peek(() => !!(game.feed.enc(game.entry) || {}).must), fail = !must && (style === 'bad' || style === 'mixed' && rand() < 0.35) && s.play !== 'Tag'; if (see.before) await see.before(s);
      if (fail && !['Chase', 'Steer'].includes(s.play)) { trail[trail.length - 1].skipped = true; await sleep(dwell); if (await R.peek(() => game.play && game.play.locked)) { await attempt(R, s.play); } else { await R.swipe(); await R.settled(); } }
      else { const during = see.during && (x => see.during(s, x)); await attempt(R, s.play, { during }); }
      const t1 = performance.now(); while (performance.now() - t1 < 14000) { const n = await R.s(); if (n.ended || !['turn', 'reveal', 'truth'].includes(n.state)) break; if (see.reveal) await see.reveal(n); await sleep(120); } const n = await R.s(); if (n.revealed) { if (see.after) await see.after(n); await sleep(dwell * 0.6); }
      continue;
    }
    if ((love === 'none' ? rand() < like : (s.tags || []).includes(love)) && s.kind === 'normal') { const b = await R.box('.like'); if (b) await R.tap(b[0], b[1]); } await sleep(dwell); await R.swipe(); await sleep(50);
  }
  return { why: 'time', trail };
}
// The end: let go, and keep off for ten seconds.
export async function finale(R, see = {}) { const t0 = performance.now(); let held = false; while (performance.now() - t0 < 60000) { const s = await R.peek(() => ({ ended: game.ended, st: game.stay.state, beg: game.begEl.textContent })); if (s.ended) return true; if (see.beg) await see.beg(s); await sleep(200); } return false; }
