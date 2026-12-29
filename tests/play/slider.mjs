// The difficulty page at each stop.  node tests/play/slider.mjs w h prefix [cut]
import { open, sleep } from './robot.mjs';
const [, , w = 412, h = 915, pre = 'slider-', cut] = process.argv; const R = await open({ w: +w, h: +h, dpr: 2, level: null, css: cut ? ':root{--top:44px!important;--bottom:26px!important}' : undefined });
await sleep(500); await R.page.click('#title button'); await sleep(700); const b = await (await R.page.$('.modes canvas')).boundingBox(), n = await R.page.evaluate(() => app.mode); console.log('starts on', n);
for (let i = 0; i < 4; i++) { const x = b.x + b.width * (60 + 72.7 * i) / 340; await R.page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.8); await R.page.mouse.down(); await R.page.mouse.move(x + 9, b.y + b.height * 0.8, { steps: 6 }); await R.page.mouse.up(); await sleep(900); await R.shot(pre + i); console.log(i, await R.page.evaluate(() => [app.mode, document.querySelector('.modes h3').textContent, document.querySelector('#panel .sheet0').scrollHeight - document.querySelector('#panel .sheet0').clientHeight])); }
await R.close(); console.log('errors', R.errors.length);
