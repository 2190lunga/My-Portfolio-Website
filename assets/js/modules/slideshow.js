/**
 * modules/slideshow.js
 * ─────────────────────────────────────────────────────────
 * Purpose : Project Snapshot Slideshow.
 *           Renders an interactive, keyboard-accessible
 *           and touch/swipe-enabled slideshow of
 *           engineering project snapshots.
 *
 *           All architecture diagrams and data shown are
 *           illustrative representations using synthetic
 *           data. No confidential company information is
 *           included.
 *
 * Author  : Lungani Zungu
 * ─────────────────────────────────────────────────────────
 */

/** @typedef {{ category:string, icon:string, title:string, problem:string, solution:string[], arch:string, archLabel:string, tech:string[], outcome:string }} Slide */

/** @type {Slide[]} */
const SLIDES = [
  {
    category: 'Software Engineering · Cloud',
    icon: '👥',
    title: 'Workforce / Work Organisation Platform',
    problem:
      'Production teams managed rotation planning, skills matrices and attendance manually on paper. Team leaders spent significant time on administrative processes with no visibility into workforce readiness or training status.',
    solution: [
      'Multi-module React application: rotation planning, attendance tracking, skills matrix and automated reports',
      'Serverless AWS backend: Lambda, DynamoDB, API Gateway, EventBridge',
      'Authenticated via Cognito, hosted on S3 + CloudFront, deployed via CI/CD',
    ],
    archLabel: 'Simplified Architecture',
    arch:
`  Browser (React SPA)
    → CloudFront + S3 (hosting)
    → API Gateway (REST)
      → Lambda (business logic)
        → DynamoDB (data store)
        → EventBridge (scheduled reports)
    → Cognito (authentication)`,
    tech: ['React', 'AWS Lambda', 'DynamoDB', 'API Gateway', 'CloudFront', 'CI/CD'],
    outcome: '~75% reduction in rotation planning time · Training mismatches reduced',
  },
  {
    category: 'Process Analytics · Software Engineering',
    icon: '⏱',
    title: 'Time Study Application',
    problem:
      'Process support personnel had no digital tool to capture time-study records. Work package timings were manually recorded with no way to compare actual process durations against planned expectations.',
    solution: [
      'React + TypeScript application for structured time-study data capture',
      'Select work packages → assign activities → record durations with built-in stopwatch',
      'Actual vs planned process time comparison with structured record storage',
    ],
    archLabel: 'Application Workflow (Illustrative)',
    arch:
`  Time Study App (React / TypeScript)
    → Work Package Selection
    → Activity Assignment (synthetic: Activity A, B, C)
    → Stopwatch Capture
    → API Gateway → Lambda → DynamoDB

  Synthetic example:
    Work Package: WP-041
    Planned: 120s | Actual: 134s | Delta: +14s`,
    tech: ['React', 'TypeScript', 'AWS Lambda', 'DynamoDB', 'API Gateway'],
    outcome: 'Structured digital time-study records · Actual vs planned process comparison',
  },
  {
    category: 'Cloud · Container Engineering',
    icon: '🔔',
    title: 'Operational Incident Management Tool',
    problem:
      'Operational alarms and incident data were distributed across disconnected systems. There was no centralised view for tracking incidents or coordinating structured responses.',
    solution: [
      'Cloud-hosted Python/Flask application deployed on AWS ECS/Fargate',
      'Connects to operational data sources for centralised incident visibility',
      'Structured incident lifecycle management and operational reporting',
    ],
    archLabel: 'Infrastructure Architecture (Illustrative)',
    arch:
`  Operational Data Sources
    → Database connector (operational DB)
    → Flask REST API (Python)
    → AWS ECS / Fargate (containerised)
    → S3 + CloudFront (frontend hosting)
      → Browser UI (incident dashboard)`,
    tech: ['Python', 'Flask', 'AWS ECS/Fargate', 'S3', 'CloudFront'],
    outcome: 'Centralised operational incident visibility · Cloud-hosted on AWS',
  },
  {
    category: 'Business Intelligence · Cloud Analytics',
    icon: '📊',
    title: 'BI Modernisation: Qlik → Amazon QuickSight',
    problem:
      'Existing BI dashboards built in Qlik Sense required migration to AWS-native Amazon QuickSight as part of a cloud-first analytics strategy. Complex business logic and calculated metrics needed to be accurately rebuilt.',
    solution: [
      'Analysed existing Qlik data models, calculated fields and business logic',
      'Rebuilt data models, calculated metrics and visualisations in QuickSight',
      'Validated outputs against source dashboards; stakeholder sign-off before deployment',
    ],
    archLabel: 'Migration Workflow',
    arch:
`  Qlik Sense (source)
    → Analyse: data model + calculated fields
    → Rebuild: QuickSight datasets + joins
    → Recreate: calculated metrics + KPIs
    → Rebuild: visualisations + layout
    → Validate: results vs source
    → Stakeholder review
    → Amazon QuickSight (live)`,
    tech: ['Amazon QuickSight', 'Qlik Sense', 'SQL', 'AWS Glue', 'Data modelling'],
    outcome: 'Successful cloud BI migration · Validated metrics · Stakeholder sign-off',
  },
  {
    category: 'Data Engineering · AWS',
    icon: '🏆',
    title: 'AWS Serverless Data Pipeline',
    problem:
      'Design challenge: build a complete, end-to-end serverless data pipeline — from raw data ingestion through ETL, schema cataloguing, SQL querying and an authenticated analytics dashboard — entirely on AWS.',
    solution: [
      'S3 data landing zone → Lambda ETL → Glue schema discovery → Athena querying',
      'QuickSight embedded dashboards with Cognito authentication',
      'React frontend surfacing the dashboard to authenticated users',
    ],
    archLabel: 'End-to-End Pipeline Architecture',
    arch:
`  Raw Data → S3 (landing zone)
    → Lambda (ETL transformation)
    → S3 (processed zone)
    → AWS Glue (schema discovery + catalogue)
    → Athena (serverless SQL querying)
    → QuickSight (embedded dashboards)
    → Cognito (authentication)
    → React SPA (end-user dashboard)`,
    tech: ['S3', 'Lambda', 'AWS Glue', 'Athena', 'QuickSight', 'Cognito', 'React'],
    outcome: 'Certificate awarded · End-to-end serverless · Zero idle cost architecture',
  },
];

