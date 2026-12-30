export function initMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduced.matches) {
    elements.forEach((element) => element.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px 30px 0px' });
    elements.forEach((element) => observer.observe(element));
  }

  if (!reduced.matches) initTapeScroll();
  if (reduced.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  // Delegation also covers gallery cards created after a filter change.
  document.addEventListener('pointermove', (event) => {
    const element = event.target.closest?.('[data-tilt]');
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    element.style.setProperty('--rotate-x', `${-y * 1.5}deg`);
    element.style.setProperty('--rotate-y', `${x * 1.8}deg`);
    element.style.setProperty('--image-x', `${-x * 3}px`);
    element.style.setProperty('--image-y', `${-y * 3}px`);
    element.style.setProperty('--glint-x', `${(x + 1) * 50}%`);
    element.style.setProperty('--glint-y', `${(y + 1) * 50}%`);
  });
  document.addEventListener('pointerout', (event) => {
    const element = event.target.closest?.('[data-tilt]');
    if (!element || element.contains(event.relatedTarget)) return;
    ['--rotate-x', '--rotate-y', '--image-x', '--image-y', '--glint-x', '--glint-y'].forEach((name) => element.style.removeProperty(name));
  });
}

function initTapeScroll() {
  const scene = document.querySelector('[data-scroll-scene]');
  const stage = scene?.querySelector('.tape-stage');
  if (!scene || !stage) return;
  let scheduled = false;
  const update = () => {
    const rect = scene.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const progress = Math.max(-1, Math.min(1, (window.innerHeight / 2 - (rect.top + rect.height / 2)) / (window.innerHeight / 2 + rect.height / 2)));
      stage.style.setProperty('--tape-y', `${progress * -10}px`);
      stage.style.setProperty('--tape-x', `${progress * 1}deg`);
    }
    scheduled = false;
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();
}
