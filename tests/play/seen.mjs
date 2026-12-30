// Can you SEE what you're meant to find? On real phone shapes (camera cut-out and
// all), nothing the player has to press may be sitting under the instructions,
// the logo or the label, and the instructions have to stay up while you look.
//   node tests/play/seen.mjs [w] [h] [top]        (no pictures; about 40 seconds)
import { open, sleep } from './robot.mjs'; import { goTo } from './one.mjs';
const [w = 396, h = 858, top = 37] = process.argv.slice(2).map(Number); let bad = 0;
const jobs = []; for (const m of ['medium', 'hard', 'death']) for (const [id, n] of [['nana', 2], ['photo', 2], ['moons', 2], ['singer', 2], ['kitchens', 2]]) for (let v = 0; v < n; v++) for (const t of [0, 1]) jobs.push([id, m, v, t]);
await Promise.all(['medium', 'hard', 'death'].map(async mode => {
  const R = await open({ w, h, css: `:root{--top:${top}px !important}`, opts: { act: 1 }, settings: { mode } });
  for (const [id, m, v, t] of jobs.filter(j => j[1] === mode)) {
    await goTo(R, id, v, t); await sleep(250); if (id === 'kitchens') await R.page.evaluate(() => { game.play.flicks = 1; }); await sleep(120);
    const r = await R.page.evaluate(() => {
      const p = game.play.pair || game.play.post, st = game.cards.find(c => c.index === game.scroller.index).stage, f = st.f, k = game.W / st.w, flip = st.art.flip, box = s => { const [x, y] = s, W2 = s.length > 3 ? s[2] / 2 : s[2] * 0.6, H2 = s.length > 3 ? s[3] / 2 : s[2] * 0.6; return [flip ? 400 - x - W2 : x - W2, y - H2, W2 * 2, H2 * 2].map((q, i) => (i < 2 ? q * f.k + [f.dx, f.dy][i] : q * f.k) * k); };
      const A = document.querySelector('#app').getBoundingClientRect(), z = A.width / game.W, R = e => { const b = e.getBoundingClientRect(); return [(b.left - A.left) / z, (b.top - A.top) / z, b.width / z, b.height / z]; }, tip = document.querySelector('#tip'), over = [R(tip), ...[...game.cards.find(c => c.index === game.scroller.index).el.querySelectorAll('.label, .tags')].map(R)];
      const share = b => { let n = 0, c = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const x = b[0] + (i + 0.5) / 12 * b[2], y = b[1] + (j + 0.5) / 12 * b[3]; n++; if (x < 0 || y < 0 || x > game.W || y > game.H || over.some(o => x > o[0] && x < o[0] + o[2] && y > o[1] && y < o[1] + o[3])) c++; } return c / n; };
      return { tip: tip.classList.contains('on') ? tip.textContent : '', cover: Math.min(...p.spots.map(s => share(box(s)))) };
    });
    const no = !r.tip || r.cover > 0.34; bad += no; console.log(no ? 'NO ' : 'ok ', id.padEnd(9), m.padEnd(7), v, t ? 'again' : 'first', `${Math.round(r.cover * 100)}% covered`.padEnd(13), '·', r.tip);
  } await R.close();
})); console.log(bad ? `${bad} you can't see properly` : 'you can see every answer'); process.exit(bad ? 1 : 0);
