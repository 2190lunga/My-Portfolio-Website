/**
 * Application entry point.
 * Each feature initialises only when its relevant markup exists, so a broken
 * optional section cannot prevent navigation, contact, or project rendering.
 */
import { setActiveNav, initMobileMenu, getCurrentPageName } from './modules/nav.js';
import { Analytics } from './modules/analytics.js';
import { initContactForm } from './modules/contact.js';
import { renderProjects } from './modules/projects-renderer.js';
import { initSlideshow } from './modules/slideshow.js';

function initCvDownload(analytics) {
  const links = document.querySelectorAll('[href="assets/files/Lungani_Zungu_CV.pdf"]');
  links.forEach((link) => {
    link.addEventListener('click', () => analytics.trackAction('cv_download'));
  });
}

function initProjectTracking(analytics) {
  document.querySelectorAll('[data-project]').forEach((card) => {
    card.addEventListener('click', () => analytics.trackAction('project_click', card.dataset.project));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  initMobileMenu();
  renderProjects();
  initSlideshow();

  // Analytics is optional: private-mode/storage restrictions must not break UX.
  let analytics;
  try {
    analytics = new Analytics();
    analytics.trackPageView(getCurrentPageName());
    analytics.updateDashboard();
    analytics.loadGlobalStats();
    initCvDownload(analytics);
    initProjectTracking(analytics);
    initContactForm(analytics);
  } catch (error) {
    console.info('[Portfolio] Optional analytics unavailable:', error);
    initContactForm(null);
  }
});
