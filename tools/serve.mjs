// serve.mjs [port] : a small static server, no dependencies. Opens the project folder at http://localhost:8123
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), port = +(process.argv[2] || 8123);
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p === '/') { res.writeHead(302, { location: '/site/' }).end(); return; }
  const file = path.join(root, p);
  if (file !== root && !file.startsWith(root + path.sep) || /[\\/]\.(?!\.)/.test(p)) { res.writeHead(403).end(); return; }
  fs.stat(file, (e, st) => {
    if (e) { res.writeHead(404).end('Not found'); return; }
    if (st.isDirectory() && !p.endsWith('/')) { res.writeHead(302, { location: p + '/' }).end(); return; }
    const f = st.isDirectory() ? path.join(file, 'index.html') : file;
    fs.readFile(f, (e2, body) => { if (e2) { res.writeHead(404).end('Not found'); return; }
      res.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body); });
  });
}).listen(port, '127.0.0.1', () => console.log(`Website    http://localhost:${port}/site/\nTemplates  http://localhost:${port}/boards/\nStop with Ctrl+C`));
