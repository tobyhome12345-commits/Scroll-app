// Roughly how long Level 1 takes, without a screen: reading speed + fights + reveals.
import { readFileSync } from 'node:fs'; import { Story } from '../../www/js/core/story.js'; import { inherit } from '../../www/js/core/posts.js'; import { cfg } from '../../www/js/config.js';
const J = f => JSON.parse(readFileSync(new URL('../../www/data/' + f, import.meta.url))), posts = inherit(J('posts.json')), L = J('levels/next-week.json'), words = t => (t || '').split(/\s+/).length;
for (const [who, wps, look, fail] of [['fast reader', 4.2, 1.6, 0], ['normal, wins all', 3, 2.5, 0], ['normal, slips a few', 3, 2.5, 0.3], ['slow, slips a lot', 2.2, 3.5, 0.55]]) {
  let t = 0, n = 0, r = 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, f = new Story(L, posts);
  for (let i = 0; ; i++) { f.ensure(i); const e = f.entries[i]; e.glimpsed = true; t += 0.8; if (e.kind === 'card') { t += words(L.acts[e.act].line) / wps + 2; continue; } if (e.kind === 'finale') { t += 3.4 + 20 + 14 + (fail ? 40 : 10) + 30; break; } n++; const p = posts[e.id]; t += look + words(p.caption) / wps + (p.comments || []).reduce((a, c) => a + words(c[1]) / wps + 0.5, 0) * 0.8;
    if (e.live) { const b = L.beats[e.beat], P = b.panics[e.plan].reduce((a, x) => a + x.time, 0); t += cfg.stay.warnTime; if (rnd() < fail) { t += P * 0.5 + 2; f.lose(e, i); } else { t += P * 1.08 + (b.time || cfg.reveal.time) + 2 + words(p.truth.caption) / wps + 2; f.reveal(e, i); } } }
  console.log(who.padEnd(22), (t / 60).toFixed(1), 'min,', n, 'posts, ending', f.ending());
}
