import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serveReviews } from '../server/reviews.js';

const directory = await mkdtemp(join(tmpdir(), 'dastus-reviews-check-'));
const storageFile = join(directory, 'reviews.json');
const server = createServer((req, res) => { void serveReviews(req, res, storageFile); });

try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const endpoint = `http://127.0.0.1:${server.address().port}/api/reviews`;
  const initial = await fetch(endpoint);
  assert.equal(initial.status, 200);
  assert.deepEqual((await initial.json()).reviews, []);

  const review = { name: 'Asha', service: 'Haircut', rating: 4, text: 'Loved the cut and friendly service.' };
  const submitted = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  assert.equal(submitted.status, 201);
  assert.deepEqual((await submitted.json()).reviews, [review]);

  const invalid = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...review, rating: 8 }),
  });
  assert.equal(invalid.status, 400);
  assert.deepEqual(JSON.parse(await readFile(storageFile, 'utf8')), [review]);
  console.log('Review API checks passed.');
} finally {
  await new Promise(resolve => server.close(resolve));
  await rm(directory, { recursive: true, force: true });
}
