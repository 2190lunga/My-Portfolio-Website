/**
 * tests/site.test.mjs
 * Development validation for the portfolio. Run with:  npm test
 *
 * - Serves the repository root on a random local port (no separate server needed).
 * - Drives Edge/Chrome through puppeteer-core. Set BROWSER_PATH if the browser is not found automatically.
 * - The contact backend is stubbed: nothing is ever sent to the real Google Apps Script endpoint.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain' };

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail: ok ? '' : String(detail) });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* static server */
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${server.address().port}`;

/* raw source checks (no browser) */
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  if (['node_modules', '.git', 'tests'].includes(entry.name)) return [];
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : [full];
});
const sourceFiles = walk(ROOT).filter((f) => /\.(html|css|js|xml|txt|md|json|svg)$/.test(f) && !f.endsWith('package-lock.json'));
const htmlFiles = sourceFiles.filter((f) => f.endsWith('.html'));
const read = (f) => fs.readFileSync(f, 'utf8');

check('raw source: no m365copilotapp.svc.cloud.microsoft URL in any source file', sourceFiles.every((f) => !/m365copilotapp\.svc\.cloud\.microsoft/.test(read(f))), sourceFiles.filter((f) => /m365copilotapp/.test(read(f))).join(', '));
check('raw source: no placeholder analytics ID, tracking tag or inline error handlers', htmlFiles.every((f) => !/G-XXXXXXXXXX|googletagmanager|onerror=|onclick=/.test(read(f))));

const idsIn = (file) => new Set([...read(file).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const brokenLocal = [];
for (const file of htmlFiles) {
  for (const [, attr, value] of read(file).matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(value)) continue;
    const [target, hash] = value.split('#');
    const targetFile = target ? path.join(ROOT, target) : file;
    if (!fs.existsSync(targetFile)) { brokenLocal.push(`${path.basename(file)} -> ${value}`); continue; }
    // Anchors on index.html are resolved against the real DOM later (project cards are rendered by JS).
    if (hash && targetFile.endsWith('.html') && !idsIn(targetFile).has(hash) && !/^project-/.test(hash)) brokenLocal.push(`${path.basename(file)} -> ${value}`);
  }
}
check('raw source: every local href/src resolves to a file (and a static anchor)', brokenLocal.length === 0, brokenLocal.join(' | '));

const indexHtml = read(path.join(ROOT, 'index.html'));
const navHrefs = [...indexHtml.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
check('raw source: primary navigation is exactly #home #about #experience #projects #skills #education #contact', navHrefs.join() === '#home,#about,#experience,#projects,#skills,#education,#contact', navHrefs.join());
check('raw source: LinkedIn and GitHub links are exact and use rel="noopener noreferrer"',
  indexHtml.includes('href="https://www.linkedin.com/in/lungani-zungu/" target="_blank" rel="noopener noreferrer"') &&
  indexHtml.includes('href="https://github.com/2190lunga" target="_blank" rel="noopener noreferrer"'));
check('raw source: every target="_blank" link carries rel="noopener noreferrer"', htmlFiles.every((f) => [...read(f).matchAll(/<a [^>]*target="_blank"[^>]*>/g)].every((m) => /rel="noopener noreferrer"/.test(m[0]))));

// Sanitisation and accuracy guards for everything the site ships (HTML, CSS, JS, data)
const shipped = sourceFiles.filter((f) => /\.(html|js|css)$/.test(f) && !f.endsWith('.test.mjs'));
const internalTerms = /\b(IPS-?Q|BVIS|BTRV|WIZ|SGM|TVG|LCI|NMT)\b|Track and Trace/;
check('raw source: no internal BMW system names or jargon (IPS-Q, BVIS, BTRV, WIZ, SGM, TVG, LCI, NMT, Track and Trace)', shipped.every((f) => !internalTerms.test(read(f))), shipped.filter((f) => internalTerms.test(read(f))).map((f) => path.basename(f)).join(', '));
const unsupported = /independently (built|delivered|designed)|\b9 (live|independently|production|systems)|\b(95|100|20|50|25)%|hundreds of|two-week|call.centre/i;
const claimSources = shipped.filter((f) => !f.endsWith('.css')).map((f) => ({ f, text: read(f).replace(/style="[^"]*"/g, '') }));
check('raw source: no unsupported historical claims (9 systems, 95%, 100%, 20%, 50%, 25%, hundreds, call-centre)', claimSources.every(({ text }) => !unsupported.test(text)), claimSources.filter(({ text }) => unsupported.test(text)).map(({ f }) => path.basename(f)).join(', '));

/* browser */
const candidates = [process.env.BROWSER_PATH, 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
const executablePath = candidates.find((p) => fs.existsSync(p));
if (!executablePath) { console.error('No Edge/Chrome found. Set BROWSER_PATH.'); process.exit(2); }
const browser = await puppeteer.launch({ executablePath, headless: 'new' });

async function open(width, height = 900, url = '/index.html', configure) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) page.errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => page.errors.push(`pageerror: ${e.message}`));
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  if (configure) await configure(page);
  await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.documentElement.classList.contains('smooth'), { timeout: 3000 }).catch(() => {});
  return page;
}
const noSmooth = (page) => page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

/* Desktop home page */
{
  const page = await open(1366);
  await noSmooth(page);
  check('console: no errors or warnings on index.html', page.errors.length === 0, page.errors.join(' | '));

  const text = await page.evaluate(() => document.body.innerText);
  check('renderer: body text contains no "[object HTML"', !text.includes('[object HTML'));
  check('renderer: body text contains no undefined / null / NaN', !/\b(undefined|null|NaN)\b/.test(text), (text.match(/.{20}\b(undefined|null|NaN)\b.{20}/) || [''])[0]);

  const sections = await page.$$eval('main > section', (list) => list.map((s) => s.id));
  check('structure: section order matches the homepage hierarchy', sections.join() === 'home,explore,about,experience,projects,solutions,capabilities,skills,education,how-i-work,contact', sections.join());

  const featured = await page.$$eval('#featured-projects .project', (cards) => cards.map((c) => ({
    id: c.id,
    title: c.querySelector('.project__title')?.textContent,
    domain: c.querySelector('.project__domain')?.textContent,
    labels: [...c.querySelectorAll('dt')].map((d) => d.textContent),
    values: [...c.querySelectorAll('dd')].map((d) => d.textContent.trim()),
    tags: c.querySelectorAll('.tags .tag').length,
    link: c.querySelector('a')?.getAttribute('href'),
  })));
  check('featured: exactly three, in the required order', featured.map((f) => f.title).join('|') === 'Work Organisation Toolset|Betting Analytics & BI Case Study|DS&R Scrap Analytics', featured.map((f) => f.title).join('|'));
  check('featured: each card shows role, problem, contribution and outcome with text', featured.every((f) => ['My role', 'Business problem', 'My contribution', 'Outcome'].every((l) => f.labels.includes(l)) && f.values.every((v) => v.length > 8)));
  check('featured: each card shows domain and 4-6 capabilities', featured.every((f) => f.domain.length > 5 && f.tags >= 4 && f.tags <= 6), JSON.stringify(featured.map((f) => f.tags)));
  check('featured: WOT outcome states the verified 2-3 hours to about 30 minutes', featured[0].values.some((v) => /2\u20133 hours to around 30 minutes/.test(v)));
  check('featured: Betting card shows quality findings; DS&R card shows its limitation', featured[1].labels.includes('Quality findings') && featured[2].labels.includes('Limitation'));
  check('featured: case-study URLs are case-studies.html#<id>', featured.every((f) => f.link === `case-studies.html#${f.id.replace('project-', '')}`), featured.map((f) => f.link).join(', '));

  const more = await page.$$eval('#more-projects .project', (cards) => cards.map((c) => c.querySelector('.project__title').textContent));
  check('additional work: exactly the six requested projects, in order', more.join('|') === 'Incident Management Tool|Workshop Job Card Digitalisation|Time Study Applications|Qlik Sense \u2192 Amazon QuickSight Migration|AWS Analytics Solutions|Loan Eligibility Classification', more.join('|'));
  check('additional work: "View all projects" opens projects.html', await page.$eval('.section-cta a', (a) => a.textContent.trim() === 'View all projects' && a.getAttribute('href') === 'projects.html'));
  check('hero: no unsupported scale claims', !/9 (live|systems)|hundreds|95%|\b100%\b/.test(text));
  check('skills: no percentage proficiency scores', await page.$$eval('#skills .chip', (c) => c.every((x) => !/%/.test(x.textContent))));

  // label/value separation (dl/dt/dd) rather than adjacent inline strings
  const glued = await page.evaluate(() => {
    const bad = [];
    document.querySelectorAll('dl > div').forEach((row) => {
      const dt = row.querySelector('dt'); const dd = row.querySelector('dd');
      if (!dt || !dd || dt.nextElementSibling !== dd) bad.push(`structure: ${row.textContent.trim().slice(0, 30)}`);
      else if (!new RegExp(`${dt.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+\\S`).test(row.textContent)) bad.push(`glued: ${dt.textContent}`);
    });
    return bad;
  });
  check('accessibility text: every key/value pair is dt + dd with whitespace between', glued.length === 0, glued.join(' | '));
  const gluedStrings = ['South AfricaCurrent', 'BScComputer', 'CurrentlySoftware', 'StudyingPGDip', 'Approach:I', 'Emaillunganizungu', 'GitHubgithub'];
  const bodyText = await page.evaluate(() => document.body.textContent);
  check('accessibility text: none of the previously glued strings appear', gluedStrings.every((s) => !bodyText.includes(s)), gluedStrings.filter((s) => bodyText.includes(s)).join(', '));

  // honeypot
  const hp = await page.$eval('#website', (input) => {
    const rect = input.getBoundingClientRect();
    return { offscreen: rect.right < 0 || rect.width <= 1, hiddenFromAT: Boolean(input.closest('[aria-hidden="true"]')), label: Boolean(document.querySelector('label[for="website"]')), tabindex: input.tabIndex };
  });
  check('contact: honeypot is invisible, aria-hidden, unlabelled and not tabbable', hp.offscreen && hp.hiddenFromAT && !hp.label && hp.tabindex === -1, JSON.stringify(hp));

  // lens
  const orderBefore = await page.$$eval('#featured-projects .project__title, #more-projects .project__title', (n) => n.map((x) => x.textContent).join('|'));
  const sectionHeights = async () => page.$$eval('main > section', (s) => s.every((x) => x.offsetHeight > 0 && getComputedStyle(x).display !== 'none'));
  const lens = {};
  for (const key of ['software', 'data', 'bi', 'cloud', 'ds', 'all']) {
    await page.click(`[data-lens="${key}"]`);
    lens[key] = await page.evaluate((k) => ({
      pressed: [...document.querySelectorAll('[data-lens][aria-pressed="true"]')].map((b) => b.dataset.lens).join(),
      highlighted: [...document.querySelectorAll('.project.is-highlight')].map((p) => p.querySelector('.project__title').textContent),
      capabilities: [...document.querySelectorAll('.capability.is-highlight h3')].map((h) => h.textContent),
      chips: document.querySelectorAll('.chip.is-highlight').length,
      label: document.getElementById('lens-label').textContent,
      labelVisible: !document.getElementById('lens-state').hidden,
      live: document.getElementById('lens-status').textContent,
      liveHidden: getComputedStyle(document.getElementById('lens-status')).position === 'absolute',
      order: [...document.querySelectorAll('#featured-projects .project__title, #more-projects .project__title')].map((x) => x.textContent).join('|'),
    }), key);
    lens[key].sectionsVisible = await sectionHeights();
  }
  check('lens: software highlights WOT and the software projects', lens.software.highlighted.includes('Work Organisation Toolset') && lens.software.highlighted.includes('Incident Management Tool') && lens.software.capabilities.includes('Software Engineering'));
  check('lens: data / BI / cloud / DS highlight the expected cards', lens.data.highlighted.includes('Betting Analytics & BI Case Study') && lens.bi.highlighted.includes('DS&R Scrap Analytics') && lens.cloud.highlighted.includes('AWS Analytics Solutions') && lens.ds.highlighted.includes('Loan Eligibility Classification') && lens.ds.capabilities.includes('Data Science'), JSON.stringify(lens.ds));
  check('lens: selected state is preserved (aria-pressed) for each choice', ['software', 'data', 'bi', 'cloud', 'ds', 'all'].every((k) => lens[k].pressed === k));
  check('lens: nothing hidden and nothing reordered', Object.values(lens).every((l) => l.sectionsVisible && l.order === orderBefore));
  check('lens: sighted label is short; long sentence lives only in the visually hidden live region', /^Highlighting: /.test(lens.bi.label) && lens.bi.label.length < 40 && lens.bi.live.length > lens.bi.label.length && lens.bi.liveHidden && lens.all.labelVisible === false);
  check('lens: "All" clears every highlight', lens.all.highlighted.length === 0 && lens.all.chips === 0);

  // scroll-spy + hash
  // The thin #explore band never reaches the reading line on its own, so it is not asserted here.
  const expected = { home: 'home', about: 'about', experience: 'experience', projects: 'projects', capabilities: 'skills', skills: 'skills', education: 'education', 'how-i-work': 'contact', contact: 'contact' };
  const spyFailures = [];
  for (const [id, nav] of Object.entries(expected)) {
    await page.evaluate((i) => document.getElementById(i).scrollIntoView(), id); await sleep(300);
    const r = await page.evaluate(() => ({ current: document.querySelector('.site-nav__link[aria-current]')?.dataset.nav, hash: location.hash }));
    if (r.current !== nav || r.hash !== (id === 'home' ? '' : `#${id}`)) spyFailures.push(`${id}: ${JSON.stringify(r)}`);
  }
  check('navigation: IntersectionObserver marks the right link and updates the hash for every section', spyFailures.length === 0, spyFailures.join(' | '));
  check('navigation: scrolling does not grow browser history', await page.evaluate(() => history.length) <= 2);
  check('navigation: aria-current uses the "location" state on the home page', await page.$eval('.site-nav__link[aria-current]', (a) => a.getAttribute('aria-current') === 'location'));

  await page.click('.site-nav__link[data-nav="education"]'); await sleep(900);
  check('navigation: clicking a link lands the section just below the 68px sticky header', await page.evaluate(() => { const t = Math.round(document.getElementById('education').getBoundingClientRect().top); return t >= 60 && t <= 76; }));
  const sticky = await page.$eval('.site-header', (h) => ({ pos: getComputedStyle(h).position, top: h.getBoundingClientRect().top }));
  check('navigation: header stays sticky/fixed while scrolling', sticky.pos === 'fixed' && sticky.top === 0, JSON.stringify(sticky));

  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(100);
  const progress0 = await page.$eval('.scroll-progress', (e) => e.style.transform);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(250);
  const progress1 = await page.$eval('.scroll-progress', (e) => e.style.transform);
  check('navigation: scroll progress runs from 0 to 1', /scaleX\(0/.test(progress0) && /scaleX\(1\)/.test(progress1), `${progress0} -> ${progress1}`);
  check('layout: no horizontal scrolling at 1366px', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await page.close();
}

/* Skip link (fresh page so keyboard focus starts at the top of the document) */
{
  const page = await open(1366);
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => document.activeElement.className);
  await page.keyboard.press('Enter'); await sleep(300);
  const after = await page.evaluate(() => ({ id: document.activeElement.id, top: Math.round(document.getElementById('main').getBoundingClientRect().top) }));
  check('navigation: "Skip to content" is the first tab stop and moves focus to <main>', /skip-link/.test(first) && after.id === 'main', JSON.stringify({ first, after }));
  await page.close();
}

