# BriefReady — Technical Architecture

BriefReady is a client-side, deterministic React + TypeScript application organized around a single in-memory source of truth and a pure, UI-independent analysis engine.

## End-to-End Data Flow

```text
Client request (immutable string, max 10,000 chars)
  → Input validation (empty / whitespace / oversized, zero truncation)
  → Verbatim preservation + UTF-16 offset segmentation
  → Candidate requirement extraction (types, pages, features, constraints, ownership, dates, approval, acceptance)
  → Context checking (local negation, uncertainty, conditionals, future phase, quoted examples)
  → Conflict & missing-decision detection (same-phase contradictions vs cross-phase safety)
  → Evidence verification (exact slice check: originalText.slice(start, end) === originalQuote)
  → Single shared in-memory ReviewSession state (React Context)
  → Synchronized views: Review Dashboard, Brief Editor, Deliverables Checklist, Client Questions
  → Continuous edit verification (unsupported drift pauses tasks & preserves original)
  → Pre-export verification → Exact preview & clipboard copy (with manual fallback)
```

## Module Layout

| Directory | Responsibility |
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
| `src/hooks/useTheme.ts` | Light/dark theme state (only theme preference uses `localStorage`; never client request data) |
| `src/components/` | Reusable accessible UI (`Logo`, `AppShell`, `SourceViewer`, `FindingCard`, `StatusBadge`, `EmptyAnalysisState`) |
| `src/pages/` | Connected screens (`LandingPage`, `WorkspacePage`, `ReviewPage`, `BriefPage`, `ChecklistPage`, `QuestionsPage`, `ExportPage`, `PrivacyPage`) |
| `tests/unit/` | 36 synthetic cases (26 dev + 10 holdout) + core innovation & security tests |
| `tests/integration/` | React Testing Library end-to-end component workflows |
| `tests/e2e/` | Playwright browser tests, Axe-core WCAG 2.1 AA audits, privacy/network checks, responsive checks (320–1440px), screenshot capture |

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

## Routing & Deployment

- Uses `HashRouter` so routes (`#/`, `#/workspace`, `#/review`, `#/brief`, `#/checklist`, `#/questions`, `#/export`, `#/privacy`) work cleanly on static GitHub Pages subpath hosting without server rewrites or placing request text in URLs.
- Vite builds with `base: './'` for portable relative asset paths.
- Inter and Manrope variable fonts are self-hosted via `@fontsource-variable/*` inside `dist/assets/`.
