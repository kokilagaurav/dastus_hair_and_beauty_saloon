const ownerReviews = [
  { name: 'Virat', service: 'Haircut', rating: 5, text: 'Haircut bahut achha laga! Meri pasand samajhkar baalon ko sahi shape diya. Finishing bhi ekdum saaf aur badhiya thi.', ownerProvided: true },
  { name: 'Gaurav', service: 'Beard styling', rating: 5, text: 'Daadhi ki shape aur trimming bahut achhi hui. Poora look saaf aur fresh lag raha hai. Kaam kaafi dhyaan se kiya.', ownerProvided: true },
  { name: 'Harsh', service: 'Hair spa', rating: 5, text: 'Hair spa ka experience bahut aaramdayak raha. Baal mulayam lage aur poore session mein kaafi sukoon mila.', ownerProvided: true },
  { name: 'Akshay', service: 'Haircut & beard', rating: 5, text: 'Haircut aur daadhi, dono ki finishing pasand aayi. Meri baat dhyaan se suni aur mere hisaab se style kiya. Look bahut achha laga!', ownerProvided: true },
];

export function validReview(value) {
  return value && typeof value.name === 'string' && value.name.trim().length > 0 && value.name.length <= 60 && typeof value.text === 'string' && value.text.trim().length >= 10 && value.text.length <= 600 && typeof value.service === 'string' && value.service.trim().length > 0 && value.service.length <= 80 && Number.isInteger(value.rating) && value.rating >= 1 && value.rating <= 5;
}

export function initReviews() {
  const form = document.querySelector('#review-form');
  const list = document.querySelector('#review-list');
  const status = document.querySelector('#review-status');
  let saved = [];
  const average = document.querySelector('#review-average');
  const averageStars = document.querySelector('#review-average-stars');
  const count = document.querySelector('#review-count');
  const moreButton = document.querySelector('#reviews-more');
  const submitButton = form.querySelector('button[type="submit"]');
  let visibleCount = 4;
  let version = 0;

  function render() {
    list.replaceChildren();
    const allReviews = [...saved, ...ownerReviews];
    allReviews.forEach((review, index) => {
      const card = document.createElement('article');
      card.className = 'review-card';
      card.hidden = index >= visibleCount;
      const eyebrow = document.createElement('span');
      eyebrow.className = 'review-number';
      eyebrow.textContent = `${review.service} / REVIEW`;
      const stars = document.createElement('div');
      stars.className = 'review-stars';
      stars.setAttribute('aria-label', `${review.rating} out of 5 stars`);
      stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      const text = document.createElement('p');
      text.textContent = review.text;
      if (review.ownerProvided) text.lang = 'hi-Latn';
      const name = document.createElement('strong');
      name.textContent = review.name;
      const detail = document.createElement('small');
      detail.textContent = 'Customer review';
      card.append(eyebrow, stars, text, name, detail);
      list.append(card);
    });
    moreButton.hidden = allReviews.length <= visibleCount;
    const rating = allReviews.reduce((total, review) => total + review.rating, 0) / allReviews.length;
    average.textContent = rating.toFixed(1);
    averageStars.textContent = '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
    averageStars.setAttribute('aria-label', `${rating.toFixed(1)} out of 5 stars`);
    count.textContent = `Average from ${allReviews.length} ${allReviews.length === 1 ? 'review' : 'reviews'}`;
  }

  moreButton.addEventListener('click', () => {
    visibleCount += 4;
    render();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const review = { name: values.name.trim(), text: values.text.trim(), service: values.service, rating: Number(values.rating) };
    if (!validReview(review)) { status.textContent = 'Please enter your name, a rating, and at least 10 characters for your review.'; return; }
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(review),
      });
      if (!response.ok) throw new Error(`Review submission failed with status ${response.status}`);
      const result = await response.json();
      if (!Array.isArray(result.reviews) || !result.reviews.every(validReview)) throw new Error('The review response was invalid');
      saved = result.reviews;
      version += 1;
      render();
      form.reset();
      status.textContent = 'Thank you! Your review is now shared with visitors to this site.';
    } catch (error) {
      console.error('Unable to share customer review:', error);
      status.textContent = 'Your review could not be shared right now. Please try again.';
    }
  });
  render();
  const loadVersion = version;
  fetch('/api/reviews')
    .then(response => {
      if (!response.ok) throw new Error(`Review loading failed with status ${response.status}`);
      return response.json();
    })
    .then(result => {
      if (!Array.isArray(result.reviews) || !result.reviews.every(validReview)) throw new Error('The review response was invalid');
      if (result.storageReady === false) {
        submitButton.disabled = true;
        status.textContent = 'Review submissions will open soon.';
      }
      if (version === loadVersion) {
        saved = result.reviews;
        render();
      }
    })
    .catch(error => {
      console.error('Unable to load customer reviews:', error);
      if (version === loadVersion) status.textContent = 'Shared reviews could not be loaded right now. Please try again later.';
    });
}
