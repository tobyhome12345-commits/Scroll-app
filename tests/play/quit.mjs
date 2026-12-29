// Mess up on purpose, then walk off halfway through. Every encounter:  node tests/play/quit.mjs <mode> <outdir> <id id id…>
import { open, attempt, sleep } from './robot.mjs'; import { goTo } from './one.mjs'; import fs from 'node:fs';
const [mode, out, ...ids] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const R = await open({ dpr: 1, opts: { act: 1 }, settings: { mode } });
const over = () => R.page.evaluate(() => { const g = window.game, box = e => { const r = e.getBoundingClientRect(); return { x: r.left, r: r.right, y: r.top, b: r.bottom }; }, up = e => e && e.classList.contains('on') && +getComputedStyle(e).opacity > 0.6, L = [['tip', g.tipEl, up(g.tipEl)], ['toast', g.toastEl, up(g.toastEl)], ['pop-up', document.querySelector('#mo'), up(document.querySelector('#mo'))], ['shout', g.begEl, g.shoutT > 0 && g.begEl.textContent]].filter(x => x[2]).map(x => [x[0], box(x[1])]), bad = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i][1], b = L[j][1], d = Math.min(a.b, b.b) - Math.max(a.y, b.y); if (d > 14 && Math.min(a.r, b.r) - Math.max(a.x, b.x) > 14) bad.push(`${L[i][0]} on ${L[j][0]} by ${d | 0}px`); } return bad; });
for (const id of ids) {
  await goTo(R, id); await sleep(900); const was = R.errors.length, laps = new Set(); let shot = 0;
  for (let i = 0; i < 4; i++) { const x = [110, 300, 200, 60][i], y = [420, 520, 300, 600][i]; await R.press(x, y, 800); for (let k = 0; k < 3; k++) { await sleep(130); const o = await over(); o.forEach(w => laps.add(w)); if (o.length && shot++ < 1) await R.shot(`${out}/${id}-${mode}-lap.png`); } }
  const at = (await R.s()).i; for (let k = 0; k < 3; k++) { await R.swipe(); await sleep(420); } const s = await R.s();
  console.log(id.padEnd(10), mode, 'moved on:', s.i > at || s.enc !== id, '| overlaps:', [...laps].join(', ') || 'none', '| new errors:', R.errors.length - was, R.errors.slice(was, was + 1).join('').slice(0, 140));
}
await R.close(); process.exit(0);
