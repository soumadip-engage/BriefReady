# Changes From Round 1

> **Input-file status (31 December 2026):** No Round 1 submission file has been placed inside `docs/` yet (currently `docs/` contains only `screenshots/` and `BriefReady_Final_Submission.pdf`). This checklist therefore maps every promised item found in the existing 6-page Round 1 Plan in the parent directory (`../BriefReady-Round-1-Plan.pdf`, 29 Dec 2026) honestly as **Done**, **Partial**, or **Not done**. Once you place the exact submitted Round 1 file into `docs/`, re-run the comparison against that file and update any rows that differ.

## Promised Round 1 Feature Checklist

| # | Promised Round 1 Item | Status | Evidence / Honest Notes |
|---|---|---|---|
| 1 | Single pasted client message, 10,000 UTF-16 limit without silent truncation | **Done** | `src/engine/validator.ts` + `src/pages/WorkspacePage.tsx`; tested on empty, whitespace, and 10,200-char oversized inputs |
| 2 | Core 3-label taxonomy: `Confirmed`, `Unclear`, `Missing` (proposals never a 4th label) | **Done** | `src/types/brief.ts`, `src/components/StatusBadge.tsx`; `PendingEditAnnotation` is kept separate |
| 3 | Separate attributes for owner, phase, and inclusion/exclusion | **Done** | `Finding.owner`, `Finding.phase`, `Finding.inclusion` |
| 4 | Immutable source visible beside review (desktop) + **Show Source** control (mobile) | **Done** | Sticky `SourceViewer` + accessible mobile modal dialog; tested at 375px |
| 5 | Exact UTF-16 evidence range check (`originalText.slice(start, end) === originalQuote`) | **Done** | `src/engine/evidenceVerifier.ts`; `103/103` unseen + all baseline & 15 regression cases verified |
| 6 | **Innovation 1:** Keep exclusions, future ideas, and conflicts out of launch scope | **Done** | Fixed full list negation (`No blog, gallery or login`, `We do not need a blog, gallery or login`, `without X, Y and Z`, contractions, `but` reset), future-phase separation, same-phase conflicts showing both quotes |
| 7 | **Innovation 2:** Recheck commitments after every edit (`2 → 5` pages, Restore / Ask Client) | **Done** | Pauses task, flags `+3 additional pages`, blocks confirmed export, offers **Restore Original** and **Ask Client** |
| 8 | **Innovation 3:** Ask what proves work is done; suppress duplicate if already stated | **Done** | Acceptance prompt lists + suppression when client specifies an explicit acceptance test |
| 9 | Missing decisions with `null` quote and `"To be confirmed."` (including non-website fallback) | **Done** | General missing decisions & questions added for non-website projects (e.g., Android/desktop apps) + scope notice recommending manual review |
| 10 | Ambiguous dates & durations preserved verbatim without inventing calendar dates | **Done** | Preferred/weekday dates and durations (`in 10 days`, `within 2 weeks`, `in one month`) preserved verbatim and prompt for start date |
| 11 | Editable brief, confirmed-only checklist, prioritized questions (top 5 default, edit/reorder), and 4 copy outputs incl. Annotated Draft | **Done** | Synchronized in-memory `useReviewSession`; manual copy only; clipboard-denied fallback tested |
| 12 | Manual passage highlighting to add missed findings & non-destructive dismiss/restore | **Done** | `SourceViewer` selection/offset form + `FindingCard` dismiss/restore |
| 13 | Privacy: local-only, no backend/API keys, in-memory only, self-hosted fonts, strict meta CSP, sensitive-data warning | **Done** | `src/utils/privacyCheck.ts` warns locally before & after analysis on password/API key/card/email/phone without echoing values; zero external requests |
| 14 | Hosting-layer HTTP security header (`frame-ancestors 'none'`) | **Partial** | Meta CSP protects scripts/connections/objects/forms; `frame-ancestors 'none'` requires hosting-layer HTTP headers (not configurable inside static `<meta>` tags on GitHub Pages) |
| 15 | 30+ synthetic evaluation requests (including 10 reserved unseen) | **Done** | 36 baseline (`DEV-01..26`, `HOLD-01..10`) + 15 independent unseen (`IND-01..15`) + 15 targeted fix cases (`FIX1..FIX4`) |
| 16 | Automated WCAG 2.2 AA & 200% zoom + screen-reader verification | **Partial** | Axe-core WCAG 2.1 AA returned 0 violations across all 8 views (light & dark) and Lighthouse Accessibility scored 100; manual NVDA/VoiceOver screen-reader and physical-device 200% zoom checks are not yet executed |
| 17 | Cross-browser E2E testing | **Done** | Chromium (Chrome), Microsoft Edge, Firefox 162.0.1, and WebKit 27.2 all verified (`20/20` passed prior to latest fixes; re-run recorded in `TESTING_REPORT.md`) |
| 18 | Human pilot study (4/5 independent completions & 25% faster reply prep) | **Not done** | Honestly pending genuine external human participants; no results fabricated |
| 19 | Public live URL verification in incognito desktop & mobile browser | **Not done** | Feature branch `feat/briefready-reconciled` is pushed with passing CI; GitHub Pages (`has_pages=False`) requires merging to `main` and enabling **Settings → Pages → Source: GitHub Actions** |

## Additions Beyond the 6-Page Round 1 Plan

- Multiple-interpretation option cards for ambiguous catalog features (booking, menu, payments, contact form, blog, newsletter, user accounts, search, live chat).
- Dark mode theme with WCAG 2.1 AA contrast (`--brand-primary: #4f46e5` / `--brand-text: #a5b4fc`).
- Chat vs. Email question preview switcher and 4 quick sample scenarios in Workspace.
- `React.lazy` route code splitting, `<MotionConfig reducedMotion="user">`, dismissible toast notifications, and `public/robots.txt`.
- GitHub Actions CI (`.github/workflows/ci.yml`) and Pages deployment (`.github/workflows/deploy.yml`).
- Out-of-scope items (login accounts, cloud database, chatbot, payments/Razorpay, auto-sending emails, automatic estimates, contracts, file imports) remain intentionally excluded from the MVP.
