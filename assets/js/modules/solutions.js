/**
 * modules/solutions.js
 * Solution Explorer: a tabbed "What problem are you trying to solve?" control.
 * Renders from data/solutions.js using the WAI-ARIA tabs pattern (arrow keys, Home/End, roving tabindex).
 * Content is built with DOM nodes, never HTML strings.
 */

import { SOLUTIONS } from '../data/solutions.js';
import { el } from './dom.js';

const tabId = (s) => `tab-${s.id}`;
const panelId = (s) => `panel-${s.id}`;

function buildPanel(solution) {
  return el('div', { class: 'explorer__panel', role: 'tabpanel', id: panelId(solution), 'aria-labelledby': tabId(solution), tabindex: '0', hidden: true },
    el('div', {},
      el('h3', { class: 'explorer__question' }, solution.question),
      el('h4', { class: 'explorer__label' }, 'Where I have done this'),
      el('ul', { class: 'list-check' },
        solution.evidence.map((item) => el('li', {}, item.href ? el('a', { href: item.href }, item.text) : item.text))),
      el('h4', { class: 'explorer__label' }, 'Capabilities'),
      el('ul', { class: 'tags', 'aria-label': 'Capabilities' }, solution.capabilities.map((c) => el('li', { class: 'tag' }, c))),
    ),
    el('div', {},
      el('h4', { class: 'explorer__label explorer__label--first' }, 'How I approach it'),
      el('ol', { class: 'explorer__steps' },
        solution.steps.map((step) => el('li', {}, el('h5', {}, step.title), el('p', {}, step.text)))),
    ),
  );
}

export function initSolutionExplorer() {
  const root = document.getElementById('solution-explorer');
  if (!root) return;

  const tabs = SOLUTIONS.map((s) =>
    el('button', { type: 'button', class: 'explorer__tab', role: 'tab', id: tabId(s), 'aria-controls': panelId(s), 'aria-selected': 'false', tabindex: '-1' }, s.title));
  const panels = SOLUTIONS.map(buildPanel);

  root.replaceChildren(
    el('div', { class: 'explorer__tabs', role: 'tablist', 'aria-label': 'Problem type' }, tabs),
    ...panels,
  );

  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));

  root.querySelector('[role="tablist"]').addEventListener('keydown', (event) => {
    const current = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    const moves = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select((moves[event.key] + tabs.length) % tabs.length, true);
  });

  select(0);
}
