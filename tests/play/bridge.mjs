// Runs the exact files packed in the APK the way the phone does: from
// https://localhost, page security on, offline, with Capacitor's real Android
// bridge script. Only the Java side is faked. node tests/play/bridge.mjs <unzipped apk>/assets/public
import { createRequire } from 'node:module'; import { readFileSync, existsSync } from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'); const dir = process.argv[2], sleep = ms => new Promise(r => setTimeout(r, ms));
const types = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2' };
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }), p = await c.newPage(), bad = [], outside = [];
p.on('pageerror', e => bad.push(e.message)); p.on('console', m => { if (m.type() === 'error') bad.push(m.text()); });
await c.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin !== 'https://localhost') { outside.push(u.href); return r.abort(); } const f = path.join(dir, u.pathname === '/' ? 'index.html' : u.pathname); if (!existsSync(f)) { bad.push('missing ' + u.pathname); return r.fulfill({ status: 404 }); } return r.fulfill({ body: readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' }); });
await c.addInitScript(`window.calls = []; window.androidBridge = { postMessage(m) { const d = JSON.parse(m); calls.push(d); setTimeout(() => window.Capacitor.fromNative({ callbackId: d.callbackId, pluginId: d.pluginId, methodName: d.methodName, success: true, data: {}, save: false }), 1); } };`);
await c.addInitScript('window.Capacitor = { DEBUG: false, isLoggingEnabled: false, Plugins: {} }; window.WEBVIEW_SERVER_URL = "https://localhost";' + readFileSync(new URL('../../node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js', import.meta.url), 'utf8') + ';window.Capacitor.PluginHeaders = [{ name: "Feel", methods: [{ name: "buzz", rtype: "promise" }, { name: "stop", rtype: "promise" }] }];');
await p.goto('https://localhost/'); const until = async f => { for (let i = 0; i < 300; i++) { if (await p.evaluate(f)) return; await sleep(50); } throw new Error('timed out: ' + f); };
await until(() => !!window.game && window.game.arrived !== null);
await p.evaluate(() => { document.documentElement.style.setProperty('--top', '40.0px'); document.documentElement.style.setProperty('--bottom', '24.0px'); });
await p.evaluate(() => { game.feed.entries.splice(1, 99, { id: 'party-wall', kind: 'secret', beat: 0, live: true }); game.scroller.go(1); });
await until(() => game.stay.state === 'panic'); const s = await c.newCDPSession(p); await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 500 }] }); await sleep(2500);
const r = await p.evaluate(() => ({ platform: Capacitor.getPlatform(), feel: calls.filter(c => c.pluginId === 'Feel').length, sample: calls.find(c => c.pluginId === 'Feel'), others: [...new Set(calls.map(c => c.pluginId + '.' + c.methodName))], logoTop: document.querySelector('#hud').offsetTop, back: [window.onAndroidBack(), window.onAndroidBack()], font: document.fonts.check('600 20px Fredoka') }));
console.log(JSON.stringify(r, null, 1), 'errors', bad, 'outside requests', outside); const ok = r.feel > 5 && !bad.length && !outside.length && r.platform === 'android' && r.logoTop === 46; console.log(ok ? 'ok' : 'FAILED'); await b.close(); process.exit(ok ? 0 : 1);