/* Deep links */
for (const id of ['projects', 'capabilities', 'contact']) {
  const page = await open(1366, 900, `/index.html#${id}`);
  await sleep(500);
  const r = await page.evaluate((target) => ({
    top: Math.round(document.getElementById(target).getBoundingClientRect().top),
    hash: location.hash,
    max: document.documentElement.scrollHeight - window.innerHeight,
    y: Math.round(window.scrollY),
    current: document.querySelector('.site-nav__link[aria-current]')?.dataset.nav,
  }), id);
  const reachable = r.top >= 60 && r.top <= 76 || r.y >= r.max - 2;
  check(`deep link: index.html#${id} lands on its section, keeps its hash and marks the nav`, reachable && r.hash === `#${id}` && Boolean(r.current), JSON.stringify(r));
  await page.close();
}

/* Mobile widths */
for (const width of [320, 375]) {
  const page = await open(width, 800);
  check(`mobile ${width}px: no horizontal page scrolling`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), await page.evaluate(() => document.documentElement.scrollWidth));
  const wide = await page.evaluate(() => {
    const scrollers = [...document.querySelectorAll('.lens, .explorer__tabs')];
    return [...document.querySelectorAll('body *')].filter((e) => !scrollers.some((s) => s.contains(e)) && e.getBoundingClientRect().right > window.innerWidth + 1 && getComputedStyle(e).position !== 'absolute').slice(0, 5).map((e) => `${e.tagName}.${e.className}`);
  });
  check(`mobile ${width}px: no element extends past the viewport`, wide.length === 0, wide.join(' | '));
  check(`mobile ${width}px: header (brand + menu button) fits`, await page.evaluate(() => { const i = document.querySelector('.site-header__inner'); return i.scrollWidth <= i.clientWidth + 1; }));
  check(`mobile ${width}px: featured project cards are a single column`, await page.$eval('.project--featured', (c) => getComputedStyle(c).gridTemplateColumns.split(' ').length === 1));
  check(`mobile ${width}px: role-lens scrolls sideways inside a labelled group`, await page.$eval('.lens', (l) => l.getAttribute('role') === 'group' && l.getAttribute('aria-label') && l.scrollWidth > l.clientWidth && getComputedStyle(l).overflowX === 'auto'));
  check(`mobile ${width}px: email, AWS service names and contact links wrap inside the viewport`, await page.evaluate(() => [...document.querySelectorAll('.contact__details a, .capability .tag, .chip')].every((e) => e.getBoundingClientRect().right <= window.innerWidth + 1)));
  await page.click('#navToggle');
  check(`mobile ${width}px: menu opens with aria-expanded and fits the viewport`, await page.evaluate(() => { const n = document.getElementById('siteNav'); return getComputedStyle(n).display !== 'none' && n.scrollWidth <= window.innerWidth && document.getElementById('navToggle').getAttribute('aria-expanded') === 'true'; }));
  await page.keyboard.press('Escape');
  check(`mobile ${width}px: Escape closes the menu and returns focus to the button`, (await page.$eval('#navToggle', (b) => b.getAttribute('aria-expanded'))) === 'false' && (await page.evaluate(() => document.activeElement.id)) === 'navToggle');
  await page.close();
}

