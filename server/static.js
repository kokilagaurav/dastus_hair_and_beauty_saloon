import { createReadStream, statSync } from 'node:fs';
import { extname, normalize, resolve, sep } from 'node:path';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

export function serveFile(req, res, base, requested) {
  let filePath;
  try {
    const decoded = decodeURIComponent(requested);
    filePath = resolve(base, '.' + normalize('/' + decoded));
  } catch {
    res.writeHead(400);
    return res.end();
  }

  if (filePath !== base && !filePath.startsWith(base + sep)) {
    res.writeHead(403);
    return res.end();
  }
  let stats;
  try {
    stats = statSync(filePath);
  } catch {
    res.writeHead(404);
    return res.end('Not found');
  }
  if (!stats.isFile()) {
    res.writeHead(404);
    return res.end('Not found');
  }
  res.writeHead(200, {
    'Content-Type': mime[extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Content-Length': stats.size,
    'Cache-Control': /\.(jpeg|jpg|png)$/i.test(filePath) ? 'public, max-age=86400' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') return res.end();
  createReadStream(filePath).pipe(res);
}
