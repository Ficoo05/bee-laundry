// Local dev server matching Vercel static + /api/* routes (zero dependencies)
const http = require('http');
const fs = require('fs');
const path = require('path');

// Load .env.local or .env if present
for (const envFile of ['.env.local', '.env']) {
  const full = path.join(__dirname, envFile);
  if (fs.existsSync(full)) {
    fs.readFileSync(full, 'utf8').split(/\r?\n/).forEach((line) => {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    });
  }
}

const apiHandlers = {
  '/api/bootstrap': require('./api/bootstrap'),
  '/api/auth': require('./api/auth'),
  '/api/action': require('./api/action')
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

const PORT = Number(process.env.PORT || 3000);
const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const handler = apiHandlers[urlObj.pathname];
  if (handler) return handler(req, res);

  const rel = urlObj.pathname === '/' ? 'index.html' : urlObj.pathname.replace(/^\/+/, '');
  const filePath = path.resolve(__dirname, rel);
  if (!filePath.startsWith(__dirname) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Bee Laundry running at http://localhost:${PORT}`);
});
