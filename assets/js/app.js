/**
 * Application entry point.
 * Core navigation, projects, contact, and analytics are initialised
 * independently so an optional feature cannot blank the portfolio.
 */
import { setActiveNav, initMobileMenu, getCurrentPageName } from './modules/nav.js';
import { Analytics } from './modules/analytics.js';
import { initContactForm } from './modules/contact.js';
import { renderProjects } from './modules/projects-renderer.js';
import { renderTestimonials } from './modules/testimonials-renderer.js';
import { initSlideshow } from './modules/slideshow.js';

const CV_PATH = 'assets/files/Lungani_Zungu_CV.pdf';

function safeRun(label, task) {
  try {
    return task();
  } catch (error) {
    console.error(`[Portfolio] ${label} failed`, error);
    return undefined;
  }
}

function initCvTracking(analytics) {
  if (!analytics) return;
  document.querySelectorAll(`a[href="${CV_PATH}"]`).forEach((link) => {
    link.addEventListener('click', () => analytics.trackAction('cv_download'));
  });
}

function initProjectTracking(analytics) {
  if (!analytics) return;
  document.querySelectorAll('[data-project]').forEach((element) => {
    element.addEventListener('click', () => analytics.trackAction('project_click', element.dataset.project));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Navigation is foundational and must not depend on analytics or rendering.
  safeRun('navigation', () => { setActiveNav(); initMobileMenu(); });

  // Render visible portfolio content before optional remote services.
  safeRun('projects', renderProjects);
  safeRun('testimonials', renderTestimonials);
  safeRun('project snapshots', initSlideshow);

  // Keep visitor inspection/analytics enabled, but isolate storage/network failures.
  let analytics = null;
  safeRun('analytics', () => {
    analytics = new Analytics();
    analytics.trackPageView(getCurrentPageName());
    analytics.updateDashboard();
    void analytics.loadGlobalStats();
    initCvTracking(analytics);
    initProjectTracking(analytics);
  });

  // Contact still initialises when analytics is unavailable.
  safeRun('contact form', () => initContactForm(analytics));
});
