/**
 * data/projects.js
 * Single source of truth for project cards on index.html and projects.html.
 *
 * Ownership wording is deliberate: "Developed" only where direct personal development is established,
 * "Contributed to" for shared implementations, "Supported" for operational support, BI/reporting,
 * migrations, deployment and security remediation.
 * Public content is sanitised: no internal system names, screenshots or company data.
 *
 * @typedef {Object} Featured
 * @property {string}   id           kebab-case id; also the case-study anchor
 * @property {true}     featured
 * @property {string}   number       display number
 * @property {string}   domain
 * @property {string}   title
 * @property {string}   role
 * @property {string}   problem
 * @property {string}   contribution
 * @property {string}   [findings]   quality findings (optional)
 * @property {string}   outcome
 * @property {string}   [limitation] stated limit of the work (optional)
 * @property {string[]} tags         4-6 capabilities
 * @property {string[]} lens         software | data | bi | cloud | ds
 *
 * @typedef {Object} Additional
 * @property {string}   id
 * @property {false}    featured
 * @property {boolean}  home         shown in the homepage "Additional work" grid
 * @property {string}   domain
 * @property {string}   title
 * @property {string}   [role]
 * @property {string}   summary
 * @property {string[]} tags         shown on projects.html only
 * @property {string[]} lens
 */

