import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from '../../tools/serve.mjs';
const s = await serve(); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1860, height: 900 } });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
for (const m of (process.argv[2] || 'plain,truth').split(',')) { await p.goto(`${s.url}/tests/play/gallery.html?mode=${m}&${process.argv[3] || ''}`); await p.waitForFunction('window.ready', null, { timeout: 15000 }).catch(e => console.log(e.message)); await p.screenshot({ path: `tests/out/gallery-${m}.png`, fullPage: true }); }
await b.close(); s.close();
