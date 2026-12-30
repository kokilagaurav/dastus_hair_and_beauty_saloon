import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const maxBodySize = 4096;
let pendingWrites = Promise.resolve();

export function validReview(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    && typeof value.name === 'string' && value.name.trim().length > 0 && value.name.length <= 60
    && typeof value.text === 'string' && value.text.trim().length >= 10 && value.text.length <= 600
    && typeof value.service === 'string' && value.service.trim().length > 0 && value.service.length <= 80
    && Number.isInteger(value.rating) && value.rating >= 1 && value.rating <= 5;
}

async function readReviews(storageFile) {
  try {
    const reviews = JSON.parse(await readFile(storageFile, 'utf8'));
    if (!Array.isArray(reviews) || !reviews.every(validReview)) throw new Error('Review store has invalid data');
    return reviews;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function sendJson(res, status, value) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(value));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let tooLarge = false;
    req.setEncoding('utf8');
    req.on('data', chunk => {
      if (body.length + chunk.length > maxBodySize) tooLarge = true;
      else if (!tooLarge) body += chunk;
    });
    req.on('end', () => tooLarge ? reject(Object.assign(new Error('Review is too large'), { status: 413 })) : resolve(body));
    req.on('error', reject);
  });
}

export async function serveReviews(req, res, storageFile) {
  try {
    if (req.method === 'GET') {
      await pendingWrites;
      const reviews = await readReviews(storageFile);
      return sendJson(res, 200, { reviews });
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { Allow: 'GET, POST' });
      return res.end();
    }

    let review;
    try {
      review = JSON.parse(await readBody(req));
    } catch (error) {
      return sendJson(res, error.status || 400, { error: 'Please submit a valid review.' });
    }
    if (!validReview(review)) return sendJson(res, 400, { error: 'Please enter a valid name, service, rating, and review.' });
    review = {
      name: review.name.trim(),
      service: review.service.trim(),
      rating: review.rating,
      text: review.text.trim(),
    };

    const save = pendingWrites.then(async () => {
      const reviews = [review, ...await readReviews(storageFile)];
      await mkdir(dirname(storageFile), { recursive: true });
      const temporaryFile = `${storageFile}.${process.pid}.tmp`;
      await writeFile(temporaryFile, JSON.stringify(reviews), 'utf8');
      await rename(temporaryFile, storageFile);
      return reviews;
    });
    pendingWrites = save.then(() => undefined, () => undefined);
    const reviews = await save;
    return sendJson(res, 201, { reviews });
  } catch (error) {
    console.error('Unable to serve customer reviews:', error);
    return sendJson(res, 500, { error: 'Reviews are temporarily unavailable. Please try again.' });
  }
}