/* CV: users can always get it. Until a current PDF is published the buttons read "Request my CV" (email). */
{
  const request = await open(1366, 900, '/index.html', async (page) => {
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.url().endsWith('/assets/js/site-config.js')) req.respond({ status: 200, contentType: 'text/javascript', body: "export const SITE = { cvPublished: false, cvPath: 'assets/files/Lungani_Zungu_CV.pdf' };" });
      else req.continue();
    });
  });
  const state = await request.$$eval('[data-cv-link]', (a) => a.map((x) => ({ visible: !x.hidden && x.getBoundingClientRect().width > 0, label: x.textContent.trim(), href: x.getAttribute('href'), download: x.hasAttribute('download') })));
  check('CV: hero and contact each offer a visible CV link at all times', state.length === 2 && state.every((c) => c.visible), JSON.stringify(state));
  check('CV: while cvPublished is false the link is "Request my CV" (mailto with a subject), not the outdated PDF', state.every((c) => c.label === 'Request my CV' && /^mailto:lunganizungu2018@gmail\.com\?subject=CV%20request$/.test(c.href) && !c.download), JSON.stringify(state));
  check('CV: no link on the page points at the PDF while it is unpublished', await request.$$eval('a', (a) => a.every((x) => !/Lungani_Zungu_CV\.pdf/.test(x.getAttribute('href') || ''))));
  await request.close();

  const shown = await open(1366);
  const cv = await shown.$$eval('[data-cv-link]', (a) => a.map((x) => ({ visible: !x.hidden && x.getBoundingClientRect().width > 0, href: x.getAttribute('href'), label: x.textContent.trim(), download: x.hasAttribute('download') })));
  check('CV: when published, hero and contact show "Download CV" pointing at assets/files/Lungani_Zungu_CV.pdf', cv.length === 2 && cv.every((c) => c.visible && c.label === 'Download CV' && c.href === 'assets/files/Lungani_Zungu_CV.pdf' && c.download), JSON.stringify(cv));
  const heroOrder = await shown.$$eval('.hero__actions a', (a) => a.map((x) => x.textContent.trim()).join('|'));
  check('CV: hero CTA hierarchy is View My Work > Explore My Experience > Download CV', heroOrder === 'View My Work|Explore My Experience|Download CV', heroOrder);
  const head = await shown.evaluate(async () => { const r = await fetch('assets/files/Lungani_Zungu_CV.pdf', { method: 'HEAD' }); return { status: r.status, type: r.headers.get('content-type') }; });
  check('CV: the PDF path resolves (HTTP 200, application/pdf)', head.status === 200 && /pdf/.test(head.type), JSON.stringify(head));
  await shown.close();
}

