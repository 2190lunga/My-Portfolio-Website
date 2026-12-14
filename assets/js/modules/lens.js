/**
 * modules/lens.js
 * "What would you like to explore?" role lens.
 * Emphasises matching cards, skills and capabilities. Nothing is hidden and nothing is reordered.
 * Items opt in with data-lens-tags="software bi". Sighted users get a short label; screen-reader
 * users get a fuller sentence in a polite live region.
 */

const LABELS = {
  all: 'All',
  software: 'Software Engineering',
  data: 'Data & Analytics',
  bi: 'Business Intelligence',
  cloud: 'Cloud & AWS',
  ds: 'Data Science',
};

const tagsOf = (node) => (node.dataset.lensTags || '').split(/\s+/).filter(Boolean);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export function initLens() {
  const controls = document.querySelector('[data-lens-controls]');
  if (!controls) return;

  const buttons = [...controls.querySelectorAll('[data-lens]')];
  const state = document.getElementById('lens-state');
  const label = document.getElementById('lens-label');
  const live = document.getElementById('lens-status');

  function apply(key, announce = true) {
    const active = key !== 'all';
    const items = [...document.querySelectorAll('[data-lens-tags]')];
    items.forEach((item) => item.classList.toggle('is-highlight', active && tagsOf(item).includes(key)));
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lens === key)));

    if (state) state.hidden = !active;
    if (label) label.textContent = active ? `Highlighting: ${LABELS[key]}` : '';

    if (live && announce) {
      const lit = (selector) => items.filter((n) => n.matches(selector) && n.classList.contains('is-highlight')).length;
      live.textContent = active
        ? `Highlighting ${LABELS[key]}: ${plural(lit('.project'), 'project')} and ${plural(lit('.chip'), 'skill')}. Nothing is hidden.`
        : 'Highlighting cleared. Showing all experience.';
    }
  }

  buttons.forEach((button) => button.addEventListener('click', () => apply(button.dataset.lens)));
  apply('all', false);
}
