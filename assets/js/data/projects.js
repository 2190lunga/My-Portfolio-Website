/**
 * data/projects.js
 * ─────────────────────────────────────────────────────────
 * Purpose : Single source of truth for all project data.
 *           Updating a project means editing one object
 *           here — the DOM is rebuilt automatically.
 *
 * Author  : Lungani Zungu
 * ─────────────────────────────────────────────────────────
 */

/**
 * @typedef {Object} Project
 * @property {string}   id          - Unique kebab-case identifier
 * @property {string}   icon        - Emoji icon (displayed in banner)
 * @property {string}   visualClass - CSS class for banner colour theme
 * @property {number[]} bars        - Bar chart heights as percentages (8 values)
 * @property {string}   title       - Project display name
 * @property {string}   status      - 'live' | 'in-development'
 * @property {string}   problem     - One-paragraph problem statement
 * @property {string}   solution    - One-paragraph solution description
 * @property {string}   result      - Quantified impact metric
 * @property {string}   resultExtra - Supporting detail after the bullet
 * @property {string[]} tech        - Ordered list of technologies used
 * @property {Object[]} links       - Array of { label, href, icon } objects
 */

/** @type {Project[]} */
export const PROJECTS = [
  {
    id: 'workforce-management',
    icon: '👥',
    visualClass: 'pv-workforce',
    bars: [40, 70, 55, 90, 65, 80, 50, 75],
    title: 'Workforce Management Platform',
    status: 'live',
    problem:
      'Team leaders spent hours manually planning worker rotations on paper, with no system to track skill levels, training expiry, or ergonomic exposure limits. Mismatches caused compliance risks and production delays.',
    solution:
      '7-module system: rotation planning, attendance with automated escalation alerts, skills matrix with decay logic, training management & automated shift reports. Used daily by hundreds of plant-floor workers.',
    result: '⚡ ~75% reduction in rotation planning time',
    resultExtra: '· Training mismatches reduced',
    tech: ['React', 'Node.js 20', 'AWS Lambda', 'DynamoDB', 'Cognito', 'EventBridge', 'S3 + CloudFront'],
    links: [
      { label: '🔒 Internal System', href: null },
      { label: '📄 Read Case Study →', href: 'case-studies.html' },
    ],
  },
  {
    id: 'job-card-system',
    icon: '🔧',
    visualClass: 'pv-jobcard',
    bars: [60, 45, 80, 35, 90, 55, 70, 40],
    title: 'Workshop Job Card System',
    status: 'live',
    problem:
      'Workshop technicians tracked all maintenance jobs on paper job cards — prone to loss, illegibility, and zero real-time visibility for supervisors.',
    solution:
      'End-to-end digital job card system: technicians create, track, and close jobs digitally with file uploads and automated alerts. Built with AWS SAM and a relational PostgreSQL database.',
    result: '⚡ Zero paper job cards',
    resultExtra: '· Full audit trail on every job',
    tech: ['Node.js 20', 'AWS Lambda', 'PostgreSQL (RDS)', 'API Gateway', 'S3', 'SNS', 'AWS SAM'],
    links: [
      { label: '🔒 Internal System', href: null },
    ],
  },
  {
    id: 'rework-tracking',
    icon: '📈',
    visualClass: 'pv-rework',
    bars: [90, 60, 75, 50, 85, 40, 65, 55],
    title: 'Manufacturing Traceability & Rework Application',
    status: 'live',
    problem:
      'Technicians in rework areas had to manually look up vehicle defect records, cross-reference their work area, and log time by hand — a slow, error-prone process with no feedback loop for quality improvement.',
    solution:
      'React application that integrates vehicle location data with quality defect data: detects vehicle arrivals, surfaces relevant defect records filtered by work area, and records session durations for traceability reporting.',
    result: '⚡ Automated defect lookup on vehicle arrival',
    resultExtra: '· Structured rework session recording',
    tech: ['React', 'AWS Lambda', 'DynamoDB', 'REST APIs'],
    links: [
      { label: '🔒 Internal System', href: null },
      { label: '📄 Read Case Study →', href: 'case-studies.html' },
    ],
  },
  {
    id: 'headcount-dashboard',
    icon: '📊',
    visualClass: 'pv-headcount',
    bars: [50, 80, 65, 95, 45, 70, 55, 85],
    title: 'Headcount Management Dashboard',
    status: 'live',
    problem:
      'Monthly headcount reporting relied on manual Excel files shared between stakeholders — prone to delays, version conflicts, and inconsistency.',
    solution:
      'Cloud-based headcount pipeline: automated upload, processing, and a serverless API backend delivering data to a CloudFront-hosted dashboard with Cognito authentication.',
    result: '⚡ Cloud-based headcount reporting',
    resultExtra: '· Reduced manual reporting effort',
    tech: ['Node.js', 'AWS Lambda', 'API Gateway', 'S3 + CloudFront', 'Cognito'],
    links: [
      { label: '🔒 Internal System', href: null },
    ],
  },
  {
    id: 'takt-monitoring',
    icon: '⏱',
    visualClass: 'pv-takt',
    bars: [70, 90, 55, 40, 85, 60, 75, 50],
    title: 'Production Takt Monitoring Dashboard',
    status: 'live',
    problem:
      'Line managers had no real-time visibility into takt stability. Production rhythm deviations were only discovered at shift-end debriefs — too late to intervene.',
    solution:
      'Real-time dashboard that flags takt instability instantly, giving line managers live visibility into production rhythm adherence with configurable threshold alerts.',
    result: '⚡ Live production monitoring',
    resultExtra: '· Instant deviation alerts',
    tech: ['React', 'S3 + CloudFront', 'AWS Amplify'],
    links: [
      { label: '🔒 Internal System', href: null },
    ],
  },
  {
    id: 'attendance-tracker',
    icon: '✅',
    visualClass: 'pv-attendance',
    bars: [45, 75, 60, 90, 35, 80, 55, 70],
    title: 'Attendance Tracker',
    status: 'live',
    problem:
      'Shop-floor attendance tools were either too heavy to load on limited-connectivity devices or required installation. Workers needed a lightweight, zero-friction option on any browser.',
    solution:
      'Lightweight browser-based check-in/check-out tool with Excel export via SheetJS. Zero framework dependencies — intentionally lean for fast load on any device with any connectivity.',
    result: '⚡ Zero-install, runs on any device',
    resultExtra: '· Instant Excel export',
    tech: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'SheetJS', 'S3 + CloudFront'],
    links: [
      { label: '🔒 Internal System', href: null },
    ],
  },
  {
    id: 'ml-rotation-engine',
    icon: '🧠',
    visualClass: 'pv-ml',
    bars: [55, 85, 40, 70, 95, 50, 65, 80],
    title: 'ML Rotation Suggestion Engine',
    status: 'in-development',
    problem:
      'The workforce platform could plan rotations, but the "best" rotation was still a human judgment call — balancing skill levels, ergonomic exposure limits, and fairness across the workforce.',
    solution:
      'ML engine suggesting optimal worker rotations using skill decay logic (6-week window), ergonomic safety rules (max exposure days per station), and fairness scoring. Integrates with the workforce platform.',
    result: '&#x1F52C; In development',
    resultExtra: '· Exploring ML approaches to workforce rotation planning',
    resultStyle: 'border-color:#a855f7;background:rgba(168,85,247,0.07);color:#a855f7;',
    tech: ['Python', 'scikit-learn', 'AWS Lambda'],
    links: [
      { label: '🐙 GitHub Profile →', href: 'https://github.com/2190lunga', external: true },
    ],
  },
  {
    id: 'powerbi-suite',
    icon: '📉',
    visualClass: 'pv-powerbi',
    bars: [80, 50, 95, 65, 40, 85, 70, 55],
    title: 'Power BI Dashboard Suite',
    status: 'live',
    problem:
      'Operational reporting was based on manually maintained Excel files with no consistent format, requiring analyst time each reporting cycle to compile and distribute insights.',
    solution:
      'Power BI dashboards developed for operational and leadership reporting. Work included data modelling, DAX calculations, ETL and structured reporting.',
    result: '⚡ Structured BI dashboards for reporting',
    resultExtra: '· Power BI · DAX · ETL',
    tech: ['Power BI', 'DAX', 'Excel', 'ETL'],
    links: [
      { label: '🔒 Internal System', href: null },
    ],
  },
  {
    id: 'serverless-pipeline',
    icon: '🏆',
    visualClass: 'pv-pipeline',
    bars: [65, 90, 50, 75, 40, 85, 60, 95],
    title: 'AWS Serverless Data Pipeline',
    status: 'live',
    badge: 'Hackathon',
    problem:
      'AWS Hackathon challenge: design and build a complete, end-to-end serverless data pipeline — from raw data ingestion through ETL, schema cataloguing, querying and an authenticated analytics dashboard — entirely on AWS.',
    solution:
      'Team project: S3 data landing → Lambda ETL → Glue crawlers for schema discovery → Athena SQL querying → QuickSight dashboards → API Gateway + Lambda for embed URL → Cognito authentication → React frontend. Fully serverless architecture.',
    result: '🏆 Certificate awarded',
    resultExtra: '· End-to-end serverless · Zero idle cost',
    tech: ['S3', 'Lambda', 'AWS Glue', 'Athena', 'QuickSight', 'API Gateway', 'Cognito', 'React'],
    links: [
      { label: '📄 Read Case Study →', href: 'case-studies.html' },
      { label: '🐙 GitHub →', href: 'https://github.com/2190lunga', external: true },
    ],
  },
  {
    id: 'time-study',
    icon: '⏱',
    visualClass: 'pv-timestudy',
    bars: [55, 70, 45, 85, 60, 75, 40, 90],
    title: 'Time Study Application',
    status: 'live',
    problem:
      'Process support personnel had no digital tool to capture time-study records. Work package timings, activity assignments and actual process durations were recorded manually, with no structured way to compare operational reality against planned process expectations.',
    solution:
      'Process analytics application for capturing operational time studies: select work packages, specify production volumes, assign and record activities using a built-in stopwatch, and compare actual durations against process benchmarks.',
    result: '⚡ Structured digital time-study capture',
    resultExtra: '· Actual vs. planned process comparison',
    tech: ['React', 'TypeScript', 'AWS Lambda', 'DynamoDB', 'API Gateway'],
    links: [
      { label: '🔒 Internal System', href: null },
      { label: '📄 Read Case Study →', href: 'case-studies.html' },
    ],
  },
  {
    id: 'incident-management',
    icon: '🔔',
    visualClass: 'pv-incident',
    bars: [70, 45, 90, 55, 80, 40, 65, 85],
    title: 'Operational Incident Management Tool',
    status: 'live',
    problem:
      'Operational alarm data and incident records were managed across disconnected systems with no centralised visibility or structured response workflow, making it difficult to track and resolve issues efficiently.',
    solution:
      'Cloud-hosted incident management application running on AWS ECS/Fargate with connectivity to operational data sources. Provides centralised incident visibility, status tracking and operational reporting for plant operations.',
    result: '⚡ Centralised operational incident visibility',
    resultExtra: '· Cloud-hosted · Structured response workflow',
    tech: ['AWS ECS/Fargate', 'Python', 'Flask', 'S3', 'CloudFront'],
    links: [
      { label: '🔒 Internal System', href: null },
      { label: '📄 Read Case Study →', href: 'case-studies.html' },
    ],
  },
  {
    id: 'bi-modernisation',
    icon: '📊',
    visualClass: 'pv-bi',
    bars: [80, 55, 70, 45, 90, 60, 75, 50],
    title: 'BI Modernisation: Qlik → Amazon QuickSight',
    status: 'live',
    problem:
      'Existing business intelligence dashboards built in Qlik Sense required migration to AWS-native Amazon QuickSight as part of a cloud-first analytics modernisation. Business logic, calculated metrics and data models needed to be accurately rebuilt and validated.',
    solution:
      'End-to-end migration: analysed existing Qlik data models and calculated fields → rebuilt data models in QuickSight → recreated calculated metrics → rebuilt visualisations → validated against source → stakeholder review → deployment.',
    result: '⚡ Successful cloud BI migration',
    resultExtra: '· Validated metrics · Stakeholder sign-off',
    tech: ['Amazon QuickSight', 'Qlik Sense', 'SQL', 'AWS Glue', 'Data modelling'],
    links: [
      { label: '📄 Read Case Study →', href: 'case-studies.html' },
    ],
  },
];