/* Content accuracy, lifecycle, Solution Explorer, education, how I work */
{
  const page = await open(1366);
  await noSmooth(page);
  const body = await page.evaluate(() => document.body.innerText);

  const bmw = await page.$eval('#experience .role', (r) => r.innerText);
  check('experience: BMW card shows the full scope (engineering, BI, cloud, security remediation, support, stakeholders)', ['Plant Rosslyn', 'Business intelligence', 'Cloud and data engineering', 'Cloud operations and security remediation', 'production support', 'Stakeholder engagement'].every((t) => bmw.includes(t)), bmw.slice(0, 200));
  const mtn = await page.$$eval('#experience .role', (r) => r[1].innerText);
  check('experience: MTN card shows professional analytics scope', ['Financial', 'SQL, Python, SAS, R and Power BI', 'exploratory analysis', 'Finance, Marketing and Operations'].every((t) => mtn.includes(t)), mtn.slice(0, 200));

  const life = await page.evaluate(() => ({ statement: document.querySelector('.callout__statement')?.textContent.trim(), steps: [...document.querySelectorAll('.lifecycle li h3')].map((h) => h.textContent) }));
  check('about: differentiator statement and Business > Data > Technology > Operations visual', life.statement === 'I work across the full lifecycle: understanding the operational problem, preparing the data, building the solution, validating it with users and supporting it after deployment.' && life.steps.join() === 'Business,Data,Technology,Operations', JSON.stringify(life));

  // Solution Explorer
  const explorer = await page.evaluate(() => ({
    tabs: [...document.querySelectorAll('#solution-explorer [role="tab"]')].map((t) => t.textContent),
    selected: [...document.querySelectorAll('#solution-explorer [aria-selected="true"]')].length,
    visible: [...document.querySelectorAll('#solution-explorer [role="tabpanel"]')].filter((p) => !p.hidden).length,
  }));
  check('explorer: six problem tabs including "Support a live system"; one selected, one panel visible', explorer.tabs.length === 6 && explorer.tabs[5] === 'Support a live system' && explorer.selected === 1 && explorer.visible === 1, JSON.stringify(explorer));
  await page.click('#tab-support-a-live-system');
  const live = await page.evaluate(() => {
    const panel = document.querySelector('#panel-support-a-live-system');
    return { hidden: panel.hidden, question: panel.querySelector('.explorer__question').textContent, steps: [...panel.querySelectorAll('.explorer__steps h5')].map((h) => h.textContent), caps: [...panel.querySelectorAll('.tags .tag')].map((t) => t.textContent), evidence: panel.querySelectorAll('.list-check li').length };
  });
  check('explorer: "Support a live system" has the specified question, six steps, six capabilities and its evidence', !live.hidden && live.question === 'What happens after the solution is deployed?' && live.steps.join() === 'Monitor,Investigate,Validate dependencies,Fix safely,Verify,Document' && live.caps.join() === 'Production Support,Troubleshooting,Data Validation,Cloud Operations,Stakeholder Communication,Application Maintenance' && live.evidence === 6, JSON.stringify(live));
  await page.focus('#tab-support-a-live-system');
  await page.keyboard.press('ArrowRight');
  const wrap = await page.evaluate(() => ({ active: document.activeElement.id, selected: document.querySelector('#solution-explorer [aria-selected="true"]').id }));
  await page.keyboard.press('End');
  const end = await page.evaluate(() => document.activeElement.id);
  await page.keyboard.press('Home');
  const home = await page.evaluate(() => document.activeElement.id);
  check('explorer: arrow keys wrap around, Home/End jump, focus follows selection', wrap.active === 'tab-digitalise-manual-process' && wrap.selected === wrap.active && end === 'tab-support-a-live-system' && home === 'tab-digitalise-manual-process', JSON.stringify({ wrap, end, home }));
  const brokenEvidence = await page.evaluate(() => [...document.querySelectorAll('#solution-explorer a')].map((a) => a.getAttribute('href')).filter((h) => h.startsWith('#') && !document.getElementById(h.slice(1))));
  check('explorer: every in-page evidence link resolves to a project card', brokenEvidence.length === 0, brokenEvidence.join(','));
  check('explorer: renders no "[object HTML" or undefined text', !(await page.$eval('#solutions', (s) => /\[object HTML|undefined|null/.test(s.textContent))));

  // Education: certifications must never read as completed
  const certs = await page.evaluate(() => { const card = [...document.querySelectorAll('#education .edu')].find((c) => /AWS certifications/.test(c.textContent)); return card ? { text: card.innerText, pill: card.querySelector('.pill')?.textContent } : null; });
  check('education: both AWS certifications are shown as in progress, never completed', certs && certs.pill === 'In progress' && /Cloud Practitioner \(in progress\)/.test(certs.text) && /Solutions Architect . Associate \(in progress\)/.test(certs.text) && !/Completed/i.test(certs.text), JSON.stringify(certs));
  check('education: no "AWS Certified" appears anywhere without "(in progress)"', ![...body.matchAll(/AWS Certified[^\n]*/g)].some((m) => !/\(in progress\)/.test(m[0])));
  const edu = await page.$$eval('#education .edu__title', (t) => t.map((x) => x.textContent));
  check('education: PGDip, Henley certificate, BSc and AWS certifications are all present', ['Postgraduate Diploma in Data Science', 'Higher Certificate in Management Practice', 'BSc Computer Science & Statistics', 'AWS certifications'].every((t) => edu.includes(t)), edu.join('|'));

  // How I work
  const how = await page.evaluate(() => ({ steps: [...document.querySelectorAll('#how-i-work .step h3')].map((h) => h.textContent), statement: document.querySelector('#how-i-work .statement').textContent.trim(), cycle: document.querySelector('#how-i-work .cycle').textContent.trim() }));
  check('how I work: six steps and the featured statement', how.steps.join() === 'Understand,Observe,Design,Build,Validate,Support & improve' && how.statement === 'Technology creates the most value when it solves a real business problem \u2014 and continues working after deployment.' && /Build\s*\u2192\s*Deploy\s*\u2192\s*Validate\s*\u2192\s*Support\s*\u2192\s*Improve/.test(how.cycle), JSON.stringify(how));
  const delivery = await page.$$eval('#skills .skill-group--wide .chip', (c) => c.map((x) => x.textContent));
  check('skills: Professional Delivery includes stakeholder, validation and post-deployment support capabilities', ['Requirements Gathering', 'Stakeholder Engagement', 'Cross-functional Collaboration', 'Data Validation', 'User validation and post-deployment support', 'Problem Solving', 'Production Support', 'Documentation'].every((t) => delivery.includes(t)), delivery.join('|'));
  check('positioning: not presented as a security specialist or a single-technology developer', !/cyber ?security (engineer|specialist)|cloud security specialist|(react|frontend|front-end|aws|power bi) developer/i.test(body));
  await page.close();
}

/* Contact form (stubbed backend) */
{
  const sent = []; let mode = 'ok';
  const page = await open(1366, 900, '/index.html', async (p) => {
    await p.setRequestInterception(true);
    p.on('request', (req) => {
      if (req.url().includes('script.google.com')) {
        sent.push(req.postData());
        req.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(mode === 'ok' ? { ok: true } : { ok: false, error: 'rate_limited' }) });
      } else req.continue();
    });
  });
  const fill = async (v) => { for (const [id, val] of Object.entries(v)) { await page.$eval(`#${id}`, (e) => { e.value = ''; }); if (val) await page.type(`#${id}`, val); } };
  await fill({ name: 'Test Person', email: 'test@example.com', subject: 'Hello', message: 'This is a test message.' });
  await page.click('#submitBtn'); await sleep(500);
  const status = await page.$eval('#formStatus', (e) => ({ state: e.dataset.state, text: e.textContent }));
  const payload = JSON.parse(sent[0] || '{}');
  check('contact form: posts only {type,name,email,subject,message,website}; no timestamp or session', Object.keys(payload).sort().join() === 'email,message,name,subject,type,website' && payload.type === 'contact', Object.keys(payload).join());
  check('contact form: success message shown and form cleared', status.state === 'success' && (await page.$eval('#name', (e) => e.value === '')), JSON.stringify(status));
  check('contact form: nothing personal is stored in the browser', await page.evaluate(() => !JSON.stringify({ ...localStorage, ...sessionStorage }).includes('Test Person')));
  mode = 'rate';
  await fill({ name: 'Test Person', email: 'test@example.com', subject: 'Hello', message: 'This is a test message.' });
  await page.click('#submitBtn'); await sleep(500);
  check('contact form: a rate-limited reply shows a clear error', await page.$eval('#formStatus', (e) => e.dataset.state === 'error' && /Too many/.test(e.textContent)));
  const before = sent.length;
  await page.evaluate(() => { document.getElementById('contactForm').noValidate = true; });
  await fill({ name: 'X', email: 'nope', subject: 'Hi', message: 'short' });
  await page.click('#submitBtn'); await sleep(300);
  check('contact form: invalid input is blocked client-side', sent.length === before);
  await fill({ name: 'Bot', email: 'bot@example.com', subject: 'Spam', message: 'Spam message body here.' });
  await page.$eval('#website', (e) => { e.value = 'http://spam.example'; });
  await page.click('#submitBtn'); await sleep(300);
  check('contact form: honeypot submissions are never sent', sent.length === before);
  await page.close();
}