/** @type {(Featured|Additional)[]} */
export const PROJECTS = [
  {
    id: 'work-organisation-toolset',
    featured: true,
    number: '01',
    domain: 'Software Engineering · Cloud · Manufacturing Digitalisation',
    title: 'Work Organisation Toolset',
    role: 'Developed and supported',
    problem: 'Workforce planning relied heavily on manual and spreadsheet-driven processes for attendance, rotation planning, work-package allocation, versatility and training information.',
    contribution: 'Worked with operational users to understand planning processes, structure and load operational data, develop application functionality, correct line, area and work-package mappings, investigate display problems, validate corrections with users and support weekly rotation planning.',
    outcome: 'Reduced weekly rotation-planning effort from approximately 2–3 hours to around 30 minutes.',
    tags: ['React', 'AWS', 'Requirements Gathering', 'Data Validation', 'User Validation', 'Production Support'],
    lens: ['software', 'cloud'],
  },
  {
    id: 'betting-analytics-bi',
    featured: true,
    number: '02',
    domain: 'Data Analytics · Business Intelligence · Data Quality',
    title: 'Betting Analytics & BI Case Study',
    role: 'Assessment project — analysis and reporting',
    problem: 'Separate user, betting-slip, transaction and website-traffic datasets required cleaning, reconciliation and KPI validation before reliable business conclusions could be produced.',
    contribution: 'Built a reproducible Python, DuckDB and SQL workflow, validated KPIs, developed Power BI dashboards and analysed customer behaviour, operator revenue, retention, product activity, website traffic and concentration risk.',
    findings: 'Identified duplicate aggregate rows, a join fan-out affecting product results, a KPI interpretation issue, an initial GA4 ingestion gap and limited demographic coverage.',
    outcome: 'Produced validated executive dashboards, documented assumptions and business recommendations.',
    tags: ['Python', 'SQL', 'DuckDB', 'Power BI', 'KPI Validation', 'Data Quality'],
    lens: ['data', 'bi'],
  },
  {
    id: 'ds-r-scrap-analytics',
    featured: true,
    number: '03',
    domain: 'Business Intelligence · Manufacturing Analytics · Operational Decision Support',
    title: 'DS&R Scrap Analytics',
    role: 'Supported reporting and analysis',
    problem: 'Production Engineers needed a faster way to identify high-impact scrap cases and prioritise weekly problem-solving effort.',
    contribution: 'Supported Power BI reporting for Production Engineers using recorded part, quantity, defect, production area, cost centre, status, accountability and scrap-value information.',
    outcome: 'Improved visibility into priority cases for weekly review and mitigation planning.',
    limitation: 'The dashboard supports prioritisation. The Production Engineer performs the root-cause analysis; the report does not run 5 Why or fishbone analysis and does not independently prove fault.',
    tags: ['Power BI', 'Data Analysis', 'Data Validation', 'Operational Reporting', 'Root-Cause Support'],
    lens: ['data', 'bi'],
  },

  // Homepage "Additional work" (six), in display order
  {
    id: 'incident-management-tool',
    featured: false,
    home: true,
    domain: 'Software Engineering',
    title: 'Incident Management Tool',
    role: 'Contributed to',
    summary: 'Application for recording and managing operational incidents in a manufacturing environment.',
    tags: ['Application development'],
    lens: ['software'],
  },
  {
    id: 'workshop-job-card-digitalisation',
    featured: false,
    home: true,
    domain: 'Software Engineering · Cloud · Manufacturing Digitalisation',
    title: 'Workshop Job Card Digitalisation',
    role: 'Contributed to',
    summary: 'Digitalising a manual job-card process (forms, approval, engineering work, submission and follow-up) for workflow standardisation, visibility, traceability, notifications and cost-allocation reporting.',
    tags: ['Vite', 'React', 'Node.js', 'AWS S3', 'AWS RDS', 'AWS Lambda'],
    lens: ['software', 'cloud'],
  },
  {
    id: 'time-study-applications',
    featured: false,
    home: true,
    domain: 'Software Engineering',
    title: 'Time Study Applications',
    role: 'Contributed to',
    summary: 'Application functionality supporting time-study work in manufacturing.',
    tags: ['Application development'],
    lens: ['software'],
  },
  {
    id: 'qlik-to-quicksight-migration',
    featured: false,
    home: true,
    domain: 'Business Intelligence · Cloud & Data Engineering',
    title: 'Qlik Sense → Amazon QuickSight Migration',
    role: 'Supported',
    summary: 'Supported moving reporting from Qlik Sense towards AWS-based analytics, using Python ETL, Oracle, SQL, Excel and QVD sources, S3, Glue, Athena and QuickSight, with data preparation, modelling and testing.',
    tags: ['Python ETL', 'Oracle', 'QVD', 'Amazon S3', 'AWS Glue', 'Athena', 'QuickSight', 'Data modelling'],
    lens: ['bi', 'cloud', 'data'],
  },
  {
    id: 'aws-analytics-solutions',
    featured: false,
    home: true,
    domain: 'Cloud & Data Engineering',
    title: 'AWS Analytics Solutions',
    role: 'Supported',
    summary: 'Cloud analytics on AWS for operational reporting, using Amazon S3, AWS Glue, Athena and QuickSight with data preparation and modelling.',
    tags: ['Amazon S3', 'AWS Glue', 'Athena', 'QuickSight'],
    lens: ['cloud', 'data', 'bi'],
  },
  {
    id: 'loan-eligibility-classification',
    featured: false,
    home: true,
    domain: 'Data Science',
    title: 'Loan Eligibility Classification',
    summary: 'Classification modelling to predict loan eligibility, with model evaluation.',
    tags: ['Classification', 'Model evaluation'],
    lens: ['ds', 'data'],
  },

  // projects.html only
  {
    id: 'manufacturing-bi-reporting',
    featured: false,
    home: false,
    domain: 'Business Intelligence · Manufacturing Analytics',
    title: 'Manufacturing BI and Operational Reporting',
    role: 'Developed and supported',
    summary: 'Power BI reporting for scrap analysis, headcount planning, line balancing, workforce allocation, production targets and operational KPIs, with data cleansing, validation and transformation and investigation of reporting issues.',
    tags: ['Power BI', 'Data cleansing', 'Data validation', 'KPI reporting', 'Operational analysis'],
    lens: ['bi', 'data'],
  },
  {
    id: 'headcount-applications',
    featured: false,
    home: false,
    domain: 'Software Engineering · Business Intelligence',
    title: 'Headcount Applications',
    role: 'Contributed to',
    summary: 'Applications and reporting supporting headcount planning and workforce allocation.',
    tags: ['Application development', 'Reporting'],
    lens: ['software', 'bi'],
  },
  {
    id: 'takt-stability',
    featured: false,
    home: false,
    domain: 'Manufacturing Analytics · Operational Planning',
    title: 'Takt Stability and Line Balancing',
    role: 'Contributed to',
    summary: 'Operational analysis and planning support for takt stability, engine-type takt work, gap analysis and line balancing.',
    tags: ['Takt stability', 'Line balancing', 'Operational planning'],
    lens: ['bi', 'data'],
  },
  {
    id: 'traceability-serial-number-verification',
    featured: false,
    home: false,
    domain: 'Production Quality · Manufacturing Digitalisation',
    title: 'Traceability and Serial-Number Verification',
    role: 'Contributed to',
    summary: 'Part scanning and serial-number verification for manufacturing traceability, including vehicle blocking, audit trails and containment support, through application and business-process discussions, requirements clarification and solution presentation.',
    tags: ['Part scanning', 'Serial-number verification', 'Audit trails', 'Requirements clarification'],
    lens: ['software'],
  },
  {
    id: 'cloud-operations-security-remediation',
    featured: false,
    home: false,
    domain: 'Cloud Operations · Application Support',
    title: 'Cloud Application Operations and Security Remediation',
    role: 'Supported',
    summary: 'Application-level cloud operations and security remediation: reviewing vulnerability findings, removing unused APIs, protecting exposed resources, checking dependencies before removing storage and verifying after scans.',
    tags: ['AWS', 'Production support', 'Dependency analysis', 'Security remediation'],
    lens: ['cloud'],
  },
  {
    id: 'payment-holiday-logistic-regression',
    featured: false,
    home: false,
    domain: 'Data Science',
    title: 'Payment Holiday Logistic Regression',
    summary: 'Logistic regression analysis related to payment holidays, using statistical modelling and model evaluation.',
    tags: ['Logistic regression', 'Statistical modelling'],
    lens: ['ds', 'data'],
  },
];
