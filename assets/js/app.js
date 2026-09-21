/**
 * Application entry point.
 * Optional features are guarded independently so one unavailable service or
 * malformed optional widget never prevents the rest of the portfolio loading.
 */
import {
  setActiveNav,
  initMobileMenu,
  initNavigationEnhancements,
  getCurrentPageName,
} from './modules/nav.js';
import { Analytics } from './modules/analytics.js';
import { initContactForm } from './modules/contact.js';
import { renderProjects } from './modules/projects-renderer.js';
import { initSlideshow } from './modules/slideshow.js';

const CV_PATH = 'assets/files/Lungani_Zungu_CV.pdf';

function runSafely(label, callback) {
  try {
    return callback();
  } catch (error) {
    console.info(`[Portfolio] ${label} unavailable:`, error);
    return undefined;
  }
}

function initCvDownload(analytics) {
  document.querySelectorAll(`a[href="${CV_PATH}"]`).forEach((link) => {
    link.addEventListener('click', () => analytics?.trackAction('cv_download'));
  });
}

function initProjectTracking(analytics) {
  document.querySelectorAll('[data-project]').forEach((card) => {
    card.addEventListener('click', () => {
      analytics?.trackAction('project_click', card.dataset.project);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Navigation is foundational and gets its own guarded initialisation.
  runSafely('navigation', () => {
    setActiveNav();
    initMobileMenu();
    initNavigationEnhancements();
  });

  runSafely('project rendering', renderProjects);
  runSafely('project slideshow', initSlideshow);

  let analytics = null;
  runSafely('analytics', () => {
    analytics = new Analytics();
    analytics.trackPageView(getCurrentPageName());
    analytics.updateDashboard();
    void analytics.loadGlobalStats();
    initCvDownload(analytics);
    initProjectTracking(analytics);
  });

  // Contact remains usable even when localStorage, analytics, or remote stats fail.
  runSafely('contact form', () => initContactForm(analytics));
});