/* Other pages */
for (const file of ['projects.html', 'case-studies.html', 'privacy.html', 'blog.html']) {
  const page = await open(1366, 900, `/${file}`);
  const info = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, overflow: document.documentElement.scrollWidth > window.innerWidth, text: document.body.innerText, current: document.querySelector('.site-nav__link[aria-current]')?.dataset.nav ?? null, cards: document.querySelectorAll('.project').length }));
  check(`${file}: one h1, no overflow, no object/undefined text, no console errors`, info.h1 === 1 && !info.overflow && !/\[object HTML|\bundefined\b|\bnull\b/.test(info.text) && page.errors.length === 0, JSON.stringify({ h1: info.h1, overflow: info.overflow, errors: page.errors }));
  if (file === 'projects.html') {
    const detail = await page.$$eval('.project', (cards) => cards.map((c) => ({ id: c.id, tags: c.querySelectorAll('.tag').length })));
    check('projects.html: 3 featured + 12 additional cards with capabilities, current nav = projects', info.cards === 15 && detail.every((d) => d.tags > 0) && info.current === 'projects', JSON.stringify(info.cards));
    const homeIds = ['project-cloud-operations-security-remediation', 'project-payment-holiday-logistic-regression'];
    check('projects.html: contains the projects linked from index.html capabilities', homeIds.every((id) => detail.some((d) => d.id === id)));
  }
  if (file === 'case-studies.html') {
    const ids = await page.$$eval('article.case', (a) => a.map((x) => x.id));
    check('case-studies.html: anchors match the homepage cards, in order', ids.join() === 'work-organisation-toolset,betting-analytics-bi,ds-r-scrap-analytics', ids.join());
  }
  await page.close();
}

