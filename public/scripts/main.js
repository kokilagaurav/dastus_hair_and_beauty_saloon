import { services, photo } from './content.js';
import { initMotion } from './motion.js';
import { initGallery } from './gallery.js';
import { initBooking } from './booking.js';
import { initReviews } from './reviews.js';

const grid = document.querySelector('#services-grid');
grid.innerHTML = services.map((service) => `
  <article class="service-card depth-surface reveal" data-tilt>
    <div class="service-image"><img loading="lazy" src="${photo(service.image)}" alt="${service.alt}" /></div>
    <div class="service-card-body"><span class="service-number">${service.number} / SERVICE</span><h3>${service.title}</h3><p>${service.text}</p><a href="#booking" aria-label="Request ${service.title}">Explore service <span aria-hidden="true">↗</span></a></div>
  </article>`).join('');

document.querySelector('#year').textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-nav');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mobileMenu.hidden = !open;
});
mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mobileMenu.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
}));

initGallery();
initBooking();
initReviews();
initMotion();
