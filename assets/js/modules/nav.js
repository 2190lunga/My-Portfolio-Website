/**
 * Navigation module.
 * Progressive enhancement only: every anchor remains a normal browser link if
 * JavaScript or a prefetch request is unavailable.
 */

const PAGE_MAP = {
  '': 'home',
  'index.html': 'home',
  'about.html': 'about',
  'projects.html': 'projects',
  'case-studies.html': 'case-studies',
  'blog.html': 'blog',
  'contact.html': 'contact',
  'analytics.html': 'analytics',
};

const INTERNAL_LINK_SELECTOR = 'a[href]';

function normalisePath(value) {
  try {
    const url = new URL(value, window.location.href);
    if (url.origin !== window.location.origin) return null;
    return url.pathname.replace(/\/+$/, '').split('/').pop() || '';
  } catch {
    return null;
  }
}

export function getCurrentPageName() {
  const file = normalisePath(window.location.href) ?? '';
  return PAGE_MAP[file] ?? file.replace(/\.html$/, '') || 'home';
}

export function setActiveNav() {
  const activeKey = getCurrentPageName();
  document.querySelectorAll('.nav-links a[data-page]').forEach((link) => {
    const active = link.dataset.page === activeKey;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function closeMenu(button, links) {
  links?.classList.remove('active');
  button?.setAttribute('aria-expanded', 'false');
  button?.setAttribute('aria-label', 'Open navigation menu');
}

export function initMobileMenu() {
  const button = document.getElementById('mobileMenuBtn');
  const links = document.getElementById('navLinks');
  if (!button || !links || button.dataset.initialized === 'true') return;

  button.dataset.initialized = 'true';
  button.type = 'button';
  button.setAttribute('aria-controls', 'navLinks');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', 'Open navigation menu');

  button.addEventListener('click', () => {
    const open = links.classList.toggle('active');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  });

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu(button, links));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu(button, links);
      button.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!links.contains(event.target) && !button.contains(event.target)) {
      closeMenu(button, links);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMenu(button, links);
  });
}

function isNavigableInternalLink(link) {
  if (link.target === '_blank' || link.hasAttribute('download')) return false;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
  return normalisePath(href) !== null;
}

/** Prefetch likely next pages without changing normal navigation behaviour. */
export function initNavigationEnhancements() {
  const links = [...document.querySelectorAll(INTERNAL_LINK_SELECTOR)].filter(isNavigableInternalLink);
  if (!links.length) return;

  const prefetched = new Set();
  const prefetch = (link) => {
    const href = link.href;
    if (prefetched.has(href)) return;
    prefetched.add(href);
    const preload = document.createElement('link');
    preload.rel = 'prefetch';
    preload.href = href;
    preload.as = 'document';
    document.head.appendChild(preload);
  };

  links.forEach((link) => {
    link.addEventListener('pointerenter', () => prefetch(link), { once: true });
    link.addEventListener('focus', () => prefetch(link), { once: true });
  });

  // Restore the visitor's scroll position when using browser back/forward.
  window.addEventListener('pageshow', () => {
    const hash = window.location.hash;
    if (hash) document.querySelector(hash)?.scrollIntoView({ block: 'start' });
  });
}
