import { randomUUID } from 'node:crypto';
import { get, list, put } from '@vercel/blob';
import { validReview } from '../server/reviews.js';

const prefix = 'reviews/';
const maxBodySize = 4096;

function storageReady() {
  return Boolean((process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN);
}

function sendJson(status, body) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

async function readReview(request) {
  const raw = await request.text();
  if (raw.length > maxBodySize) throw new Error('Review is too large');
  return JSON.parse(raw);
}

async function loadReviews() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));
  return Promise.all(blobs.map(async ({ pathname }) => {
    const result = await get(pathname, { access: 'private' });
    if (result?.statusCode !== 200 || !result.stream) throw new Error(`Missing review: ${pathname}`);
    const review = await new Response(result.stream).json();
    if (!validReview(review)) throw new Error(`Invalid review: ${pathname}`);
    return review;
  }));
}

export async function GET() {
  if (!storageReady()) {
    return sendJson(200, {
      reviews: [],
      storageReady: false,
      error: 'Review storage has not been connected yet.',
    });
  }
  try {
    return sendJson(200, { reviews: await loadReviews(), storageReady: true });
  } catch (error) {
    console.error('Unable to load customer reviews:', error);
    return sendJson(500, { error: 'Reviews are temporarily unavailable. Please try again.' });
  }
}

export async function POST(request) {
  if (!storageReady()) return sendJson(503, { error: 'Review storage has not been connected yet.' });
  try {
    let review;
    try {
      review = await readReview(request);
    } catch {
      return sendJson(400, { error: 'Please submit a valid review.' });
    }
    if (!validReview(review)) return sendJson(400, { error: 'Please enter a valid name, service, rating, and review.' });
    review = {
      name: review.name.trim(),
      service: review.service.trim(),
      rating: review.rating,
      text: review.text.trim(),
    };
    await put(`${prefix}${new Date().toISOString()}-${randomUUID()}.json`, JSON.stringify(review), {
      access: 'private',
      contentType: 'application/json',
    });
    return sendJson(201, { reviews: await loadReviews(), storageReady: true });
  } catch (error) {
    console.error('Unable to serve customer reviews:', error);
    return sendJson(500, { error: 'Reviews are temporarily unavailable. Please try again.' });
  }
}
