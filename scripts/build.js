import { cp, mkdir, readdir, rm, writeFile, readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { productionSiteUrl, renderSearchMetadata } from '../server/seo.js';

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

const siteUrl = productionSiteUrl();
const indexPath = join(output, 'index.html');
const html = await readFile(indexPath, 'utf8');
await writeFile(indexPath, renderSearchMetadata(html, siteUrl));
if (siteUrl) {
  await writeFile(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl}/</loc></url></urlset>`);
}
await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`);

const photoCount = (await readdir(join(output, 'photos'))).length;
console.log(`Built Vercel site in dist/ with ${photoCount} photos.`);
