import { open, sleep } from './robot.mjs';
const R = await open({ dpr: 2 });
for (let i = 0; i < 5; i++) { await R.tap(R.w / 2, 30); await sleep(60); } await sleep(300); await R.shot('p1-debug');
await R.page.evaluate(() => { document.querySelector('#debug .body').scrollTop = 330; }); await sleep(200); await R.shot('p2-debug2');
await R.page.click('#debug .head button:last-child'); await R.tap(R.w - 30, 30); await sleep(300); await R.shot('p3-settings'); await R.page.click('#panel .sheet button');
await R.page.evaluate(() => { game.feed.beats.forEach((b, i) => b.result = i === 2 ? 'missed' : 'revealed'); game.feed.beat = 5; game.feed.gapLeft = 0; game.feed.algo.scores = { shadow: 6, cute: 3, animals: 2 }; game.feed.entries.splice(1, 99, { id: 'next-week', kind: 'ending' }); game.feed.stats.time = 214; game.feed.stats.posts = 15; game.scroller.go(1); });
await sleep(1900); await R.shot('p4-teaser1'); await sleep(4500); await R.shot('p5-teaser2'); await sleep(2600); await R.shot('p6-teaser3'); await R.until(() => game.ended); await sleep(1300); await R.shot('p7-end');
const b = await R.page.$$eval('#end button', b => b.map(x => x.textContent)); await R.page.click('#end button'); await sleep(400); const s = await R.s(); console.log(b, s.ended, s.i, s.beats.map(b => b.result)); await R.close();
