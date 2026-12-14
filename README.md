# Lungani Zungu: Portfolio Website

Software Engineer & Data Professional. A static, framework-free portfolio built with semantic HTML, modular CSS and vanilla ES modules, hosted on GitHub Pages.

Live: https://2190lunga.github.io/My-Portfolio-Website/

## Structure

```
index.html            Main scroll-driven portfolio (home, about, experience, projects, capabilities, skills, education, how I work, contact)
projects.html         All projects (rendered from data/projects.js)
case-studies.html     Work Organisation Toolset, DS&R Scrap Analytics, Betting Analytics & BI
privacy.html          Privacy notice for the contact form
blog.html             Placeholder (noindex, not linked); to be revisited once real articles exist
about.html            Redirects to index.html#about
contact.html          Redirects to index.html#contact

assets/css/           base.css (tokens, reset), layout.css (header, sections, grids), components.css
assets/js/app.js      Entry point
assets/js/site-config.js        CV switch (see below)
assets/js/data/projects.js      Single source of truth for project cards
assets/js/data/solutions.js     Solution Explorer content
assets/js/modules/    nav.js, lens.js, solutions.js, projects-renderer.js, contact.js, dom.js
assets/backend/       google-apps-script.js (contact backend source), server.js (optional local static server)
```

## Run locally

ES modules must be served over HTTP (not `file://`):

```bash
npx http-server . -p 8080 -c-1
```

## Tests

```bash
npm install
npm test
```

`tests/site.test.mjs` serves the repo on a random port, drives Edge or Chrome (set `BROWSER_PATH` if it is not found) and checks: rendered text (no `[object HTML`, `undefined` or `null`), featured and additional project cards, case-study URLs, raw-source links, navigation and scroll-spy, role lens, mobile widths (320 and 375px), the CV link, the contact form (backend stubbed, nothing is sent) and four recruiter-scenario signal checks.

## Theme

The whole site uses one deep-navy theme. Colours and spacing are tokens at the top of `assets/css/base.css`.

## Editing content

- **Projects:** edit `assets/js/data/projects.js`. Ownership wording is deliberate: "Developed" only where direct personal development is established, "Contributed to" for shared implementations, "Supported" for operational, reporting, migration and security work. Public descriptions are sanitised (no internal system names, screenshots or company data).
- **Role lens:** items opt in with `data-lens-tags="software data bi cloud ds"`. Nothing is hidden; matching items are emphasised and moved first.
- **CV:** the hero and contact buttons download `assets/files/Lungani_Zungu_CV.pdf`. To replace the CV, overwrite that file; no code change is needed. Setting `cvPublished: false` in `assets/js/site-config.js` turns both buttons into an email request instead.
- **Solution Explorer:** edit `assets/js/data/solutions.js` (problem, question, six-step approach, evidence links, capabilities).
- **Navigation:** sections on `index.html` carry `data-nav`; the scroll-spy highlights the matching header link.

## Contact backend (Google Apps Script)

The form posts to a Google Apps Script web app which validates the message, stores it in a Google Sheet, then emails a notification. Only `type: "contact"` is accepted; `GET` returns a static status and never any stored data. No secrets live in the front end.

To deploy or update it:

1. Open the Apps Script project and replace its code with `assets/backend/google-apps-script.js`.
2. Project Settings > Script properties: set `SHEET_ID` (the spreadsheet ID) and `NOTIFY_EMAIL` (the address that receives notifications).
3. In the editor, run `getMessagesSheet` once and approve the Spreadsheet and Mail permissions.
4. Deploy > Manage deployments > edit the existing Web app deployment > Version: New version > Deploy. Keep "Execute as: Me" and "Who has access: Anyone". The URL does not change.
5. Check: opening the `/exec` URL should show only `{"ok":true}`. Send a test message from the site and confirm a new row in the `Messages` tab (Notification = `sent`) and an email in the notification inbox.
6. Review and purge the old `Events` and `Contact` tabs, and check the sheet's sharing settings.
7. Optional: add a monthly time-driven trigger for `purgeExpiredMessages` to enforce the 12-month retention stated in the privacy notice.

## Privacy and analytics

Behavioural analytics and advertising cookies are disabled. `app.js` removes the keys written by the retired analytics module (`portfolio_analytics`, `portfolio_session`); that cleanup can be deleted in a later release.

## Environment files

`.env` files are ignored by git. `assets/backend/.env.example` lists the only variable the optional local server reads (`PORT`). A mail credential committed in earlier history must be treated as exposed and rotated; removing a file from the latest commit does not remove it from history.

## Deployment

The site is static and has no build step. `vercel.json` (for Vercel) sets security headers, cache rules and clean URLs; on GitHub Pages it is ignored. Either host serves the repository root.

## Changing the domain

Canonical, Open Graph and sitemap URLs currently use `https://2190lunga.github.io/My-Portfolio-Website/`. To move to a custom domain, replace that base URL in the HTML `<head>` of each page, `sitemap.xml` and `robots.txt`, and add a `CNAME` file.
