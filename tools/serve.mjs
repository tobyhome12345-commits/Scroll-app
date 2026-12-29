// Little static server for playing in a desktop browser: npm start
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
export function serve(port = 0, dir = 'www') {
  const base = path.join(root, dir);
  return new Promise(ok => {
    const s = http.createServer(async (q, r) => {
      const p = path.normalize(decodeURIComponent(q.url.split('?')[0]));
      const rel = p.startsWith('/tests/') ? path.join(root, p) : path.join(base, p === '/' ? 'index.html' : p);
      if (!rel.startsWith(root)) { r.writeHead(403).end(); return; }
      try { const b = await readFile(rel); r.writeHead(200, { 'content-type': types[path.extname(rel)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(b); } catch { r.writeHead(404).end(); }
    }).listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }));
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(+process.env.PORT || 8080).then(s => console.log('Play at', s.url));
