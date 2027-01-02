# BriefReady 3.0

**From unclear requests to actionable project briefs.**

![React](https://img.shields.io/badge/React-19-2563EB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-4338CA?style=flat-square)
![Privacy](https://img.shields.io/badge/Analysis-Local_Browser-059669?style=flat-square)

A privacy-first, zero-cost, browser-based web application built by **Team QuantumMinds** for the **BuildX MeetAndHack Final Round** (submission deadline: **2 January 2027, 10:00 AM IST**).

- **GitHub Repository:** https://github.com/soumadip-engage/BriefReady
- **Production** [GitHub Pages](https://soumadip-engage.github.io/BriefReady/) follows main. [Final submission PDF](docs/BriefReady_Final_Submission.pdf) · [Verification](TESTING_REPORT.md)

## Start here

Open the [live workspace](https://soumadip-engage.github.io/BriefReady/#/workspace) and select **Load Example** followed by **Analyze Request**. Check a source quote in Review, then open Brief, Checklist, Questions and Export. No registration is required. From the homepage, **Try Example** jumps straight to Review.

For a local guest session use Node.js 22.12+ and npm 10+. After cloning, run `npm ci` once and `npm run dev` to start. No environment file, model or API key is required for local analysis. For production behaviour, build and preview as described [below](#getting-started).

**Optional services.** The checked-in Supabase endpoint and publishable browser key point to the hosted project. Use fictional examples. A separate deployment needs its own database migration, public configuration, connection policy and authentication redirects. Follow [cloud setup](docs/CLOUD.md). Never add private keys to the frontend.

## Try the BriefReady 3.0 studio

Use Node 22 or newer. Run `npm ci`, `npm run build`, then `npm run preview`. Follow the localhost link. The production preview includes the same isolated documents and policies as Pages.

1. Open **Explore an idea**. Enter a problem, audience and outcome. Discovery offers templates for bookings, education, medication reminders, commerce, delivery, websites and general projects. Select Review proposal and explicitly add a suggestion. The Map separates suggestions, approved tasks, unresolved decisions and exclusions.
2. Open **BriefBuddy** on any page. The local guide handles commands such as “What is missing?”, “Open Checklist”, “Add an approval step”, “Help me pitch” and “Research similar apps”. Tour links explain the six workflow screens. Open Chat to select optional AI.
3. **Plan** gives 20 points each for a supported task, firm timing, budget, client input ownership and acceptance evidence. Treat it as coverage of those five checks. The risk list flags conflicts, unsupported edits, scope growth and open checks. The three proposed roadmap phases remain suggestions even at 100%.
4. **Replies** accepts one decision per line. Select complete lines and inspect the before/after checks. Only applying a reviewed reply creates a new analysis. Save the old blueprint first. A new analysis clears existing edits, question customizations, check marks and all studio state. Contradictions still need human review.
5. **Research** searches GitHub repositories or English Wikipedia after you approve the exact keywords. Search for a product category without personal details. Descriptions and shortened excerpts include links. Keyword comparisons are leads to investigate. A mention can be negative and Unknown means no match. Providers can be offline or rate limited. Remove irrelevant results before export.
6. **Blueprint** combines the brief, tasks, questions, proposals, suggested stack, roadmap, research links and presentation prompts. Download Markdown or choose Print / Save PDF and select your browser's PDF destination. Review the files before sharing.

### Free AI options

The guide is deterministic. For free-form advice use either a supported browser's built-in LanguageModel or a local GGUF chat model. No provider account, billable API or server key is required. Some browsers need a model download. For the portable path open **Chat → Use a free local AI model**, download [SmolLM2 360M Instruct Q4_K_M](https://huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF/blob/main/SmolLM2-360M-Instruct-Q4_K_M.gguf) separately, then select the trusted file. Tested file size 270,590,880 bytes. SHA-256 `2fa3f013dcdd7b99f9b237717fa0b12d75bbb89984cc1274be1471a465bac9c2`. It is not included in this repository.

Use a desktop with enough memory. Single-threaded CPU inference reloads the file for each answer, can take over a minute and uses limited context. Stop cancels it. Model errors and echo-only browser implementations fall back to labeled local guidance. Models can misunderstand instructions. Suggestions never execute as actions. Confirm proposals and source evidence separately.

### Studio verification and licences

Run `npm run check` and `npm run test:e2e`. Use the CI matrix for Chromium, Edge, Firefox and WebKit. Studio tests use synthetic device AI responses and controlled research fixtures. For real smoke tests, search GitHub for “medicine reminder”, search Wikipedia for “project management”, and ask a loaded GGUF model to suggest an attendance MVP. Check that no project text appears in the external search requests.

The studio and its styling are original project code. The optional model runtime uses [@wllama/wllama 2.3.7](https://github.com/ngxson/wllama) and llama.cpp (MIT). The optional SmolLM2 model has its own [model card](https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct). GitHub descriptions belong to their authors. Shortened English Wikipedia extracts are attributed via article links under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). No third-party search results are bundled. See [privacy boundaries](PRIVACY_AND_SECURITY.md).

> **Central Principle:** BriefReady must never silently turn an assumption into an agreed requirement.

---

## Why BriefReady?

Freelancers, designers, and small agencies regularly receive incomplete project requests like:

> *"Build a modern website quickly."*

Without explicit page counts, features, content responsibilities, budget, deadlines, or acceptance criteria, guessing creates scope creep and delivery disputes. BriefReady accepts **one raw pasted client message**, preserves it verbatim, and produces a structured, editable brief where **Confirmed**, **Unclear**, **Missing**, **Excluded**, and **Client-owned** items stay transparently separated with exact UTF-16 source evidence.

Guest mode requires no account. [My projects](docs/CLOUD.md) adds optional Supabase sign-in, project storage, version history and account controls. The client uses @supabase/supabase-js 2.121.0 (MIT). No paid AI key is required.

## Key Features

- **Request Input Workspace (`#/workspace`):** Multiline editor (10,000-character non-truncating limit), clipboard paste with permission-failure fallback, Load Example, 4 quick sample scenarios, validation, privacy notice, HTML/script plain-text alert, and **live non-echoing sensitive-data warnings** (password, API key, Luhn-valid card number, email, phone) so users can redact before analyzing.
- **Split-Screen Review Dashboard (`#/review`):** Immutable original client request panel on desktop (and accessible **Show Source** modal on mobile), exact UTF-16 offset highlighting, filterable summary counters, conflict banners showing both quotes, and manual passage selection.
- **Editable Project Brief (`#/brief`):** 10 structured sections with `"To be confirmed."` placeholders, inline editing, live side-by-side copy preview, and Restore Original.
- **Deliverables Checklist (`#/checklist`):** Generated strictly from confirmed, in-scope, unblocked builder tasks. Checking a task marks completion only — never turns an unclear item into confirmed scope.
- **Client Follow-up Builder (`#/questions`):** Prioritized questions (top 5 shown and selected by default), expandable lower-priority tier, edit/add/remove/reorder controls, Chat and Email formats, never auto-sends.
- **Export & Preview (`#/export`):** Four separate copy outputs (Complete Brief, Deliverables Checklist, Clarification Questions, Annotated Working Draft) with live pre-export verification metrics and clipboard-denied manual fallback.
- **Light & Dark Theme:** Automated contrast checks on selected screens, self-hosted Inter and Manrope variable fonts, lazy-loaded routes, and `<MotionConfig reducedMotion="user">` support.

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
  State -->|Optional save| Cloud["Supabase Auth and per-user Postgres storage"]
  State --> Studio["Local review tools and optional device AI"]
  Studio -->|Approved keywords only| Search["GitHub or Wikipedia"]
  State --> Views["Review · Brief · Checklist · Questions"]
  Views --> EditCheck["Continuous Edit Verification"]
  EditCheck --> Export["Pre-Export Check -> Preview & Copy"]
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the complete module map and strongly typed evidence model.

[Three-minute demo](docs/DEMO.md) · [Production test evidence](TESTING_REPORT.md)

## Release gallery

| Start a brief | Review evidence |
|---|---|
| ![Amber landing page](docs/screenshots/landing.jpg) | ![Review](docs/screenshots/review.jpg) |
| ![BriefBuddy](docs/screenshots/assistant.jpg) | ![Readiness](docs/screenshots/plan.jpg) |
| ![Checklist](docs/screenshots/checklist.jpg) | ![Client follow-up](docs/screenshots/questions.jpg) |

| Dark review | Dark follow-up |
| --- | --- |
| ![Missing decisions selected in Review](docs/screenshots/review-dark.jpg) | ![Question selection and copy preview](docs/screenshots/questions-dark.jpg) |

## Submission build · 2 January 2027

Light mode uses cream and amber. Dark mode uses charcoal surfaces, blue controls and mint, gold and lavender status accents. Select a summary card in Review to filter findings. Its pressed state follows the active filter. The landing page adds section transitions and, in supporting browsers, a scroll progress indicator and subtle movement of the prism. Reduced motion keeps the layout still. No additional animation packages or external artwork are required.

- [Final submission PDF](docs/BriefReady_Final_Submission.pdf) · [Test report](TESTING_REPORT.md)
- [Current CI runs](https://github.com/soumadip-engage/BriefReady/actions/workflows/ci.yml) · 83 unit and integration tests, plus 18 Playwright scenarios per browser. See the report for results and limits.
- Judges can select **Try Example** without registering. Open Review, check the quoted evidence, edit a requirement and export the brief. Saving to an account is optional.
- The live site offers email, GitHub and Google sign-in. Other deployments need their own provider configuration. See [account setup](docs/CLOUD.md).
- [Round 1 delivery review](CHANGES_FROM_ROUND_1.md) · [Pilot and demo guide](docs/PILOT.md). No measured human time saving is claimed.
- Antigravity and ChatGPT/Codex assisted with code, testing and documentation.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion, `@formkit/auto-animate`, Lenis (landing page smooth scroll only), Lucide React, React Router (`HashRouter`)
- **Typography:** Self-hosted `@fontsource-variable/inter` and `@fontsource-variable/manrope`
- **Analysis Engine:** Pure deterministic browser TypeScript (`src/engine/*`)
- **Optional services** — Supabase Auth and Postgres, GitHub repository search and English Wikipedia search. The local guide runs without a model.
- **Quality & Testing:** Vitest, React Testing Library, Playwright, Axe-core, Lighthouse, ESLint, Prettier
- **CI / Hosting:** GitHub Actions (`.github/workflows/ci.yml`, `.github/workflows/deploy.yml`) + GitHub Pages

## Open-Source Libraries, Components & Asset Licences

The application bundles its UI code, fonts and artwork locally. Optional cloud services and research use separate network requests. Optional device models may require a download.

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

- Node.js `22.12+` (CI uses Node 22)
- npm `10+`
- Google Chrome / Edge (or Playwright-managed Chromium, Firefox, WebKit)

### Installation & Commands

```bash
git clone https://github.com/soumadip-engage/BriefReady.git
cd BriefReady
npm ci

# Run local development server
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview

# Code quality & testing (browser installation is only needed for Playwright)
npx playwright install chromium firefox webkit
npm run lint
npm run typecheck
npm run test          # Vitest unit, labelled regression & RTL integration tests
npm run test:e2e      # Chromium with Axe and privacy assertions
# With Edge installed, set PW_ALL_BROWSERS=1 for all four browsers.
# In PowerShell use $env:PW_ALL_BROWSERS="1" before npm run test:e2e
node scripts/generate-pdf.mjs  # rebuild the dated report using the checked-in JPEG captures
```

*(On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd`.)*

## Documentation Index

- [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) — Development progress log
- [FEATURES.md](FEATURES.md) — Complete implemented feature list
- [ARCHITECTURE.md](ARCHITECTURE.md) — Technical architecture & evidence data model
- [TESTING_REPORT.md](TESTING_REPORT.md) — Actual verification commands, labelled regression metrics, Lighthouse & browser results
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

- A source quote proves which words were used. It cannot guarantee the intended meaning. Check unfamiliar nouns and long mixed lists manually. Online ordering is now independent of checkout. Explicit exclusions stay outside the active checklist.

- Extraction rules target English website development requests. Non-English requests are preserved safely for manual review.
- Human pilot testing (4/5 independent completions & 25% shorter reply time targets) is marked **Pending** until performed with real participants.
- Clearing app memory cannot erase text left on the OS clipboard, browser extensions, or external chat/email threads.

## License

MIT License — see [LICENSE](LICENSE).
