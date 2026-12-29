// How it looks on phones with a camera cutout and a gesture bar (drawn in red so overlaps are obvious).
// node tests/play/cutout.mjs <w> <h> <topInset> <bottomInset> <name>
import { open, sleep } from './robot.mjs';
const [w, h, top, bottom] = process.argv.slice(2, 6).map(Number), name = process.argv[6];
const R = await open({ w, h, dpr: 2, css: `:root{--top:${top}px !important;--bottom:${bottom}px !important}
html::before{content:"";position:fixed;z-index:9999;left:50%;top:${top / 2 - 12}px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#000;outline:2px solid red;pointer-events:none}
html::after{content:"";position:fixed;z-index:9999;left:50%;bottom:${bottom / 2 - 2}px;width:120px;height:4px;margin-left:-60px;border-radius:4px;background:red;pointer-events:none}` });
await sleep(500); await R.shot(`c-${name}-1first`);
// Anything the player must read or touch has to stay clear of the camera and the bar.
const clear = where => R.page.evaluate(([where, top, bottom]) => {
  const bad = [], H = innerHeight, W = innerWidth, zone = where === 'feed' ? '#hud *, .cap, .like, .why' : '#end h1, #end h2, #end p, #end button, #end span';
  for (const el of document.querySelectorAll(zone)) { const r = el.getBoundingClientRect(); if (!r.width || r.bottom <= 0 || r.top >= H || getComputedStyle(el).opacity === '0') continue; const card = el.closest('.card'); if (card && Math.abs(card.getBoundingClientRect().top) > 4) continue;
    if (r.top < top - 1 && r.left < W / 2 + 16 && r.right > W / 2 - 16 || r.bottom > H - bottom + 1 || r.left < 0 || r.right > W) bad.push((el.className || el.tagName) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); }
  return bad; }, [where, top, bottom]);
console.log(name, 'feed clear of cutout/bar:', JSON.stringify(await clear('feed')));
await R.page.evaluate(() => { const beat = 4; game.feed.entries.splice(1, 99, { id: game.level.beats[beat].forms[0], kind: 'secret', beat, live: true }); game.feed.beat = beat; game.scroller.go(1); });
await R.until(() => game.stay.state === 'panic'); let shot = 0; const seen = {};
await R.fight({ onTick: async s => { if (s.dis && !seen[s.dis]) seen[s.dis] = 1; else if (s.dis && ++seen[s.dis] === 40 && shot < 2) await R.shot(`c-${name}-2panic${++shot}`); } });
await R.until(() => game.stay.word >= 1, null, 8000).catch(() => {}); await sleep(300); await R.shot(`c-${name}-3reveal`);
await R.page.evaluate(() => { game.feed.beats.forEach((b, i) => b.result = i === 2 ? 'missed' : 'revealed'); game.feed.beat = 5; game.feed.gapLeft = 0; game.feed.entries.splice(game.scroller.index + 1, 99, { id: 'next-week', kind: 'ending' }); game.feed.stats.time = 214; game.feed.stats.posts = 15; game.scroller.go(game.scroller.index + 1); });
await R.until(() => game.ended, null, 25000); await sleep(1300); await R.shot(`c-${name}-4end`); console.log(name, 'end clear:', JSON.stringify(await clear('end')), 'errors', R.errors.length); await R.close();
