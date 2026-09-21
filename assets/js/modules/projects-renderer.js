/**
 * Data-driven project card renderer.
 * A malformed optional project is skipped rather than preventing every other
 * project from appearing. The page receives a useful fallback if all data is
 * unavailable, instead of showing an empty section.
 */
import { PROJECTS } from '../data/projects.js';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[char]));

const buildBars = (heights = []) => `
  <div class="pv-bars" aria-hidden="true">
    ${heights.slice(0, 12).map((height) => `<span style="height:${Math.max(4, Math.min(100, Number(height) || 4))}%"></span>`).join('')}
  </div>`;

const buildTechTags = (items = []) => items.map((item) => `<span class="tech-tag">${escapeHtml(item)}</span>`).join('');

const buildLinks = (links = []) => links.map(({ label, href, external }) => {
  const safeLabel = escapeHtml(label);
  if (!href) return `<span class="project-link-btn" aria-label="Internal system — not publicly accessible">${safeLabel}</span>`;
  const safeHref = escapeHtml(href);
  const target = external ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a href="${safeHref}"${target} class="project-link-btn">${safeLabel}</a>`;
}).join('');

function isProject(value) {
  return value && typeof value === 'object' && value.id && value.title && value.problem && value.solution;
}

function buildProjectCard(project) {
  const resultExtra = String(project.resultExtra ?? '').replace(/^\s*·\s*/, '');
  return `
    <article class="project-card" data-project="${escapeHtml(project.id)}" aria-label="${escapeHtml(project.title)}">
      <div class="project-visual ${escapeHtml(project.visualClass)}">
        ${buildBars(project.bars)}
        <span class="pv-icon" aria-hidden="true">${escapeHtml(project.icon)}</span>
      </div>
      <h3 class="project-title">${escapeHtml(project.title)}${project.badge ? ` <span class="project-badge">${escapeHtml(project.badge)}</span>` : ''}</h3>
      <p class="project-label">The ${project.status === 'in-development' ? 'Challenge' : 'Problem'}</p>
      <p class="project-description">${escapeHtml(project.problem)}</p>
      <p class="project-label">The Solution</p>
      <p class="project-description" style="margin-bottom:0;">${escapeHtml(project.solution)}</p>
      <p class="project-result">${escapeHtml(project.result)}${resultExtra ? ` <span>· ${escapeHtml(resultExtra)}</span>` : ''}</p>
      <div class="project-tech">${buildTechTags(project.tech)}</div>
      <div class="project-links">${buildLinks(project.links)}</div>
    </article>`;
}

export function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  try {
    const validProjects = Array.isArray(PROJECTS) ? PROJECTS.filter(isProject) : [];
    grid.innerHTML = validProjects.length
      ? validProjects.map(buildProjectCard).join('')
      : '<p class="project-render-error" role="status">Projects are temporarily unavailable. Please check back shortly.</p>';
  } catch (error) {
    console.error('[Projects] Could not render project cards:', error);
    grid.innerHTML = '<p class="project-render-error" role="status">Projects are temporarily unavailable. Please check back shortly.</p>';
  }
}
