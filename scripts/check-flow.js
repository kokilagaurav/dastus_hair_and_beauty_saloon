import assert from 'node:assert/strict';
import { bookingWhatsAppUrl } from '../public/scripts/whatsapp.js';
import { siteUrlFromEnv } from '../server/seo.js';

const url = new URL(bookingWhatsAppUrl({
  name: 'Asha', phone: '+91 98765 43210', service: 'Hair styling', date: '2027-01-08', note: 'Morning, please',
}));
assert.equal(url.origin, 'https://wa.me');
assert.equal(url.pathname, '/917820902161');
assert.match(url.searchParams.get('text'), /Name: Asha\nPhone: \+91 98765 43210\nService: Hair styling\nPreferred date: 2027-01-08[\s\S]*Notes: Morning, please/);
assert.equal(siteUrlFromEnv('https://example.com/some/path'), 'https://example.com');
assert.equal(siteUrlFromEnv('javascript:alert(1)'), '');
console.log('WhatsApp message and site URL checks passed.');

const home = new URL(bookingWhatsAppUrl({name:'Guest',phone:'9876543210',service:'Crew cut',date:'2027-01-08',note:'',visitType:'Home service',homeAddress:'Flat 2, Pune',homeMap:'https://maps.google.com/?q=18,73'})).searchParams.get('text');
assert.match(home,/Home address: Flat 2, Pune/);
assert.match(home,/Home map: https:/);
assert.ok(!home.includes('Shop:'));
