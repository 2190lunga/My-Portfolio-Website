/**
 * data/solutions.js
 * Content for the Solution Explorer on index.html: problem types, how I approach each, and where I have done it.
 * Evidence links point at project cards on the page (#project-...) or at projects.html / case-studies.html.
 * Wording follows the same ownership rules as projects.js and avoids internal system names.
 *
 * @typedef {Object} Solution
 * @property {string} id
 * @property {string} title          tab label
 * @property {string} question
 * @property {{title: string, text: string}[]} steps
 * @property {{text: string, href?: string}[]} evidence
 * @property {string[]} capabilities
 */

/** @type {Solution[]} */
export const SOLUTIONS = [
  {
    id: 'digitalise-manual-process',
    title: 'Digitalise a manual process',
    question: 'How do you move a spreadsheet- or paper-based process into an application people actually use?',
    steps: [
      { title: 'Understand', text: 'Map the real process with the people who run it.' },
      { title: 'Define', text: 'Clarify the requirements and the data the application needs.' },
      { title: 'Prepare', text: 'Structure, load and correct the operational data.' },
      { title: 'Build', text: 'Develop or enhance the workflow, notifications and visibility.' },
      { title: 'Validate', text: 'Ask users to confirm the corrections and the behaviour.' },
      { title: 'Support', text: 'Help users after release and keep improving.' },
    ],
    evidence: [
      { text: 'Work Organisation Toolset', href: '#project-work-organisation-toolset' },
      { text: 'Workshop Job Card Digitalisation', href: '#project-workshop-job-card-digitalisation' },
      { text: 'Training workflow functionality', href: 'case-studies.html#training-workflow' },
    ],
    capabilities: ['Requirements Gathering', 'Workflow Design', 'Application Development', 'Data Validation', 'User Validation'],
  },
  {
    id: 'prioritise-operational-problems',
    title: 'Prioritise operational problems',
    question: 'How do engineers decide which problems to work on first?',
    steps: [
      { title: 'Understand the decision', text: 'Find out what engineers need to prioritise and when.' },
      { title: 'Prepare the data', text: 'Cleanse, transform and validate the recorded information.' },
      { title: 'Agree the measures', text: 'Translate reporting requirements with Production Engineers.' },
      { title: 'Build the reporting', text: 'Develop the Power BI views that show priority cases.' },
      { title: 'Validate', text: 'Check the figures and monitor how the dashboard behaves.' },
      { title: 'Support the discussion', text: 'The report prioritises; engineers perform the root-cause analysis.' },
    ],
    evidence: [
      { text: 'DS&R Scrap Analytics', href: '#project-ds-r-scrap-analytics' },
      { text: 'Manufacturing BI and Operational Reporting', href: 'projects.html#project-manufacturing-bi-reporting' },
      { text: 'Takt Stability and Line Balancing', href: 'projects.html#project-takt-stability' },
    ],
    capabilities: ['Power BI', 'Data Cleansing', 'KPI Reporting', 'Operational Analysis', 'Stakeholder Communication'],
  },
  {
    id: 'trust-the-numbers',
    title: 'Trust the numbers',
    question: 'How do you know the data is right before decisions are made from it?',
    steps: [
      { title: 'Profile', text: 'Understand each source and what it really contains.' },
      { title: 'Reconcile', text: 'Check the datasets against one another.' },
      { title: 'Validate KPIs', text: 'Confirm that each measure means what stakeholders think it means.' },
      { title: 'Investigate', text: 'Trace anomalies such as duplicate rows and join fan-out.' },
      { title: 'Document', text: 'Record the assumptions and the corrections.' },
      { title: 'Report with limits', text: 'State what the numbers can and cannot support.' },
    ],
    evidence: [
      { text: 'Betting Analytics & BI Case Study', href: '#project-betting-analytics-bi' },
      { text: 'Data-quality findings', href: 'case-studies.html#betting-analytics-bi' },
    ],
    capabilities: ['Python', 'SQL', 'DuckDB', 'KPI Validation', 'Data Quality', 'Reconciliation'],
  },
  {
    id: 'move-reporting-to-the-cloud',
    title: 'Move reporting to the cloud',
    question: 'How do you move reporting from an on-premise BI tool towards cloud analytics?',
    steps: [
      { title: 'Inventory', text: 'List the sources: Oracle, SQL, Excel and QVD files.' },
      { title: 'Prepare', text: 'Prepare the data with Python ETL.' },
      { title: 'Model', text: 'Shape the data for reporting.' },
      { title: 'Build', text: 'Use Amazon S3, AWS Glue, Athena and QuickSight for cloud reporting.' },
      { title: 'Test', text: 'Test the applications and reports against the originals.' },
      { title: 'Support the migration', text: 'Help users and teams move across.' },
    ],
    evidence: [
      { text: 'Qlik Sense → Amazon QuickSight Migration (supported)', href: '#project-qlik-to-quicksight-migration' },
      { text: 'AWS Analytics Solutions', href: '#project-aws-analytics-solutions' },
    ],
    capabilities: ['Python ETL', 'Oracle', 'SQL', 'Amazon S3', 'AWS Glue', 'Athena', 'QuickSight', 'Data Modelling'],
  },
  {
    id: 'improve-traceability',
    title: 'Improve traceability',
    question: 'How do you detect and contain incorrect part or serial-number associations?',
    steps: [
      { title: 'Understand', text: 'Learn the scanning and business process as it runs.' },
      { title: 'Clarify', text: 'Clarify the requirements with the people involved.' },
      { title: 'Discuss', text: 'Take part in application and business-process discussions.' },
      { title: 'Present', text: 'Present the proposed solution.' },
      { title: 'Coordinate', text: 'Work with operational stakeholders.' },
      { title: 'Support containment', text: 'Support audit trails and containment.' },
    ],
    evidence: [
      { text: 'Traceability and Serial-Number Verification (contributed)', href: 'projects.html#project-traceability-serial-number-verification' },
    ],
    capabilities: ['Requirements Clarification', 'Stakeholder Communication', 'Process Understanding', 'Audit Trails'],
  },
  {
    id: 'support-a-live-system',
    title: 'Support a live system',
    question: 'What happens after the solution is deployed?',
    steps: [
      { title: 'Monitor', text: 'Understand how the system behaves in real usage.' },
      { title: 'Investigate', text: 'Trace application, data, infrastructure or business-rule issues.' },
      { title: 'Validate dependencies', text: 'Check what other systems, data or components depend on the resource being changed.' },
      { title: 'Fix safely', text: 'Implement the smallest safe correction.' },
      { title: 'Verify', text: 'Ask users or monitoring evidence to confirm that the problem is resolved.' },
      { title: 'Document', text: 'Capture the issue, change and operational lesson.' },
    ],
    evidence: [
      { text: 'Work Organisation Toolset support', href: '#project-work-organisation-toolset' },
      { text: 'Dashboard-refresh investigation' },
      { text: 'Reporting migration support', href: '#project-qlik-to-quicksight-migration' },
      { text: 'Cloud security remediation', href: 'projects.html#project-cloud-operations-security-remediation' },
      { text: 'Production application support' },
      { text: 'User validation' },
    ],
    capabilities: ['Production Support', 'Troubleshooting', 'Data Validation', 'Cloud Operations', 'Stakeholder Communication', 'Application Maintenance'],
  },
];
