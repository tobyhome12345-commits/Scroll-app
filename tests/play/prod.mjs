// Prod people in the quiet posts: does each one answer, in their own words?
//   node tests/play/prod.mjs [outdir] [part] [of]
import { open, sleep } from './robot.mjs'; import fs from 'node:fs';
const [out = 'tests/out/prod', part = 0, of = 1] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const WHO = [['mo-hi', 'mo'], ['nap', 'soup'], ['burnt', 'pell'], ['chess', 'nana'], ['council', 'pigeon'], ['gerald', 'gerald'], ['j-1', 'juno'], ['j-3', 'juno'], ['j-4', 'juno'], ['line', 'pigeon'], ['q-dez', 'dez'], ['s-loaf', 'shadow'], ['s-nana', 'shadow'], ['toaster', 'dez'], ['nightbus', 'marguerite'], ['q-bread', 'pell'], ['queue', 'pigeon'], ['knot', 'nana'], ['j-2', 'juno'], ['umbrella', 'soup'], ['tug', 'soup']].filter((_, i) => i % of === +part);
const R = await open({ dpr: +process.env.DPR || 1, opts: { act: 1 }, settings: { mode: 'easy' } }); let bad = 0;
for (const [id, who] of WHO) {
  await R.page.evaluate(id => { const F = new game.feed.constructor(app.level, app.posts, null, { mode: app.mode, act: 1, born: Date.now() }); F.at.act = 1; F.at.slot = 0; const step = F.step; let n = 0; F.step = function () { return n++ ? step.call(F) : { kind: 'normal', id, act: 1 }; }; F.entries = []; F.ensure(0); game.start(app.level, F, 0); }, id); await sleep(900);
  // Where are they? Look for them the way a finger would: poke about.
  const found = await R.page.evaluate(async who => { const { Ink } = await import('./js/art/ink.js'); const hits = {}, was = Ink.prototype.prodded; Ink.prototype.prodded = function (w, x, y, r) { const m = this.g.getTransform(); (hits[w] = hits[w] || []).push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); return -1; }; const c = game.cardFor(game.scroller.index); c.stage.paint(c.t, {}); Ink.prototype.prodded = was; const k = c.stage.w / game.W, on = q => q && q[0] > 20 * k && q[0] < c.stage.w - 20 * k && q[1] > 80 * k && q[1] < (game.H - 190) * k; const h = (hits[who] || []).find(on); return { all: Object.keys(hits), at: h && [h[0] / k, h[1] / k], post: c.entry.id }; }, who);
  if (!found.at) { console.log('??', id, 'no', who, 'to prod; there is', found.all.join(' ')); bad++; continue; }
  const [x, y] = found.at; await R.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(50); await R.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(230); const said = await R.page.evaluate(() => { const b = document.querySelector('.boop'); return b && b.textContent; }); await R.page.screenshot({ path: `${out}/${id}-${who}.png` }); if (!said) bad++; console.log(said ? 'ok' : 'XX', id, who, JSON.stringify(said), found.all.join(' ')); await sleep(700);
}
console.log(bad ? bad + ' BAD' : 'everybody answered', 'errors', R.errors ? R.errors.length : '?'); await R.close();
