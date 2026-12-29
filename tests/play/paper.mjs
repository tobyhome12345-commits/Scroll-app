// How long is a playthrough, and how often does the same thing come round again?  node tests/play/paper.mjs
import { tell, live, posts } from '../unit/helpers.mjs'; import { Rng } from '../../www/js/core/rng.js';
for (const [who, skill] of [['wins everything', 1], ['loses a third', 0.67], ['loses most', 0.3], ['only ever scrolls', 0]]) {
  let len = 0, same = 0, scene = 0, most = 0, tries = 0, N = 40, worst = {};
  for (let n = 0; n < N; n++) {
    const must = {}, r = new Rng(n * 31 + 7), F = tell({ mode: 'medium', run: n % 3 }), end = live(F, { win: id => r.next() < skill || skill === 1 || F.level.encounters[id].must && (must[id] = (must[id] || 0) + 1) > 2, like: t => t === (n % 2 ? 'shadow' : 'juno') });
    const E = F.entries.slice(0, end); len += end; const words = {}; E.forEach((e, i) => { if (e.kind === 'card') return; const p = F.post(e), c = (e.caption || p.caption); words[c] = (words[c] || 0) + 1; if (e.kind === 'secret') tries++; const s = p.art.scene, b = E.slice(Math.max(0, i - 6), i).some(o => o.kind !== 'card' && o.kind === 'normal' && e.kind === 'normal' && F.post(o).art.scene === s); if (b) scene++; });
    for (const c in words) if (words[c] > 1) { same += words[c] - 1; worst[c] = (worst[c] || 0) + words[c] - 1; most = Math.max(most, words[c]); }
  }
  console.log(who.padEnd(18), 'posts', (len / N).toFixed(1), '| encounters', (tries / N).toFixed(1), '| same words again', (same / N).toFixed(2), '(at most', most + ')', '| same picture within 6', (scene / N).toFixed(2), Object.entries(worst).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x.join(' ×')).join(' / ').slice(0, 150));
}