/**
 * Build the HTML for a single slide.
 * @param {Slide} slide
 * @param {number} index
 * @returns {string}
 */
function buildSlide(slide, index) {
  const techTags = slide.tech.map((t) => `<span class="tech-tag">${t}</span>`).join('');
  const solutionItems = slide.solution.map((s) => `<li>${s}</li>`).join('');
  return `
    <div class="slide" role="tabpanel" id="slide-${index}" aria-label="Project snapshot ${index + 1}: ${slide.title}">
      <div class="slide-category">
        <span aria-hidden="true">${slide.icon}</span>
        ${slide.category}
      </div>
      <h3 class="slide-title">${slide.title}</h3>
      <div class="slide-body">
        <div class="slide-col">
          <h4>The Problem</h4>
          <p>${slide.problem}</p>
          <h4 style="margin-top:1.5rem;">The Approach</h4>
          <ul>${solutionItems}</ul>
        </div>
        <div class="slide-col">
          <h4>Architecture</h4>
          <div class="slide-arch">
            <span class="arch-label">${slide.archLabel}</span>${slide.arch}</div>
          <span class="slide-note">&#8505;&#65039; Illustrative / sanitised — no confidential company data shown.</span>
        </div>
      </div>
      <div class="slide-tech">${techTags}</div>
      <div class="slide-outcome">&#9889; ${slide.outcome}</div>
    </div>
  `;
}

/**
 * Initialise the project snapshot slideshow.
 * Fails silently when the container is absent (other pages).
 */
export function initSlideshow() {
  const wrapper = document.getElementById('project-slideshow');
  if (!wrapper) return;

  // Build DOM
  const track = document.createElement('div');
  track.className = 'slideshow-track';
  track.innerHTML = SLIDES.map((s, i) => buildSlide(s, i)).join('');
  wrapper.appendChild(track);

  // Controls
  const controls = document.createElement('div');
  controls.className = 'slideshow-controls';

  const prevBtn = document.createElement('button');
  prevBtn.className = 'slideshow-prev';
  prevBtn.innerHTML = '&#8592;';
  prevBtn.setAttribute('aria-label', 'Previous project snapshot');

  const dotsContainer = document.createElement('div');
  dotsContainer.className = 'slideshow-dots';
  dotsContainer.setAttribute('role', 'tablist');
  dotsContainer.setAttribute('aria-label', 'Project snapshots');

  const counter = document.createElement('span');
  counter.className = 'slideshow-counter';

  const nextBtn = document.createElement('button');
  nextBtn.className = 'slideshow-next';
  nextBtn.innerHTML = '&#8594;';
  nextBtn.setAttribute('aria-label', 'Next project snapshot');

  SLIDES.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slideshow-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Project snapshot ${i + 1}`);
    dot.setAttribute('aria-controls', `slide-${i}`);
    dotsContainer.appendChild(dot);
  });

  controls.appendChild(prevBtn);
  controls.appendChild(dotsContainer);
  controls.appendChild(counter);
  controls.appendChild(nextBtn);
  wrapper.appendChild(controls);

  let current = 0;
  const total = SLIDES.length;

  const updateState = () => {
    // Move track
    track.style.transform = `translateX(-${current * 100}%)`;

    // Update dots
    const dots = dotsContainer.querySelectorAll('.slideshow-dot');
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', String(i === current));
    });

    // Update counter
    counter.textContent = `${current + 1} / ${total}`;

    // Update prev/next state
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;
  };

  const goTo = (index) => {
    current = Math.max(0, Math.min(total - 1, index));
    updateState();
  };

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  dotsContainer.querySelectorAll('.slideshow-dot').forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
  });

  // Keyboard accessibility
  wrapper.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'Home')       goTo(0);
    if (e.key === 'End')        goTo(total - 1);
  });

  // Touch / swipe support
  let touchStartX = 0;
  wrapper.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  wrapper.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(deltaX) > 50) {
      goTo(deltaX < 0 ? current + 1 : current - 1);
    }
  }, { passive: true });

  // Initialise state
  updateState();
}
