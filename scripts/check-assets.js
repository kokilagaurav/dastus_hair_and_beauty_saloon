import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gallery, services } from '../public/scripts/content.js';

const root = resolve(import.meta.dirname, '..');
const html = readFileSync(resolve(root, 'public/index.html'), 'utf8');
const inlinePhotos = [...html.matchAll(/(?:src|href)="(\/photos\/[^\"]+)"/g)].map((match) => decodeURIComponent(match[1].slice('/photos/'.length)));
const photos = [...new Set([...inlinePhotos, ...services.map(({ image }) => image), ...gallery.map(({ image }) => image)])];
const missing = photos.filter((name) => !existsSync(resolve(root, 'photos', name)));
if (missing.length) {
  console.error('Missing photos:', missing);
  process.exitCode = 1;
} else {
  console.log(`All ${photos.length} referenced photos are present.`);
}