/* Redirect stubs and removed pages */
{
  const page = await open(1366);
  await page.goto(`${BASE}/about.html`, { waitUntil: 'networkidle0' }); await sleep(800);
  check('about.html redirects to index.html#about', page.url().endsWith('/index.html#about'), page.url());
  await page.goto(`${BASE}/contact.html`, { waitUntil: 'networkidle0' }); await sleep(800);
  check('contact.html redirects to index.html#contact', page.url().endsWith('/index.html#contact'), page.url());
  check('analytics.html is not served (404)', (await page.goto(`${BASE}/analytics.html`)).status() === 404);
  await page.close();
}

/* Recruiter scenarios: where does each fact first appear on the homepage? */
{
  const page = await open(1366, 800);
  const scenarios = {
    'Software engineering recruiter': ['BMW Group South Africa', 'Software Engineer', 'React', 'Node.js', 'AWS', 'production support', 'Work Organisation Toolset'],
    'Data / BI manager': ['MTN South Africa', 'Power BI', 'SQL', 'Python', 'DS&R', 'Betting Analytics', 'Data Quality'],
    'Data science recruiter': ['Computer Science & Statistics', 'Data Scientist Graduate', 'PGDip Data Science', 'Classification', 'Python', 'SAS'],
    'Cloud recruiter': ['AWS', 'Lambda', 'API Gateway', 'S3', 'Glue', 'Athena', 'DynamoDB', 'ECS/Fargate'],
  };
  const report = await page.evaluate((scenarioMap) => {
    const first = (term) => {
      const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
      const needle = term.toLowerCase();
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentElement.closest('[hidden], noscript, .sr-only')) continue;
        if (node.textContent.toLowerCase().includes(needle)) {
          const range = document.createRange(); range.selectNodeContents(node);
          const rect = range.getBoundingClientRect();
          return { screen: +(((rect.top + window.scrollY) / window.innerHeight)).toFixed(1), section: node.parentElement.closest('section')?.id };
        }
      }
      return null;
    };
    return Object.fromEntries(Object.entries(scenarioMap).map(([name, terms]) => [name, Object.fromEntries(terms.map((t) => [t, first(t)]))]));
  }, scenarios);
  console.log('\nRecruiter scenarios: first appearance as [screens down at 800px height, section]');
  for (const [name, terms] of Object.entries(report)) {
    console.log(`  ${name}`);
    for (const [term, where] of Object.entries(terms)) console.log(`    ${term.padEnd(30)} ${where ? `${where.screen} screens, #${where.section}` : 'NOT FOUND'}`);
    check(`scenario: ${name}: every signal is present on the homepage`, Object.values(terms).every(Boolean), Object.entries(terms).filter(([, w]) => !w).map(([t]) => t).join(', '));
    check(`scenario: ${name}: every signal appears within the first 4 screens`, Object.values(terms).every((w) => w && w.screen <= 4), Object.entries(terms).filter(([, w]) => !w || w.screen > 4).map(([t, w]) => `${t}@${w?.screen}`).join(', '));
  }
  await page.close();
}

await browser.close();
server.close();

const failed = results.filter((r) => !r.ok);
console.log('\n' + results.map((r) => `${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : `\n        -> ${r.detail}`}`).join('\n'));
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
