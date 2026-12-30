import { photo } from './content.js';
import { lookbook } from './lookbook.js';

export function initGallery() {
  const grid = document.querySelector('#gallery-grid');
  const filters = document.querySelector('#gallery-filters');
  const dialog = document.querySelector('#lightbox');
  const search = document.querySelector('#lookbook-search');
  const more = document.querySelector('#lookbook-more');
  const categories = ['All', ...new Set(lookbook.map(item => item.category))];
  let category = 'All';
  let limit = 3;
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  filters.innerHTML = categories.map(item => `<button type="button" class="filter-button" data-category="${escape(item)}">${escape(item)}</button>`).join('');
  function render() {
    filters.querySelectorAll('button').forEach(button => {
      const active = button.dataset.category === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const matches = lookbook.filter(item => (category === 'All' || item.category === category) && item.title.toLowerCase().includes(search.value.trim().toLowerCase()));
    grid.innerHTML = matches.slice(0, limit).map(item => `<button type="button" class="gallery-item depth-surface ${item.category === 'Beauty' ? 'beauty-product' : ''}" data-tilt data-image="${photo(item.image)}" data-title="${escape(item.title)}" data-alt="${escape(item.alt)}" aria-label="View ${escape(item.title)}"><img loading="lazy" src="${photo(item.image)}" alt="${escape(item.alt)}" /><span class="gallery-overlay"><span><small>${escape(item.category)}</small><strong>${escape(item.title)}</strong></span><b aria-hidden="true">↗</b></span></button>`).join('');
    document.querySelector('#lookbook-count').textContent = matches.length ? `Showing ${Math.min(limit, matches.length)} of ${matches.length} services` : 'No services match. Try another search or category.';
    more.hidden = matches.length <= limit;
  }
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    category = button.dataset.category;
    limit = 3;
    render();
  });
  search.addEventListener('input', () => { limit = 3; render(); });
  more.addEventListener('click', () => { limit = Infinity; render(); });
  grid.addEventListener('click', event => {
    const item = event.target.closest('.gallery-item');
    if (!item) return;
    dialog.querySelector('img').src = item.dataset.image;
    dialog.querySelector('img').alt = item.dataset.alt;
    dialog.querySelector('p').textContent = `${item.dataset.title} — service inspiration`;
    dialog.showModal();
  });
  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  render();
}
