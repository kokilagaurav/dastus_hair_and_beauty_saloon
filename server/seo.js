import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function siteUrlFromEnv(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    return url.origin;
  } catch {
    return '';
  }
}

export function serveHome(req, res, publicDir, siteUrl) {
  let html = readFileSync(join(publicDir, 'index.html'), 'utf8');
  if (siteUrl) {
    const tags = `<link rel="canonical" href="${siteUrl}/" /><meta property="og:url" content="${siteUrl}/" /><meta property="og:image" content="${siteUrl}/photos/WhatsApp%20Image%202026-12-25%20at%201.37.24%20AM%20(1).jpeg" />`;
    html = html.replace('<!-- URL_META -->', tags);
  }
  const body = Buffer.from(html);
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

export function serveSearchFiles(req, res, path, siteUrl) {
  if (path === '/sitemap.xml' && !siteUrl) {
    res.writeHead(404);
    return res.end();
  }
  const body = path === '/robots.txt'
    ? `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`
    : `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl}/</loc></url></urlset>`;
  res.writeHead(200, {
    'Content-Type': path === '/robots.txt' ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8',
    'Cache-Control': 'no-cache',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}
