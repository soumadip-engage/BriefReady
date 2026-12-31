# BriefReady

**From unclear requests to actionable project briefs.**

![React](https://img.shields.io/badge/React-19-2563EB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-4338CA?style=flat-square)
![Privacy](https://img.shields.io/badge/Processing-100%25_Local_Browser-059669?style=flat-square)

A privacy-first, zero-cost, browser-based web application built by **Team QuantumMinds** for the **BuildX MeetAndHack Final Round** (submission deadline: **2 January 2027, 10:00 AM IST**).

- **GitHub Repository:** https://github.com/soumadip-engage/BriefReady
- **Expected Live Demo (GitHub Pages):** https://soumadip-engage.github.io/BriefReady/ *(activated once Pages is enabled under Settings → Pages → Source: GitHub Actions; see deployment note below)*

> **Central Principle:** BriefReady must never silently turn an assumption into an agreed requirement.

---

## Why BriefReady?

Freelancers, designers, and small agencies regularly receive incomplete project requests like:

> *"Build a modern website quickly."*

Without explicit page counts, features, content responsibilities, budget, deadlines, or acceptance criteria, guessing creates scope creep and delivery disputes. BriefReady accepts **one raw pasted client message**, preserves it verbatim, and produces a structured, editable brief where **Confirmed**, **Unclear**, **Missing**, **Excluded**, and **Client-owned** items stay transparently separated with exact UTF-16 source evidence.

No registration, no login, no database, no paid services, and **zero external AI API keys**.

## Key Features

- **Request Input Workspace (`#/workspace`):** Multiline editor (10,000-character non-truncating limit), clipboard paste with permission-failure fallback, Load Example, 4 quick sample scenarios, validation, privacy notice, HTML/script plain-text alert, and **live non-echoing sensitive-data warnings** (password, API key, Luhn-valid card number, email, phone) so users can redact before analyzing.
- **Split-Screen Review Dashboard (`#/review`):** Immutable original client request panel on desktop (and accessible **Show Source** modal on mobile), exact UTF-16 offset highlighting, filterable summary counters, conflict banners showing both quotes, and manual passage selection.
- **Editable Project Brief (`#/brief`):** 10 structured sections with `"To be confirmed."` placeholders, inline editing, live side-by-side copy preview, and Restore Original.
- **Deliverables Checklist (`#/checklist`):** Generated strictly from confirmed, in-scope, unblocked builder tasks. Checking a task marks completion only — never turns an unclear item into confirmed scope.
- **Client Follow-up Builder (`#/questions`):** Prioritized questions (top 5 shown and selected by default), expandable lower-priority tier, edit/add/remove/reorder controls, Chat and Email formats, never auto-sends.
- **Export & Preview (`#/export`):** Four separate copy outputs (Complete Brief, Deliverables Checklist, Clarification Questions, Annotated Working Draft) with live pre-export verification metrics and clipboard-denied manual fallback.
- **Light & Dark Theme:** WCAG 2.1 AA contrast across both themes, self-hosted Inter and Manrope variable fonts, lazy-loaded routes, and `<MotionConfig reducedMotion="user">` support.

### Three Core Innovations

1. **Multiple Interpretation Detection:** Exposes realistic meanings (e.g., request form vs. staff approval vs. instant booking) without silently selecting one; suppressed when explicitly excluded.
2. **Continuous Evidence Verification:** Editing `"2 pages"` to `"Build a five-page website"` flags `+3 additional pages`, pauses the task, withholds it from Confirmed Scope, and provides **Restore Original** and **Ask Client**.
3. **Acceptance & Completion Planning:** Suggests practical completion prompts (clearly marked as unagreed suggestions) and suppresses duplicate questions when the client states an explicit test.

## Architecture Overview

```mermaid
flowchart LR
  Input["Client Request (immutable, <= 10,000 chars)"] --> Validate["Input Validator"]
  Validate --> Seg["UTF-16 Offset Segmenter"]
  Seg --> Extract["Candidate Extractor"]
  Extract --> Context["Context Analyzer (Negation / Phase / Owner)"]
  Context --> Gaps["Conflict & Missing-Decision Detector"]
  Gaps --> Verify["Evidence Verifier (exact slice check)"]
  Verify --> State["In-Memory ReviewSession (React Context)"]
  State --> Views["Review · Brief · Checklist · Questions"]
  Views --> EditCheck["Continuous Edit Verification"]
  EditCheck --> Export["Pre-Export Check -> Preview & Copy"]
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the complete module map and strongly typed evidence model.

## Screenshots

| Landing Page (Light) | Landing Page (Dark) |
|---|---|
| ![BriefReady landing page in light mode](docs/screenshots/01-landing-light.png) | ![BriefReady landing page in dark mode](docs/screenshots/08-landing-dark.png) |

| Continuous Evidence Verification (2 → 5 pages) | Paused Checklist Task |
|---|---|
| ![Evidence drift alert on review dashboard](docs/screenshots/03-evidence-drift.png) | ![Paused task inside deliverables checklist](docs/screenshots/05-checklist-paused.png) |

| Client Follow-up Builder | Export & Preview (Annotated Draft) |
|---|---|
| ![Client questions builder](docs/screenshots/06-questions.png) | ![Export preview showing live verification metrics](docs/screenshots/07-export-preview.png) |

| Conflict Detection & XSS Safety | Mobile Review (375px) |
|---|---|
| ![Same-phase booking conflict banner and escaped script tag](docs/screenshots/10-conflict-detection.png) | ![Mobile review screen with Show Source dialog](docs/screenshots/09-mobile-review-375.png) |

## Release candidate · 1 January 2027

The [latest CI runs](https://github.com/soumadip-engage/BriefReady/actions/workflows/ci.yml) include two more navigation checks per browser. The PDF records the preceding benchmark at `14fb5d8`.

- The [four-browser CI run](https://github.com/soumadip-engage/BriefReady/actions/runs/53029039081) passed all 24 tests across Chromium, Edge, Firefox and WebKit. The production build passed 68 Vitest tests. [Testing details](TESTING_REPORT.md)
- Lighthouse mobile on the local production preview scored 99 performance, 100 accessibility, 100 best practices and 91 SEO, with zero measured layout shift. The hosted runner scored 97 performance.
- The 15 independent fixtures yielded 46/46 expected tasks and 103/103 exact source matches. No listed forbidden tasks appeared. Results describe those examples only.
- Production uses `connect-src 'none'`. The development server allows same-origin hot reload. An undone proposal is removed from the reply. Dismissed findings hide their questions until restored.
- [Round 1 delivery review](CHANGES_FROM_ROUND_1.md) · [Pilot and demo guide](docs/PILOT.md). The human pilot and public deployment are pending.
- Antigravity and ChatGPT/Codex assisted with code, tests and documentation. Runtime analysis uses local rules.

| Before | After |
|---|---|
| ![Previous landing](docs/screenshots/before/01-landing-light.png) | ![New landing](docs/screenshots/01-landing-light.png) |
| ![Previous review](docs/screenshots/before/02-review-dashboard.png) | ![New review](docs/screenshots/02-review-dashboard.png) |

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion, `@formkit/auto-animate`, Lenis (landing page smooth scroll only), Lucide React, React Router (`HashRouter`)
- **Typography:** Self-hosted `@fontsource-variable/inter` and `@fontsource-variable/manrope`
- **Analysis Engine:** Pure deterministic browser TypeScript (`src/engine/*`)
- **Quality & Testing:** Vitest, React Testing Library, Playwright, Axe-core, Lighthouse, ESLint, Prettier
- **CI / Hosting:** GitHub Actions (`.github/workflows/ci.yml`, `.github/workflows/deploy.yml`) + GitHub Pages

## Open-Source Libraries, Components & Asset Licences

All runtime code, fonts, UI components, and visual assets are free, open-source, and stored locally so the app satisfies its strict Content Security Policy with zero external asset requests.

| Asset / Library | Version / Source | Purpose | Licence |
|---|---|---|---|
| `react` & `react-dom` | `19.3.1` | UI rendering | MIT |
| `react-router-dom` | `7.18.8` | HashRouter navigation | MIT |
| `motion` | `15.1.0` | Workspace page and review card transitions (`reducedMotion="user"`) | MIT |
| `@formkit/auto-animate` | `0.11.0` | Checklist & question list add/remove/reorder animations | MIT |
| `lenis` | `1.3.32` | Smooth scrolling on the landing page only (fine pointers only, skipped under reduced motion) | MIT |
| `lucide-react` | `1.98.0` | Consistent vector icons | ISC |
| `@fontsource-variable/inter` | `6.0.2` | Self-hosted variable body font | OFL-1.1 |
| `@fontsource-variable/manrope` | `6.0.0` | Self-hosted variable display font | OFL-1.1 |
| `tailwindcss` & `@tailwindcss/vite` | `4.3.5` | Styling & design tokens | MIT |
| `vite` / `@vitejs/plugin-react` | `8.4.6` / `6.4.0` | Bundler & dev server | MIT |
| `typescript` | `6.0.3` | Type safety | Apache-2.0 |
| `vitest` / `@vitest/coverage-v8` / `jsdom` | `5.1.2` / `31.3.0` | Unit & integration test runner | MIT |
| `@testing-library/*` | `16.3.3` / `8.0.0` / `14.6.15` | Component & workflow tests | MIT |
| `@playwright/test` | `1.66.1` | 4-browser E2E test suite | Apache-2.0 |
| `axe-core` / `@axe-core/playwright` | `4.14.1` | Automated WCAG 2.1 AA audits | MPL-2.0 |
| `eslint` / `typescript-eslint` / `prettier` | `10.17.0` / `8.79.0` / `3.10.3` | Linting & formatting | MIT |
| `src/components/ui/DotGridPattern.tsx` | Adapted concept from Magic UI `DotPattern` | Radial-faded hero dot background SVG | MIT |
| `src/components/ui/BorderBeam.tsx` | Adapted concept from Magic UI `BorderBeam` | Indigo→violet→mint rotating hero showcase border | MIT |
| `src/components/ui/BlurFade.tsx` | Adapted concept from Magic UI `BlurFade` | Subtle below-the-fold reveal (resting blur removed for crisp off-screen rendering) | MIT |
| `public/favicon.svg` | Original BriefReady SVG by Team QuantumMinds | Chat + document + checkmark brand mark | MIT (project licence) |
| `public/art/hero-workflow-bg.svg` (`4.37 kB`) | Original SVG by Team QuantumMinds | Landing hero chat-bubble, document & checklist background art | MIT (project licence) |
| `public/art/workflow-accent.svg` (`0.81 kB`) | Original SVG by Team QuantumMinds | Subtle workflow accent motifs for innovations & CTA bands | MIT (project licence) |

*(GSAP, Anime.js, React Spring, Rive, and Motion Primitives are intentionally **not** installed.)*

## Getting Started

### Environment Requirements

- Node.js `20+` (verified on `v24.22.1`)
- npm `10+` (verified on `11.19.1`)
- Google Chrome / Edge (or Playwright-managed Chromium, Firefox, WebKit)

### Installation & Commands

```bash
git clone https://github.com/soumadip-engage/BriefReady.git
cd BriefReady
npm ci
npx playwright install chromium firefox webkit

# Run local development server
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview

# Code quality & testing
npm run lint
npm run typecheck
npm run test          # Vitest unit, unseen evaluation & RTL integration tests
npm run test:e2e      # Chromium with Axe and privacy assertions
# With Edge installed, set PW_ALL_BROWSERS=1 for all four browsers.
# In PowerShell use $env:PW_ALL_BROWSERS="1" before npm run test:e2e
node scripts/generate-pdf.mjs  # after Chromium screenshots
```

*(On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd`.)*

## Documentation Index

- [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) — Development progress log
- [FEATURES.md](FEATURES.md) — Complete implemented feature list
- [ARCHITECTURE.md](ARCHITECTURE.md) — Technical architecture & evidence data model
- [TESTING_REPORT.md](TESTING_REPORT.md) — Actual verification commands, unseen evaluation metrics, Lighthouse & browser results
- [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) — Local-first protections, CSP notes & honest limits
- [CHANGES_FROM_ROUND_1.md](CHANGES_FROM_ROUND_1.md) — Honest comparison against Round 1 Project Plan
- [ROADMAP.md](ROADMAP.md) — Post-hackathon roadmap
- [CONTRIBUTING.md](CONTRIBUTING.md) — Contribution guidelines
- [BriefReady_Final_Submission.pdf](docs/BriefReady_Final_Submission.pdf) — Final hackathon submission PDF

## Team QuantumMinds

| Member | Role | Focus |
|---|---|---|
| **Soumadip Das** | Team Leader | Project architecture, application logic & analysis engine, research, integration & system design |
| **Shubham Mukharjee** | Frontend & UI/UX | Frontend development, UI/UX design, responsive interface & frontend interactions |
| **Tridip Debroy** | Research & QA | Research & documentation, GitHub management, code review & quality assurance |

## Known Limitations

- Extraction rules target English website development requests; non-English requests are preserved safely for manual review.
- Human pilot testing (4/5 independent completions & 25% shorter reply time targets) is honestly marked **Pending** until performed with real participants.
- Clearing app memory cannot erase text left on the OS clipboard, browser extensions, or external chat/email threads.

## License

MIT License — see [LICENSE](LICENSE).
