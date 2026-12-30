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

export function productionSiteUrl(env = process.env) {
  return siteUrlFromEnv(env.SITE_URL)
    || siteUrlFromEnv(env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`);
}

export function searchMetaTags(siteUrl) {
  if (!siteUrl) return '';
  const website = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Dastus Hair and Beauty Saloon',
    alternateName: ['Dastus Saloon', 'Dastus Beauty Saloon'],
    url: `${siteUrl}/`,
  });
  return `<link rel="canonical" href="${siteUrl}/" /><meta property="og:url" content="${siteUrl}/" /><meta property="og:image" content="${siteUrl}/photos/WhatsApp%20Image%202026-12-25%20at%201.37.24%20AM%20(1).jpeg" /><script type="application/ld+json">${website}</script>`;
}

export function renderSearchMetadata(html, siteUrl) {
  const business = {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    ...(siteUrl && { '@id': `${siteUrl}/#salon`, url: `${siteUrl}/` }),
    name: 'Dastus Hair and Beauty Saloon',
    alternateName: ['Dastus Saloon', 'Dastus Beauty Saloon'],
    description: "Hair styling, hair care, beauty services and men's grooming in Vadgaon Budruk, Pune.",
    telephone: '+917820902161',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jadhav Nagar, Vadgaon Budruk',
      addressLocality: 'Pune',
      addressRegion: 'Maharashtra',
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 18.4668447, longitude: 73.8277481 },
    hasMap: 'https://www.google.com/maps/search/?api=1&query=18.4668447,73.8277481',
  };
  return html
    .replace('<!-- URL_META -->', searchMetaTags(siteUrl))
    .replace('<!-- BUSINESS_META -->', `<script type="application/ld+json">${JSON.stringify(business)}</script>`);
}

export function serveHome(req, res, publicDir, siteUrl) {
  const html = renderSearchMetadata(readFileSync(join(publicDir, 'index.html'), 'utf8'), siteUrl);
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
