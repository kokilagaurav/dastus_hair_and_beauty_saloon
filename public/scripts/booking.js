import { serviceMenu } from './service-menu.js';
import { bookingWhatsAppUrl } from './whatsapp.js';

export function initBooking() {
  const form = document.querySelector('#booking-form');
  const status = document.querySelector('#form-status');
  const date = form.querySelector('[name="date"]');
  date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  form.querySelector('[name="service"]').insertAdjacentHTML('beforeend', Object.entries(serviceMenu).map(([group, items]) => `<optgroup label="${group}">${items.map(item => `<option>${item}</option>`).join('')}</optgroup>`).join(''));

  const home = document.querySelector('#home-location');
  const shop = document.querySelector('#shop-location');
  const address = form.elements.homeAddress;
  const map = form.elements.homeMap;
  const syncVisit = () => {
    const atHome = form.elements.visitType.value === 'Home service';
    home.hidden = !atHome;
    shop.hidden = atHome;
    address.required = map.required = atHome;
    address.disabled = map.disabled = !atHome;
  };
  form.querySelectorAll('[name="visitType"]').forEach(input => input.addEventListener('change', syncVisit));
  syncVisit();
  document.querySelector('#use-location').addEventListener('click', () => {
    const feedback = document.querySelector('#location-status');
    if (!navigator.geolocation) { feedback.textContent = 'Please paste a shared map link instead.'; return; }
    feedback.textContent = 'Finding your location?';
    navigator.geolocation.getCurrentPosition(position => {
      map.value = 'https://www.google.com/maps/search/?api=1&query=' + position.coords.latitude + ',' + position.coords.longitude;
      feedback.textContent = 'Location added. Check that this is your home and enter your full address.';
    }, () => { feedback.textContent = 'Location unavailable. Choose your home in Maps and paste its share link.'; }, { enableHighAccuracy: true, timeout: 15000 });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const details = Object.fromEntries(new FormData(form));
    status.textContent = 'Opening WhatsApp with your message. Please tap Send there to finish your request.';
    status.dataset.state = 'success';
    window.location.assign(bookingWhatsAppUrl(details));
  });
}
