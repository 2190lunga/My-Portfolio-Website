# Lungani Zungu — Portfolio Website

> **Software Developer | Cloud | Data | Business Intelligence**
> Professional portfolio site built with semantic HTML5, modular CSS, and vanilla ES Modules.

---

## About

This portfolio presents the professional profile of **Lungani Zungu** — a Software Developer
at BMW Group South Africa with experience across cloud application development, data analytics
and business intelligence.

---

## Pages

| Page | File | Description |
|---|---|---|
| Home | `index.html` | Hero, positioning, career summary |
| About | `about.html` | Career narrative, experience, education, skills |
| Projects | `projects.html` | Data-driven project cards + snapshot slideshow |
| Case Studies | `case-studies.html` | Engineering breakdowns with sanitised architecture diagrams |
| Contact | `contact.html` | Contact form, LinkedIn, GitHub, CV download |

---

## Architecture

This is a **static HTML/CSS/JavaScript** site with no build step required.

```
index.html, about.html, projects.html, case-studies.html, contact.html
assets/
  css/
    styles.css      → entry point — imports the three CSS modules
    base.css        → design tokens, reset, animations
    layout.css      → nav, hero, page structure, responsive breakpoints
    components.css  → buttons, cards, forms, slideshow, tech tags
  js/
    app.js          → application entry point — initialises all modules
    data/
      projects.js   → single source of truth for project cards
      testimonials.js → (empty — testimonials not currently in use)
    modules/
      nav.js              → navigation active state + mobile menu
      analytics.js        → local session tracking + remote events
      contact.js          → contact form submission (Google Apps Script)
      projects-renderer.js → renders project cards from data
      testimonials-renderer.js → renders testimonials (empty)
      slideshow.js        → project snapshot slideshow with keyboard/swipe support
  files/
    Lungani_Zungu_CV.pdf  → CV (place here before deployment)
  images/
    profile.jpg     → profile photo
    favicon.svg     → site favicon
```

---

## Running Locally

No build step required. Open in a local HTTP server to support ES modules:

```bash
# Option 1 — VS Code Live Server extension (recommended)
# Right-click index.html → "Open with Live Server"

# Option 2 — Python
python -m http.server 3000

# Option 3 — Node.js serve
npx serve .
```

Then open: `http://localhost:3000` (or your chosen port)

---

## Deploying to Vercel

### Option A — Vercel Dashboard (simplest)
1. Push this repository to GitHub
2. Log in to [vercel.com](https://vercel.com)
3. Click "Add New Project" → import your GitHub repository
4. **No build configuration needed** — leave all settings as default
5. Click "Deploy"

Vercel will detect the static site and deploy it. `vercel.json` provides clean URLs
and security headers.

### Option B — Vercel CLI
```bash
npm install -g vercel
vercel
# Follow the prompts — choose "No" for build commands
```

---

## Environment Variables

This is a static site — no server-side environment variables are required.

The only backend dependency is the **Google Apps Script URL** used in:
- `assets/js/modules/contact.js` — contact form submission
- `assets/js/modules/analytics.js` — visit/event tracking

See `.env.example` for documentation. The URL is currently hardcoded — to keep it
private, replace with a build-time variable using Vite or a similar tool.

---

## Pre-Deployment Checklist

- [ ] Add `assets/files/Lungani_Zungu_CV.pdf`
- [ ] Add `assets/images/profile.jpg` (profile photo)
- [ ] Update Google Analytics ID (replace `G-XXXXXXXXXX` in analytics scripts if used)
- [ ] Verify Google Apps Script URL is functional (`assets/js/modules/contact.js`)
- [ ] Check all navigation links work
- [ ] Test contact form submission
- [ ] Test CV download
- [ ] Verify mobile responsiveness
- [ ] Run Lighthouse audit

---

## Confidentiality

All project descriptions, architecture diagrams and visual representations
use sanitised, synthetic data only. No confidential company information,
employee data, customer data, internal URLs or proprietary business metrics
are included.

Architecture diagrams are clearly labelled as illustrative representations.

---

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES Modules) |
| Data | JSON-like JS data files |
| Backend | Google Apps Script (contact form only) |
| Hosting | Vercel (static) |
| Fonts | Google Fonts (Outfit, JetBrains Mono) |

---

*Built by Lungani Zungu*
