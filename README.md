# BriefReady

**From unclear requests to actionable project briefs.**

A privacy-first, zero-cost, browser-based web application built by **Team QuantumMinds** for the **BuildX MeetAndHack Final Round** (submission deadline: **2 January 2027, 10:00 AM IST**).

**Repository:** https://github.com/soumadip-engage/BriefReady  
**Live URL:** Pending GitHub Pages push/deployment (see deployment status note below; `dist/` builds cleanly and `.github/workflows/deploy.yml` is ready).

> **Central Principle:** BriefReady must never silently turn an assumption into an agreed requirement.

---

## Why BriefReady?

Freelancers, designers, and small agencies regularly receive incomplete requests like:

> *"Build a modern website quickly."*

Without explicit page counts, features, content responsibilities, budget, deadlines, or acceptance criteria, guessing leads to scope creep and disputes. BriefReady takes **one raw pasted client message**, preserves it verbatim, and produces a structured, editable brief where **Confirmed**, **Unclear**, **Missing**, **Excluded**, and **Client-owned** items stay transparently separated with exact source evidence.

No registration, no login, no database, no paid services, and **zero external AI API keys**.

## Key Features

- **Request Input Workspace:** Multiline editor (10,000-char non-truncating limit), clipboard paste with permission-failure fallback, Load Example, 4 quick samples, validation, and privacy notice.
- **Split-Screen Review Dashboard:** Immutable original client request panel on desktop (and accessible **Show Source** modal on mobile), exact UTF-16 offset highlighting, filterable summary counters, conflict banners showing both quotes, and manual passage selection.
- **Editable Project Brief:** 10 structured sections with `"To be confirmed."` placeholders, inline editing, live side-by-side copy preview, and Restore Original.
- **Deliverables Checklist:** Built strictly from confirmed, in-scope, unblocked builder tasks. Checking a task marks completion only — never promotes an unclear item to confirmed.
- **Client Follow-up Builder:** Prioritized questions (top 5 shown/selected by default), expandable lower-priority tier, edit/add/remove/reorder controls, Chat and Email formats, never auto-sends.
- **Export & Preview:** Four separate outputs (Complete Brief, Deliverables Checklist, Clarification Questions, Annotated Working Draft) with live pre-export verification counts and manual copy fallback.
- **Light & Dark Theme:** Accessible WCAG 2.1 AA contrast in both themes, self-hosted Inter and Manrope variable fonts, smooth Motion animations with `prefers-reduced-motion` support.

### Three Core Innovations

1. **Multiple Interpretation Detection:** Shows realistic meanings (e.g., request form vs. staff approval vs. instant booking) without silently selecting one.
2. **Continuous Evidence Verification:** Editing `"2 pages"` to `"Build a five-page website"` flags `+3 additional pages`, pauses the task, withholds it from Confirmed Scope, and offers **Restore Original** and **Ask Client**.
3. **Acceptance & Completion Planning:** Offers practical completion prompts (clearly marked as unagreed suggestions) and suppresses duplicate questions when the client states an acceptance test.

## Screenshots

| Landing Page (Light) | Landing Page (Dark) |
|---|---|
| ![BriefReady landing page in light mode](docs/screenshots/01-landing-light.png) | ![BriefReady landing page in dark mode](docs/screenshots/08-landing-dark.png) |

| Continuous Evidence Verification (2 → 5 pages) | Paused Checklist Task |
|---|---|
| ![Evidence drift alert on review dashboard](docs/screenshots/03-evidence-drift.png) | ![Paused task inside deliverables checklist](docs/screenshots/05-checklist-paused.png) |

| Client Follow-up Builder | Mobile Review (375px) |
|---|---|
| ![Client questions builder](docs/screenshots/06-questions.png) | ![Mobile review screen with Show Source dialog](docs/screenshots/09-mobile-review-375.png) |

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion, Lucide React, React Router (`HashRouter`)
- **Typography:** Self-hosted `@fontsource-variable/inter` and `@fontsource-variable/manrope`
- **Analysis Engine:** Pure deterministic browser TypeScript (`src/engine/*`) — zero backend or external APIs
- **Quality & Testing:** Vitest, React Testing Library, Playwright, Axe-core, ESLint, Prettier
- **CI / Deployment:** GitHub Actions (`.github/workflows/ci.yml` and `.github/workflows/deploy.yml`) + GitHub Pages

## Architecture Overview

```text
Raw Client Request (immutable, ≤ 10,000 chars)
  → Validation → UTF-16 Segmentation → Extraction
  → Negation / Uncertainty / Phase / Ownership Context
  → Conflict & Missing-Decision Detection → Evidence Verification
  → Single In-Memory Review State (React Context)
  → Review Dashboard · Brief Editor · Checklist · Questions
  → Final Pre-Export Verification → Exact Preview & Copy
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for module responsibilities and evidence-model details.

## Getting Started

### Environment Requirements

- Node.js `20+` (verified on `v24.22.1`)
- npm `10+` (verified on `11.19.1`)
- Google Chrome (for local Playwright E2E runs using `channel: 'chrome'`, or install Playwright Chromium via `npx playwright install chromium`)

### Installation & Commands

```bash
git clone https://github.com/soumadip-engage/BriefReady.git
cd BriefReady
npm install

# Run local development server
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview

# Code quality & testing
npm run lint
npm run typecheck
npm run format:check
npm run test          # Vitest unit (36 synthetic cases + innovation tests) + RTL integration tests
npm run test:e2e      # Playwright E2E + Axe-core WCAG 2.1 AA + privacy & responsive checks
```

*(On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd`.)*

## Documentation Index

- [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) — Phase-by-phase development progress log
- [FEATURES.md](FEATURES.md) — Complete implemented feature inventory
- [ARCHITECTURE.md](ARCHITECTURE.md) — Technical architecture & data model
- [TESTING_REPORT.md](TESTING_REPORT.md) — Actual verification commands, outcomes, bugs fixed & limits
- [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) — Local-first protections, CSP notes & honest limits
- [CHANGES_FROM_ROUND_1.md](CHANGES_FROM_ROUND_1.md) — Honest comparison against Round 1 commitments
- [ROADMAP.md](ROADMAP.md) — Future post-hackathon roadmap
- [CONTRIBUTING.md](CONTRIBUTING.md) — Contribution workflow & quality rules
- `docs/BriefReady_Final_Submission.pdf` — Final hackathon submission PDF with screenshots, architecture & test results

## Team QuantumMinds

| Member | Role | Focus |
|---|---|---|
| **Soumadip Das** | Team Leader | Project architecture, application logic & analysis engine, research, integration & system design |
| **Shubham Mukharjee** | Frontend & UI/UX | Frontend development, UI/UX design, responsive interface & frontend interactions |
| **Tridip Debroy** | Research & QA | Research & documentation, GitHub management, code review & quality assurance |

## Known Limitations

- Extraction rules target English website development requests; non-English requests are preserved for manual review.
- Human pilot testing (4/5 users & 25% reply-time target) is documented as pending until conducted with real participants.
- Automated Playwright tests ran on Chromium (Chrome); Firefox and WebKit automated runs are pending.
- Clearing app memory cannot erase text left on the OS clipboard, browser extensions, or external chat/email threads.
- See [TESTING_REPORT.md](TESTING_REPORT.md) and [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) for full details.

## License

MIT License — see [LICENSE](LICENSE).
