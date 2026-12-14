/**
 * app.js  -  Application entry point
 * Boots feature modules. The site runs without behavioural tracking.
 *
 *   nav.js                -> mobile menu, scroll progress, scroll-spy, current-page marker
 *   lens.js               -> "What would you like to explore?" emphasis control
 *   projects-renderer.js  -> data-driven project cards (data/projects.js)
 *   solutions.js          -> Solution Explorer tabs (data/solutions.js)
 *   contact.js            -> contact form (Google Apps Script backend)
 *   site-config.js        -> CV switch
 */

import { SITE } from './site-config.js';
import { initMobileMenu, initScrollProgress, initScrollSpy, markCurrentPage, enableSmoothScroll } from './modules/nav.js';
import { initLens } from './modules/lens.js';
import { renderProjects } from './modules/projects-renderer.js';
import { initSolutionExplorer } from './modules/solutions.js';
import { initContactForm } from './modules/contact.js';

// One-time cleanup of keys written by the retired analytics module; remove in a later release.
function clearLegacyTrackingData() {
  try {
    localStorage.removeItem('portfolio_analytics');
    sessionStorage.removeItem('portfolio_session');
  } catch {
    // Storage can be unavailable (private mode, blocked); nothing to clean in that case.
  }
}

// The markup downloads the PDF; if the CV is switched off, the same buttons become an email request.
function initCvLinks() {
  if (SITE.cvPublished) return;
  document.querySelectorAll('[data-cv-link]').forEach((link) => {
    link.href = 'mailto:lunganizungu2018@gmail.com?subject=CV%20request';
    link.textContent = 'Request my CV';
    link.removeAttribute('download');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  clearLegacyTrackingData();
  initMobileMenu();
  initScrollProgress();
  markCurrentPage();
  renderProjects();
  initSolutionExplorer();
  initLens();
  initScrollSpy();
  enableSmoothScroll();
  initContactForm();
  initCvLinks();
});
