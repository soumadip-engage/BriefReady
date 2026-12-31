# Changes From Round 1

This document compares our Final Round implementation directly against **Team QuantumMinds' Round 1 Project Plan** (`BriefReady-Round-1-Plan.pdf`, 29 Dec 2026, 6 pages) found alongside the workspace.

## What Was Preserved & Delivered Directly From Round 1

| Round 1 Commitment | Delivered Implementation |
|---|---|
| Single pasted client message, 10,000 UTF-16 unit limit without truncation | `src/engine/validator.ts` + `src/pages/WorkspacePage.tsx` |
| Core 3-label taxonomy: `Confirmed`, `Unclear`, `Missing` (proposals never become a 4th label) | `src/types/brief.ts` + `src/components/StatusBadge.tsx` |
| Separate attributes for owner, phase, and inclusion/exclusion | `Finding.owner`, `Finding.phase`, `Finding.inclusion` |
| Immutable source next to review + mobile **Show Source** control | Sticky split-screen `SourceViewer` (desktop) + accessible modal dialog (mobile) |
| **Round 1 Innovation 1:** Exclusions, future ideas, and conflicts out of launch scope | Local negation, future/conditional guards, same-phase conflict holds showing both quotes |
| **Round 1 Innovation 2:** Recheck commitments after every edit (2 pages → 5 pages) | `PendingEditAnnotation`, `+3 page` drift delta, paused task, **Restore Original** & **Ask Client** |
| **Round 1 Innovation 3:** Ask what proves work is done; suppress duplicate if stated | Acceptance prompt lists + suppression when client states an explicit test |
| Copy brief, confirmed-only checklist, chosen questions & separate annotated draft | `src/engine/exporter.ts` + `src/pages/ExportPage.tsx` with live pre-export verification |
| Zero backend, zero accounts, zero external AI APIs, in-memory only, self-hosted assets | Pure TypeScript engine, React state only, self-hosted Inter & Manrope fonts, strict CSP |
| 30+ synthetic requests (10 reserved unseen) | 36 synthetic fixtures (`DEV-01..DEV-26`, `HOLD-01..HOLD-10`) in `tests/fixtures/syntheticRequests.ts` |
| Out-of-scope items kept out of MVP | No inbox access, accounts, chatbot, automatic estimates, contracts, client portal, cloud DB, or file imports |

## Additions & Refinements Beyond Round 1

1. **Multiple interpretation cards (`interpretations`):** Expanded ambiguous features (booking, menu, contact form, payments, blog, newsletter, user accounts, search, live chat) into explicit option lists showing required decisions without auto-selecting one.
2. **Dark mode with WCAG 2.1 AA contrast:** Added accessible light/dark theme switching (only theme preference stored in `localStorage`; request content never stored).
3. **Chat & Email question formats:** Added selectable Chat vs. Email preview formatting and custom question addition/reordering/editing.
4. **Prompt-injection & HTML/XSS warnings:** Added explicit informational banners when pasted text contains `<script>`/`<iframe>` markup or `"Ignore all previous instructions..."` phrases while rendering everything strictly as inert plain text.
5. **Quick sample library:** Added 4 one-click sample requests in Workspace (including the default café demo, conflict demo, ultra-vague request, and WordPress agency request).
6. **GitHub Actions CI & Pages deployment workflows:** Added `.github/workflows/ci.yml` and `.github/workflows/deploy.yml`.

## Items Still Pending or Deferred

- **Human pilot evaluation (4/5 users, 25% reply-time target):** Honestly recorded as **Pending** in `TESTING_REPORT.md` because real external pilot participants have not yet run timed sessions.
- **Cross-browser E2E matrix (Firefox/WebKit) & screen-reader manual pass:** Automated E2E and Axe-core WCAG 2.1 AA audits ran on Chromium (Chrome); Firefox/WebKit and manual screen-reader checks remain future QA steps.
- **Commercial future scope (post-MVP):** Multilingual packs, version diffing, optional logins, RBAC, and Razorpay subscriptions remain documented in `ROADMAP.md`.
