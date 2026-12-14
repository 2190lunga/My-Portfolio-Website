/**
 * modules/projects-renderer.js
 * Renders PROJECTS into #featured-projects (full cards) and #more-projects (compact cards).
 * #more-projects shows the homepage selection by default; data-scope="all" shows every additional project.
 * Content is built with DOM nodes (see dom.js), never concatenated HTML strings.
 */

import { PROJECTS } from '../data/projects.js';
import { el } from './dom.js';

const tagList = (tags) =>
  el('ul', { class: 'tags', 'aria-label': 'Capabilities' }, tags.map((tag) => el('li', { class: 'tag' }, tag)));

// dt/dd pairs keep each label and value semantically separate (and readable without CSS).
const fact = (label, text, className = '') =>
  text ? el('div', { class: className }, el('dt', {}, label), el('dd', {}, text)) : null;

const baseAttrs = (project, variant) => ({
  id: `project-${project.id}`,
  class: `card project project--${variant}`,
  'data-lens-tags': project.lens.join(' '),
});

function buildFeatured(project) {
  return el('article', baseAttrs(project, 'featured'),
    el('div', { class: 'project__head' },
      el('p', { class: 'project__number', 'aria-hidden': 'true' }, project.number),
      el('p', { class: 'project__domain' }, project.domain),
      el('h3', { class: 'project__title' }, project.title),
      tagList(project.tags),
    ),
    el('div', { class: 'project__body' },
      el('dl', { class: 'project__facts' },
        fact('My role', project.role),
        fact('Business problem', project.problem),
        fact('My contribution', project.contribution),
        fact('Quality findings', project.findings),
        fact('Outcome', project.outcome, 'project__outcome'),
        fact('Limitation', project.limitation),
      ),
      el('p', { class: 'project__link' },
        el('a', { class: 'btn btn--text', href: `case-studies.html#${project.id}`, 'aria-label': `Read the case study: ${project.title}` },
          'Read case study →')),
    ),
  );
}

function buildCompact(project, showTags) {
  return el('article', baseAttrs(project, 'compact'),
    el('p', { class: 'project__domain' }, project.domain),
    el('h3', { class: 'project__title' }, project.title),
    el('p', { class: 'project__summary' }, project.summary),
    project.role && el('dl', { class: 'project__facts' }, fact('My role', project.role)),
    showTags && tagList(project.tags),
  );
}

export function renderProjects() {
  const featured = document.getElementById('featured-projects');
  if (featured) featured.replaceChildren(...PROJECTS.filter((p) => p.featured).map(buildFeatured));

  const more = document.getElementById('more-projects');
  if (more) {
    const showAll = more.dataset.scope === 'all';
    const items = PROJECTS.filter((p) => !p.featured && (showAll || p.home));
    more.replaceChildren(...items.map((p) => buildCompact(p, showAll)));
  }
}
