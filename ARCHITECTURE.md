# BriefReady — Technical Architecture

BriefReady is a client-side, deterministic React + TypeScript application organized around a single in-memory source of truth and a pure, UI-independent analysis engine.

## End-to-End Data Flow

```mermaid
flowchart TD
  A["Raw Client Request (immutable string, <= 10,000 UTF-16 units)"] --> B["Input Validator (empty / whitespace / oversized, no truncation)"]
  B --> C["UTF-16 Offset Segmenter (emoji, CRLF, lists, abbreviations)"]
  C --> D["Candidate Extractor (type, pages, features, NFRs, constraints, dates, approval)"]
  D --> E["Context Analyzer (local negation, uncertainty, conditionals, phase, ownership)"]
  E --> F["Conflict & Missing-Decision Detector (same-phase holds + null quotes for gaps)"]
  F --> G["Evidence Verifier (originalText.slice(start, end) === originalQuote)"]
  G --> H["In-Memory ReviewSession (React Context — single source of truth)"]
  H --> I["Review Dashboard & SourceViewer"]
  H --> J["Editable Project Brief"]
  H --> K["Confirmed-Only Deliverables Checklist"]
  H --> L["Prioritized Client Questions (Chat / Email)"]
  I & J & K & L --> M["Continuous Edit Verification (PendingEditAnnotation)"]
  M --> N["Pre-Export Re-Verification -> Exact Preview & Clipboard Copy"]
```

## Optional paths in version 3.0

| Entry point | Processing and boundary |
|---|---|
| Studio | `src/studio/plan.ts` compares selected reply lines using a preview analysis. The user must apply a change. The scope map and readiness checks read the reviewed findings. |
| BriefBuddy | `src/studio/assistant.ts` provides local guidance. Optional inference uses a browser model or a user-selected GGUF file through `device.html`, wllama and WebAssembly. Model replies do not edit confirmed scope automatically. |
| Research | `src/studio/Research.tsx` validates and presents keywords for approval. `public/discovery.html` and `public/discovery.js` call GitHub or English Wikipedia. Result snippets are reference material. |
| Authentication | `src/main.tsx` routes email and OAuth callbacks to the account screen. `src/cloud/client.ts` handles PKCE, token verification and per-tab storage. Temporary verifier data can cross tabs for one hour. |
| Persistence | `src/cloud/Dashboard.tsx` manages explicit saves and optional autosave. Postgres row-level policies limit access to the active owner. A version check prevents stale writes. History stores up to ten previous versions. |
| Administration | The database function `br_manage` checks session and role before returning aggregate statistics and account metadata or changing storage access. `br_erase` handles account deletion. See [migration](supabase/migrations/20270101152002_briefready_cloud.sql) and [setup](docs/CLOUD.md). |

## Why the bakery request failed

The catalogue previously mapped online ordering to checkout. One recognised exclusion also suppressed the fallback for its entire clause. The extractor now distinguishes ordering from payment and checks short unmatched list items individually. Each fallback quote includes the governing negative phrase. Dates and affirmative instructions stop the fallback. Unknown vocabulary still needs human review.

## Module Layout

