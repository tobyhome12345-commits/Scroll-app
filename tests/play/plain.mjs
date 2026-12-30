// Is there anything in the pictures a phone's graphics chip might skip?
// (One phone didn't draw the shadow in a post where the shadow was the answer.
// It was pasted from another canvas, through a cut-out, with a special blend.)
// Draws every post, every version of every puzzle and every reveal, and
// writes down any brush stroke that isn't plain paint.     node tests/play/plain.mjs
import { open } from './robot.mjs';
const R = await open({ w: 393, h: 852, opts: { act: 1 } });
const res = await R.page.evaluate(async () => {
  const { Stage } = await import('./js/art/stage.js'), { dress } = await import('./js/core/hunt.js'), X = CanvasRenderingContext2D.prototype, odd = {}; let at = '';
  const cut = new WeakMap(), st = g => { let s = cut.get(g); if (!s) cut.set(g, s = [0]); return s; }, save = X.save, restore = X.restore, clip = X.clip;
  X.save = function () { const s = st(this); s.push(s[s.length - 1]); return save.call(this); }; X.restore = function () { const s = st(this); if (s.length > 1) s.pop(); return restore.call(this); }; X.clip = function (...a) { const s = st(this); s[s.length - 1]++; return clip.apply(this, a); };
  const FINE = ['source-over', 'source-atop', 'source-in', 'destination-out'], note = (g, how) => { const op = g.globalCompositeOperation, s = st(g), c = s[s.length - 1]; let w = ''; if (!FINE.includes(op)) w = op + ' ' + how; else if (how === 'picture' && op !== 'source-over') w = op + ' picture'; if (w) { (odd[w + (c ? ' through a cut-out' : '')] ||= new Set()).add(at); } };
  for (const f of ['fill', 'fillRect', 'stroke']) { const was = X[f]; X[f] = function (...a) { note(this, f); return was.apply(this, a); }; } const di = X.drawImage; X.drawImage = function (...a) { note(this, 'picture'); return di.apply(this, a); };
  const s = new Stage(...[0, 1, 2].map(() => document.createElement('canvas'))); s.size(200, 434); let n = 0; const go = (name, art, r) => { at = name; s.set(Object.assign({}, art)); s.finish(); for (const t of [0.4, 2.1, 3.7]) s.paint(t, { wake: 0.4 }); if (r) for (const k of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) s.paint(1, { r: k }); n++; };
  const L = app.level; for (const id in app.posts) if (app.posts[id].art && app.posts[id].art.scene) go(id, app.posts[id].art, 0);
  for (const id in L.encounters) { const E = L.encounters[id], p = app.posts[E.post]; go(id, Object.assign({ style: E.style }, p.art), 1); for (const m in (L.hunts[id] || {})) if (m !== 'all') for (const v of L.hunts[id][m]) go(`${id} ${m}`, dress(p, E.look, L.hunts[id].all, v).art, 1); for (const q of E.sets || []) for (const l of Array.isArray(q) ? [q] : Object.values(q)) for (const x of Array.isArray(l) ? l : []) for (const k of ['a', 'b']) if (x && x[k] && x[k].scene) go(`${id} ${k}`, x[k], 0); }
  return { n, odd: Object.fromEntries(Object.entries(odd).map(([k, v]) => [k, [...v]])) };
});
await R.close(); const k = Object.keys(res.odd); console.log(res.n, 'pictures'); for (const o of k) console.log('NOT PLAIN:', o, '·', res.odd[o].slice(0, 12).join(', ')); console.log(k.length ? 'some phones might not draw these' : 'all plain paint'); process.exit(k.length ? 1 : 0);
