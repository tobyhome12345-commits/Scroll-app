// Is anything stuck behind the buttons? Every menu, on real phones with their cutouts and gesture bars.
//   node tests/play/fits.mjs [out] [part 0-2: a third of the phones each, so they can run side by side]
import { open, sleep } from './robot.mjs'; import fs from 'node:fs';
const [out = 'tests/out/fits', part = -1] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); let bad = 0, n = 0;
//               name             w    h   top bottom (48 at the bottom: the old three-button bar)
const PHONES = [['galaxy',        384, 832, 34, 16], ['galaxy-3btn', 384, 832, 34, 48], ['galaxy-small', 360, 780, 32, 16], ['galaxy-small-3btn', 360, 780, 32, 48], ['pixel', 412, 892, 48, 24], ['pixel-old', 393, 851, 28, 48], ['big', 412, 915, 52, 24], ['tiny', 360, 640, 24, 48], ['tiniest', 320, 568, 20, 0], ['long', 360, 800, 0, 0], ['zoomed-in', 320, 693, 30, 44], ['tablet', 600, 960, 24, 24]];
// What's cut off: the page has more to it than you can see, words with something drawn over them, or words off the edge.
const look = R => R.page.evaluate(() => {
  const I = [...document.querySelectorAll('#panel .in')].find(e => e.offsetHeight), l = []; if (!I) return ['no menu']; const B = I.getBoundingClientRect(), S = I.parentElement.getBoundingClientRect(), k = B.width / I.offsetWidth, A = document.querySelector('#app').getBoundingClientRect();
  if (I.scrollHeight - I.clientHeight > 1) l.push(`${I.scrollHeight - I.clientHeight}px hidden behind the buttons`); if (S.top < A.top - 1 || S.bottom > A.bottom + 1) l.push('the page is off the screen');
  for (const e of I.querySelectorAll('h2, h3, p, span')) { if (!e.offsetWidth || !e.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); if (b.left < S.left + 4 * k || b.right > S.right - 4 * k) l.push(`"${e.textContent.trim().slice(0, 20)}" is too wide`); if (b.bottom > B.bottom + 3 * k) l.push(`"${e.textContent.trim().slice(0, 20)}" is cut off`); }
  return l; });
const go = async (R, name, menu, fn, shot = true) => { await R.page.evaluate(fn); await sleep(700); n++; const l = await look(R); for (const x of l) { bad++; console.log(name, menu + ':', x); } if (shot || l.length) await R.shot(`${out}/${name}-${menu}`); };
for (const [i, [name, w, h, top, bottom]] of PHONES.entries()) { if (+part >= 0 && i % 3 !== +part) continue;
  for (const tidy of [false, true]) { const R = await open({ w, h, title: true, settings: { mode: 'death', style: 'chip', tidy }, progress: { acts: { 'next-week': 4 }, found: { calls: 1 }, endings: { juno: true }, last: 'juno' } }), t = tidy ? 'tidy-' : ''; await R.cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, bottom } }); await sleep(300);
    const tabs = async (kind) => { if (!tidy) return; for (const [j, tab] of ['Switches', 'Difficulty'].entries()) await go(R, name, t + kind + (j + 1), `[...document.querySelectorAll('.tab0')].find(b => b.textContent === '${tab}').click()`, false); };
    await go(R, name, t + 'settings', () => app.settings.show()); await tabs('settings'); await R.page.evaluate(() => app.settings.close()); await sleep(300);
    await go(R, name, t + 'howhard', () => app.settings.choose('How hard?', () => {})); await R.page.evaluate(() => app.settings.close()); await sleep(300);
    await go(R, name, t + 'chapters', () => app.chapters()); await R.page.evaluate(() => app.settings.close()); await sleep(300);
    await go(R, name, t + 'ending-card', () => app.settings.gallery({ juno: true }, 'juno'), !tidy); await R.page.evaluate(() => app.settings.close()); await sleep(300);
    await go(R, name, t + 'message', () => app.settings.tell('The story’s been rebuilt!', 'It’s got a proper beginning now, and lots of new things to do. So it starts from the first page. Your endings and settings are still here.'), !tidy); await R.page.evaluate(() => app.settings.close()); await sleep(300);
    await R.page.evaluate(() => { app.title.hide(); app.play({ act: 2 }); }); await sleep(1500); await go(R, name, t + 'paused', () => game.hooks.menu()); await tabs('paused'); if (R.errors.length) { bad++; console.log(name, R.errors[0]); } await R.close(); } }
console.log(bad ? `${bad} things cut off` : `nothing cut off on any menu (${n} looked at)`); process.exit(bad ? 1 : 0);
