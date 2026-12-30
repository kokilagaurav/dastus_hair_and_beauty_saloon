import { cp, mkdir, readdir, rm, writeFile, readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteUrlFromEnv } from '../server/seo.js';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const output = resolve(root, 'dist');
if (!output.startsWith(root + sep)) throw new Error('Build output must stay inside the project');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });
await cp(join(root, 'photos'), join(output, 'photos'), {
  recursive: true,
  filter: (source) => !source.endsWith('SOURCES.md'),
});

const siteUrl = siteUrlFromEnv(process.env.SITE_URL);
if (siteUrl) {
  const indexPath = join(output, 'index.html');
  const html = await readFile(indexPath, 'utf8');
  const tags = `<link rel="canonical" href="${siteUrl}/" /><meta property="og:url" content="${siteUrl}/" /><meta property="og:image" content="${siteUrl}/photos/WhatsApp%20Image%202026-12-25%20at%201.37.24%20AM%20(1).jpeg" />`;
  await writeFile(indexPath, html.replace('<!-- URL_META -->', tags));
  await writeFile(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl}/</loc></url></urlset>`);
}
await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`);

const photoCount = (await readdir(join(output, 'photos'))).length;
console.log(`Built Vercel site in dist/ with ${photoCount} photos.`);
