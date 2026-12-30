import assert from 'node:assert/strict';
import { bookingWhatsAppUrl } from '../public/scripts/whatsapp.js';
import { siteUrlFromEnv, productionSiteUrl, searchMetaTags, renderSearchMetadata } from '../server/seo.js';

const url = new URL(bookingWhatsAppUrl({
  name: 'Asha', phone: '+91 98765 43210', service: 'Hair styling', date: '2027-01-08', note: 'Morning, please',
}));
assert.equal(url.origin, 'https://wa.me');
assert.equal(url.pathname, '/917820902161');
assert.match(url.searchParams.get('text'), /Name: Asha\nPhone: \+91 98765 43210\nService: Hair styling\nPreferred date: 2027-01-08[\s\S]*Notes: Morning, please/);
assert.equal(siteUrlFromEnv('https://example.com/some/path'), 'https://example.com');
assert.equal(siteUrlFromEnv('javascript:alert(1)'), '');
assert.equal(productionSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'dastus.vercel.app' }), 'https://dastus.vercel.app');
assert.equal(productionSiteUrl({ SITE_URL: 'https://dastus.example', VERCEL_PROJECT_PRODUCTION_URL: 'dastus.vercel.app' }), 'https://dastus.example');
assert.match(searchMetaTags('https://dastus.example'), /"alternateName":\["Dastus Saloon","Dastus Beauty Saloon"\]/);
assert.match(renderSearchMetadata('<!-- BUSINESS_META -->', 'https://dastus.example'), /"@type":"BeautySalon","@id":"https:\/\/dastus.example\/#salon","url":"https:\/\/dastus.example\/"/);
const structuredData = [...renderSearchMetadata('<!-- URL_META --><!-- BUSINESS_META -->', 'https://dastus.example').matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map(match => JSON.parse(match[1]));
assert.deepEqual(structuredData.map(item => item['@type']), ['WebSite', 'BeautySalon']);
console.log('WhatsApp message and site URL checks passed.');

const home = new URL(bookingWhatsAppUrl({name:'Guest',phone:'9876543210',service:'Crew cut',date:'2027-01-08',note:'',visitType:'Home service',homeAddress:'Flat 2, Pune',homeMap:'https://maps.google.com/?q=18,73'})).searchParams.get('text');
assert.match(home,/Home address: Flat 2, Pune/);
assert.match(home,/Home map: https:/);
assert.ok(!home.includes('Shop:'));
