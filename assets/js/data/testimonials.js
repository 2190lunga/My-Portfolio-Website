/**
 * data/testimonials.js
 * ─────────────────────────────────────────────────────────
 * Purpose : Single source of truth for testimonial data.
 *           Adding a new testimonial = one new object here.
 *
 * Author  : Lungani Zungu
 * ─────────────────────────────────────────────────────────
 */

/**
 * @typedef {Object} Testimonial
 * @property {string} initials  - Avatar initials (2 chars)
 * @property {string} quote     - The testimonial text
 * @property {string} role      - Person's job title
 * @property {string} org       - Organisation / department
 */

/** @type {Testimonial[]} */
export const TESTIMONIALS = [];
// Testimonials will be added here when verified references are available.
