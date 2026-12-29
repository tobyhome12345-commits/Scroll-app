// A robot thumb. Sends real touch input through Chromium's input pipeline.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from '../../tools/serve.mjs';
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function open({ w = 412, h = 915, dpr = 1, fresh = true, out = 'tests/out', tweaks, css, level = 'tutorial', opts = {}, progress, settings } = {}) {
  // Straight into level 1? Then somebody has already taught them everything.
  if (level === 'next-week') progress = Object.assign({ tutorial: true, acts: {}, found: {}, endings: {}, best: {}, beaten: {}, learned: Object.fromEntries('scroll fight find strikes decoys loading notice cute hands rewind sleepy hard death'.split(' ').map(k => [k, 1])) }, progress);
  settings = Object.assign({ mode: 'easy' }, settings);   // the old players only know how to stay
  const srv = await serve(), browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true, bypassCSP: true });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.log('PAGE ERROR', e.stack); }); page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); console.log('CONSOLE', m.text()); } });
  if (tweaks) await ctx.addInitScript(t => localStorage.setItem('dontscroll.tweaks', JSON.stringify(t)), tweaks);
  if (progress || settings) await ctx.addInitScript(([p, o]) => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; if (p) localStorage.setItem('dontscroll.progress', JSON.stringify(p)); if (o) localStorage.setItem('dontscroll.settings', JSON.stringify(o)); }, [progress, settings]);
  await page.goto(srv.url); await page.waitForFunction('window.ready === true', null, { timeout: 12000 }); if (level) { await page.evaluate(([l, o]) => { app.title.hide(); app.play(l, o); }, [level, opts]); await page.waitForFunction('window.game.arrived !== null'); } if (css) await page.addStyleTag({ content: css });
  const cdp = await ctx.newCDPSession(page); const R = { speed: 1, page, ctx, browser, errors, w, h, cdp, fingers: new Map(), shots: 0 };
  const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...R.fingers.entries()].map(([id, p]) => ({ x: p[0], y: p[1], id })) });
  R.down = (x, y, id = 0) => { R.fingers.set(id, [x, y]); return send('touchStart'); };
  // Moves are fired without waiting for the page, like a real touchscreen.
  R.move = async (x, y, id = 0) => { R.fingers.set(id, [x, y]); send('touchMove').catch(() => {}); };
  // touchEnd lists the fingers being lifted (empty = all of them).
  R.up = (id = 0) => { const p = R.fingers.get(id); R.fingers.delete(id); return cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: R.fingers.size && p ? [{ x: p[0], y: p[1], id }] : [] }); };
  R.cancel = () => { R.fingers.clear(); return cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); };
  // dist in px (positive = finger goes up), ms = how long the finger is on glass
  R.swipe = async (dist = 380, ms = 120, { x = w / 2, y = dist > 0 ? h * 0.72 : h * 0.3, arc = 0, curve = 1 } = {}) => {
    const t0 = performance.now(); await R.down(x, y); let k = 0;
    while (k < 1) { await sleep(6); k = Math.min(1, (performance.now() - t0) / ms); const e = Math.pow(k, curve); await R.move(x + arc * Math.sin(k * 3), y - dist * e); }
    await R.up();
  };
  R.tap = async (x, y, id = 0) => { await R.down(x, y, id); await sleep(40); await R.up(id); };
  R.s = () => page.evaluate(() => { const g = window.game, s = g.stay, f = s.fight, e = g.entry, F = g.feed; return { i: g.scroller.index, pos: g.scroller.pos, mode: g.scroller.mode, id: e.id, kind: e.kind, live: !!e.live, revealed: !!e.revealed, state: s.state, T: s.tension, y: f ? f.y : 0, dir: f ? f.dir : 1, pull: f && s.gripping ? f.pull : 0, held: f ? f.held : false, dis: s.dis ? s.dis.map(d => d.name).join('+') : null, grip: (s.dis || []).reduce((a, d) => Math.max(a, d.grip || 0), 0), lids: (s.dis || []).reduce((a, d) => Math.max(a, d.lids || 0), 0), done: s.done, phase: s.phase, act: e.act || 0, day: e.day, beg: s.beg || 0, begs: g.begs || 0, loop: e.loop || 0, beat: F.beat, scores: F.algo.scores, ended: g.ended, time: F.stats.time, why: e.why, log: g.log, beats: F.beats, found: F.found }; });
  R.until = (fn, arg, timeout = 9000) => page.waitForFunction(fn, arg, { timeout, polling: 30 });
  R.settled = () => R.until(() => game.scroller.mode === 'idle' || game.ended);
  R.shot = async name => { await page.screenshot({ path: `${out}/${name}.png` }); };
  // Hold like a person: react to the post sliding by dragging it back down.
  // (about one screen a second, whatever the speed of the clock)
  R.fight = async ({ still = false, push = !still, x = w * 0.55, y = h * 0.5, onTick, max = 60000, down = false } = {}) => {
    const t0 = performance.now(); let fy = y, wx = 34; if (!down) await R.down(x, fy);
    while (performance.now() - t0 < max) {
      const s = await R.s(); if (s.state !== 'panic') break; if (onTick) await onTick(s);
      if (push && s.held && (s.grip > 0.62 || (s.y > 0.07 && (s.dir > 0 ? fy > h * 0.88 : fy < h * 0.16)))) { await R.up(); await sleep(90 / R.speed); fy = h * (s.dir > 0 ? 0.42 : 0.62); await R.down(x, fy); }
      else if (push && s.held) { if (s.y > 0.07) fy += s.dir * Math.min(38 * R.speed, (s.y - 0.03) * h * Math.min(0.9, 0.35 * R.speed)); if (s.lids > 0.3) wx = -wx; await R.move(x + (s.lids > 0.25 ? wx : 0), fy); }
      await sleep(28);
    }
    await R.up(); return (await R.s()).state;
  };
  // Where on the glass is the wrong detail (or any other place on the picture)?
  R.where = (n = 0) => page.evaluate(n => { const g = game, c = g.cardFor(g.scroller.index), s = c.stage, k = s.w / g.W, p = g.post(g.entry), S = (p.spots || [])[n]; if (!S) return null; const X = c.art.flip ? 400 - S[0] : S[0]; return [Math.max(4, Math.min(g.W - 4, (X * s.f.k + s.f.dx) / k)), (S[1] * s.f.k + s.f.dy) / k]; }, n);
  R.close = async () => { await browser.close(); srv.close(); };
  return R;
}
