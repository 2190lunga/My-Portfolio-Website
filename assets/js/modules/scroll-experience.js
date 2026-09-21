/**
 * Scroll and transition enhancements.
 * Keeps normal browser navigation intact while adding polished motion:
 * - progress indicator while scrolling
 * - reveal-on-scroll for meaningful content blocks
 * - fade transition for internal page changes
 * - safe back-to-top control after the visitor scrolls
 */

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function createScrollProgress() {
  if (document.querySelector('.scroll-progress')) return;
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();
}

function initReveal() {
  const candidates = document.querySelectorAll(
    '.hero, .stats-grid, .section-header, .project-card, .timeline-item, .edu-category, .contact-item, .contact-form, .slideshow-wrapper, footer'
  );
  if (!candidates.length) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    candidates.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  candidates.forEach((element, index) => {
    element.classList.add('scroll-reveal');
    element.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 70}ms`);
  });

  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      instance.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  candidates.forEach((element) => observer.observe(element));
}

function createBackToTop() {
  if (document.querySelector('.back-to-top')) return;
  const button = document.createElement('button');
  button.className = 'back-to-top';
  button.type = 'button';
  button.setAttribute('aria-label', 'Back to top');
  button.innerHTML = '&uarr;';
  document.body.appendChild(button);

  const update = () => button.classList.toggle('is-visible', window.scrollY > 520);
  window.addEventListener('scroll', update, { passive: true });
  button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }));
  update();
}

function initPageTransitions() {
  if (prefersReducedMotion()) return;
  const overlay = document.createElement('div');
  overlay.className = 'page-transition';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);

  window.addEventListener('pageshow', () => {
    requestAnimationFrame(() => overlay.classList.remove('is-active'));
  });

  document.querySelectorAll('a[href]').forEach((link) => {
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    let destination;
    try { destination = new URL(rawHref, window.location.href); } catch { return; }
    if (destination.origin !== window.location.origin) return;
    if (destination.pathname === window.location.pathname && !destination.hash) return;

    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      overlay.classList.add('is-active');
      window.setTimeout(() => { window.location.href = destination.href; }, 220);
    });
  });
}

export function initScrollExperience() {
  createScrollProgress();
  initReveal();
  createBackToTop();
  initPageTransitions();
}
