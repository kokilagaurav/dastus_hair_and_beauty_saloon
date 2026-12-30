import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveHome, serveSearchFiles, siteUrlFromEnv } from './seo.js';
import { serveReviews } from './reviews.js';
import { serveFile } from './static.js';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const publicDir = join(root, 'public');
const photoDir = join(root, 'photos');
const reviewsFile = join(root, 'server', 'data', 'reviews.json');
const siteUrl = siteUrlFromEnv(process.env.SITE_URL);
const port = Number(process.env.PORT || 3000);

createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/api/reviews') return serveReviews(req, res, reviewsFile);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end();
  }
  if (pathname === '/index.html') {
    res.writeHead(308, { Location: '/' });
    return res.end();
  }
  if (pathname === '/robots.txt' || pathname === '/sitemap.xml') return serveSearchFiles(req, res, pathname, siteUrl);
  if (pathname === '/') return serveHome(req, res, publicDir, siteUrl);
  if (pathname.startsWith('/photos/')) return serveFile(req, res, photoDir, pathname.slice('/photos/'.length));
  return serveFile(req, res, publicDir, pathname);
}).listen(port, () => console.log(`Dastus site ready at http://localhost:${port}`));
