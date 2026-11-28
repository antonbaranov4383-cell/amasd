/**
 * Gifty Nifty — HTTP сервер (без зависимостей)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const CONFIG = require('./config');
const { startBot } = require('./bot');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, '..', 'public', filePath);

  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // SPA fallback
        fs.readFile(path.join(__dirname, '..', 'public', 'index.html'), (err2, data2) => {
          if (err2) {
            res.writeHead(500);
            res.end('Error loading page');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(data2);
        });
      } else {
        res.writeHead(500);
        res.end('Server error');
      }
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

async function main() {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║       ✨ GIFTY NIFTY ✨              ║');
  console.log('║   Zero-dependency cosmic portal      ║');
  console.log('╚══════════════════════════════════════╝');
  console.log('');

  server.listen(CONFIG.port, () => {
    console.log(`[Server] Running: http://localhost:${CONFIG.port}`);
  });

  setTimeout(async () => {
    try {
      await startBot();
    } catch (err) {
      console.error('[Bot] Error:', err.message);
    }
  }, 2000);
}

main().catch(err => {
  console.error('Critical error:', err);
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('\n[Server] Stopping...');
  process.exit(0);
});