| Directory / File | Responsibility |
|---|---|
| `src/engine/validator.ts` | Input bounds (1–10,000 chars), quality classification (`valid`, `short`, `irrelevant`, `malformed`), and untrusted-instruction warning detection |
| `src/engine/segmenter.ts` | Sentence & clause segmentation storing exact UTF-16 `[start, end)` offsets safe for emojis/surrogate pairs, CRLF newlines, curly quotes, lists, and abbreviations |
| `src/engine/knowledgeBase.ts` | Feature catalog, multiple interpretation options (Innovation 1), acceptance criteria prompts (Innovation 3), vague qualifiers, page keywords, and number words |
| `src/engine/contextAnalyzer.ts` | Local negation, false-positive negation guards (`not only`, `don't hesitate`), uncertainty, conditionals, phase detection, client/builder ownership, and quoted examples |
| `src/engine/extractor.ts` | Structured extraction of project type, page counts, named pages, features, NFRs, technical constraints, exclusions, client content, budget, timeline precision, approval, and acceptance |
| `src/engine/conflictAndGapDetector.ts` | Same-phase contradiction detection (features, page counts, delivery dates, budget) and missing-decision generation with `null` quote/offset enforcement |
| `src/engine/evidenceVerifier.ts` | Immutable offset verifier, `parsePageCount`, continuous edit drift detector (Innovation 2), `restoreFindingOriginal`, and export/checklist eligibility guards |
| `src/engine/questionGenerator.ts` | Prioritized, deduplicated question generation (High/Medium/Low), suppression for exclusions and answered acceptance tests, default top-5 selection |
| `src/engine/exporter.ts` | Re-verifies every finding immediately before generating Complete Brief, Checklist, Questions (Chat/Email), and Annotated Draft |
| `src/engine/analyze.ts` | 10-stage pipeline orchestrator, `computeReviewStats`, and `createManualFinding` |
| `src/hooks/useReviewSession.tsx` | Single in-memory source of truth synchronizing all screens; increments `sourceRevision` on every new request |
| `src/hooks/useTheme.ts` | Light/dark theme state (the saved preference contains no client request) |
| `src/App.tsx` | Route-level `React.lazy` code splitting + `<Suspense>` fallback + `<MotionConfig reducedMotion="user">` + `HashRouter` |
| `src/components/` | Reusable accessible UI (`Logo`, `AppShell`, `SourceViewer`, `FindingCard`, `StatusBadge`, `EmptyAnalysisState`) |
| `src/pages/` | Connected screens (`LandingPage`, `WorkspacePage`, `ReviewPage`, `BriefPage`, `ChecklistPage`, `QuestionsPage`, `ExportPage`, `PrivacyPage`) |
| `tests/unit/` | 36 baseline synthetic cases (26 dev + 10 holdout) + 15 previously evaluated regression cases + innovation & security tests |
| `tests/integration/` | React Testing Library end-to-end component workflows |
| `tests/e2e/` | Playwright 4-browser suite (Chromium, Edge, Firefox, WebKit), Axe-core selected WCAG rule checks, privacy/network checks, slow loading, responsive checks (320–1440px), screenshot capture |

## Core Evidence Model (`src/types/brief.ts`)

Every `Finding` stores:
- `id`, `sourceRevision`, `category`, `title`, `featureKey?`
- `originalQuote` (`string | null`), `sourceStart` (`number | null`), `sourceEnd` (`number | null`)
- `originalValue`, `currentValue`
- `status`: `'confirmed' | 'unclear' | 'missing'` (core taxonomy — never overwritten by proposals)
- `owner`: `'builder' | 'client' | 'shared' | 'tbd'`
- `phase`: `'initial' | 'future' | 'unspecified'`
- `inclusion`: `'included' | 'excluded' | 'conditional' | 'optional' | 'tbd'`
- `isDeliverable`, `completed` (completion never alters status)
- `pendingEdit`: optional `PendingEditAnnotation` for Innovation 2
- `evidenceCheck`: `'verified' | 'mismatch' | 'missing_source' | 'not_applicable'`
- `interpretations?`, `acceptanceSuggestions?`, `hasAgreedAcceptance?`, `isHeldForConflict?`, `conflictGroupId?`, `secondarySpans?`, `isManual?`, `dismissed?`

## Eligibility Guardrails

A finding is eligible for **Confirmed Export** (`isEligibleForConfirmedExport`) only when ALL hold:
1. `!finding.dismissed`
2. `finding.status === 'confirmed'`
3. `finding.pendingEdit === null`
4. `!finding.isHeldForConflict`
5. `verifyFindingEvidence(originalText, finding) === 'verified'`

A finding is eligible for the **Deliverables Checklist** (`isEligibleChecklistTask`) only when it passes Confirmed Export AND `isDeliverable === true`, `inclusion === 'included'`, `owner` is `'builder'` or `'shared'`, and `phase !== 'future'`.

## Performance, Routing & Deployment

- **Code splitting** loads secondary screens and optional tools on demand. Local font files avoid font CDN requests.
- **Routing** uses HashRouter and the relative Vite base. GitHub Pages needs no server rewrite for a hash route. Request text stays out of URLs.
- **Deployment** uses Node 22 in GitHub Actions. The verification workflow runs lint, type checking, Vitest, production browser checks and Lighthouse. The Pages workflow publishes `dist` after verification on main.
- **Configuration** uses the public values in `src/cloud/config.ts` and the CSP in `index.html`. Guest analysis needs no environment variables. See [data boundaries](PRIVACY_AND_SECURITY.md).
