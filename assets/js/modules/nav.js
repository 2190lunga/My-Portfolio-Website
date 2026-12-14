/**
 * modules/nav.js
 * Navigation concerns only:
 *   - accessible mobile menu
 *   - thin scroll-progress line under the header
 *   - scroll-spy: marks the nav link for the section under the reading line (IntersectionObserver)
 *   - on sub-pages, marks the current page's link
 * Scrolling itself is never intercepted: anchors scroll natively (CSS smooth scrolling + scroll-margin-top).
 * Smooth scrolling and URL updates start only after the page has loaded, so a deep link such as
 * index.html#projects jumps straight to its section instead of animating down the whole page.
 */

const MOBILE_QUERY = '(max-width: 960px)';
let settled = false;

function whenSettled(callback) {
  const run = () => setTimeout(callback, 150);
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}

export function enableSmoothScroll() {
  whenSettled(() => document.documentElement.classList.add('smooth'));
}

export function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('siteNav');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });

  window.matchMedia(MOBILE_QUERY).addEventListener('change', (query) => { if (!query.matches) setOpen(false); });
}

export function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? Math.min(Math.max(window.scrollY / range, 0), 1) : 0;
    bar.style.transform = `scaleX(${progress})`;
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}

export function initScrollSpy() {
  const links = [...document.querySelectorAll('.site-nav__link[data-nav]')];
  const sections = [...document.querySelectorAll('main section[data-nav]')];
  if (!links.length || !sections.length) return;

  const inBand = new Set();
  let currentId = null;

  function activate(section) {
    if (section.id === currentId) return;
    currentId = section.id;

    links.forEach((link) => {
      if (link.dataset.nav === section.dataset.nav) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    // replaceState keeps the address bar shareable without adding a history entry per section.
    if (!settled) return;
    const hash = section.id === 'home' ? '' : `#${section.id}`;
    history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
  }

  // A thin band 35% down the viewport acts as the "reading line".
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? inBand.add(entry.target) : inBand.delete(entry.target)));
    const current = sections.find((section) => inBand.has(section));
    if (current) activate(current);
  }, { rootMargin: '-35% 0px -64% 0px', threshold: 0 });

  sections.forEach((section) => observer.observe(section));
  whenSettled(() => { settled = true; });
}

export function markCurrentPage() {
  const current = document.body.dataset.navCurrent;
  if (!current) return;
  document.querySelector(`.site-nav__link[data-nav="${current}"]`)?.setAttribute('aria-current', 'page');
}
