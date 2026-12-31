# Testing Report — BriefReady

All results below were recorded from actual command executions in `C:\Users\souma\OneDrive\Desktop\MeetAndHack\BriefReady-main` on **31 December 2026** (Node.js `v24.22.1`, npm `11.19.1`, Windows). Nothing is fabricated or claimed without running it.

## Actual Latest Command Outcomes (Post-Fixes)

| Check | Command | Actual Result |
|---|---|---|
| Combined check (lint, typecheck, Vitest, build) | `npm.cmd run check` | **PASS** — 0 ESLint errors/warnings, 0 TypeScript errors, **65 / 65 Vitest tests passed** (`4.21 s`), Vite built cleanly in `435 ms` (`index` entry: `464.02 kB` / `151.56 kB` gzipped, 0 chunk warnings) |
| 4-browser Playwright E2E + Axe WCAG 2.1 AA | `PW_ALL_BROWSERS=1 npm.cmd run test:e2e` | **PASS** — **20 / 20 tests passed** (`29.7 s`) across Chromium (Chrome), Microsoft Edge, Firefox `162.0.1`, and WebKit `27.2` |
| Lighthouse audit (`vite preview`) | Measured prior to this patch (on commit `b831851`) | Performance **99** · Accessibility **100** · Best Practices **100** · SEO **100** (`FCP 1.7s`, `LCP 1.7s`, `TBT 10ms`, `CLS 0.016`). *Not re-run after this targeted patch.* |

## Targeted TDD Fix Suite (`tests/unit/targetedFixes.test.ts` — 15 New Messages)

Each fix followed strict test-first order: write failing test → run Vitest and verify real failures → implement fix → re-run `npm run check` and `npm run test:e2e`.

### Pre-Fix Red-Phase Failures (Actual Run)

Command: `npx.cmd vitest run tests/unit/targetedFixes.test.ts` → **14 failed | 1 passed (15)**

| ID | Case | Pre-Fix Result | Post-Fix Result |
|---|---|---|---|
| `FIX1-01` | `"We do not need a blog, gallery or login"` | **FAIL** (`gallery` leaked into checklist) | **PASS** |
| `FIX1-02` | `"No blog, gallery or login"` | **FAIL** (`gallery` not excluded) | **PASS** |
| `FIX1-03` | `"without payments, booking, and newsletter"` | **FAIL** (`booking` not excluded) | **PASS** |
| `FIX1-04` | `"no blog but add a gallery"` | PASS (already reset at `but`) | **PASS** |
| `FIX1-05` | `"We don't need a blog, gallery or login"` | **FAIL** (`gallery` not excluded) | **PASS** |
| `FIX1-06` | `"We won't need live chat, blog, or payments, but we do want a contact form"` | **FAIL** (`blog` not excluded) | **PASS** |
| `FIX2-01` | `"in 10 days"` (duration deadline, no invented date, ask start date) | **FAIL** (not detected) | **PASS** |
| `FIX2-02` | `"within 2 weeks"` (duration deadline, no invented date, ask start date) | **FAIL** (not detected) | **PASS** |
| `FIX2-03` | `"in one month"` (word-number duration, ask start date) | **FAIL** (not detected) | **PASS** |
| `FIX3-01` | `"Build an Android app for attendance"` (missing decisions, questions & notice) | **FAIL** (no non-web notice or missing decisions) | **PASS** |
| `FIX3-02` | `"Develop a desktop software tool to track warehouse inventory offline"` | **FAIL** (no non-web notice or missing decisions) | **PASS** |
| `FIX4-01` | Possible password warning (never echoes secret) | **FAIL** (no warning) | **PASS** |
| `FIX4-02` | Possible API key warning (never echoes key) | **FAIL** (no warning) | **PASS** |
| `FIX4-03` | Luhn-valid card number warning (never echoes digits) | **FAIL** (no warning) | **PASS** |
| `FIX4-04` | Email address & phone number warning (never echoes raw values) | **FAIL** (no warning) | **PASS** |

Also added a React Testing Library workflow test in `tests/integration/workflow.test.tsx` (`6 / 6 passed`) verifying that `WorkspacePage` displays the non-echoing sensitive-data warning **before** clicking Analyze and clears it when the user redacts the input.

## Earlier Baseline & Unseen Evaluations (Still Passing in `npm run check`)

- **Baseline synthetic suite (`tests/unit/engine.test.ts` — 26 dev + 10 reserved holdout + 7 core/security):** `43 / 43 passed`
- **Independent 15-case unseen evaluation (`tests/unit/independentEval.test.ts`):**
  - Initial baseline run (earlier session): `45 / 46` (`97.8%`) task recall · `101 / 101` (`100.0%`) exact evidence match (`IND-06` missed `"Instagram links"`).
  - Latest run: **`46 / 46` (`100.0%`)** task recall · **`103 / 103` (`100.0%`)** exact evidence match · `0` invented quotes · `0` unsupported confirmed tasks.

## Cross-Browser Playwright E2E Breakdown (`20 / 20 Passed`)

- **Chromium (Google Chrome):** `5 / 5 passed`
- **Microsoft Edge (`channel: 'msedge'`):** `5 / 5 passed`
- **Firefox `162.0.1`:** `5 / 5 passed`
- **WebKit `27.2`:** `5 / 5 passed`

Covers full fresh-visit workflow, Axe-core WCAG 2.1 AA (`0` violations across 8 screens light & dark), all 4 export formats (Chat & Email for questions), zero overflow (`320–1440px`), mobile `Show Source` dialog (`375px`), conflict detection + XSS plain-text rendering, manual finding creation with exact UTF-16 offsets, repeated analysis isolation, direct hash navigation & reload, denied clipboard fallback, `reducedMotion: 'reduce'`, slow lazy-chunk loading (`350 ms`), invalid/oversized/malformed inputs, Clear Session cancel/confirm, zero external network requests, and zero storage/URL leakage.

## Evaluation Targets vs. Actual Status

| Target | Measured Status |
|---|---|
| Zero unsupported requirements exported as confirmed across fixture sets | **Met** across 36 baseline + 15 unseen + 15 targeted fix cases |
| 100% exact evidence matches across quoted findings | **Met** across all automated suites (`103/103` unseen + all baseline & negation cases) |
| ≥ 85% recall of explicitly stated delivery tasks | **Met** (`45/46 = 97.8%` initial unseen → `46/46 = 100.0%` post-fix) |
| At least 4 of 5 pilot users complete workflow independently | **Pending** — requires genuine human pilot participants |
| 25% reduction in time preparing clarification reply | **Pending** — requires timed human pilot study |

## Remaining Limitations & Honest Notes

- **Round 1 submitted file:** No Round 1 submission file has been added to `docs/` yet; `CHANGES_FROM_ROUND_1.md` maps against `../BriefReady-Round-1-Plan.pdf` until you place your submitted Round 1 file into `docs/`.
- **Live deployment URL:** GitHub Pages is not yet enabled on the repo (`has_pages=False` in our earlier API check); merge the feature branch to `main` and enable **Settings → Pages → Source: GitHub Actions**.
- **Lighthouse:** Scores (`99 / 100 / 100 / 100`) reflect the prior audit on `b831851` and were not re-run after adding `privacyCheck.ts` and the targeted engine fixes.
- **Human pilot, physical mobile hardware & screen reader passes:** Not yet executed.
- **Language scope:** Extraction rules target English requests; non-English requests are preserved verbatim for manual review.
- **CSP framing header:** Static `<meta>` CSP cannot enforce `frame-ancestors 'none'`; configure HTTP headers at the hosting layer where supported.
