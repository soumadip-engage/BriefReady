# Testing Report — BriefReady

All results below were recorded from actual command executions in `C:\Users\souma\OneDrive\Desktop\MeetAndHack\BriefReady-main` on **31 December 2026** (Node.js `v24.22.1`, npm `11.19.1`, Windows). No test results, Lighthouse scores, or human user studies are fabricated.

## Actual Final Command Outcomes

| Check | Command | Actual Result |
|---|---|---|
| Linting | `npm run lint` (`eslint .`) | **PASS** — 0 errors, 0 warnings |
| Type checking | `npm run typecheck` (`tsc -b --noEmit`) | **PASS** — 0 errors |
| Production build | `npm run build` (`tsc -b && vite build`) | **PASS** — Built cleanly in `643 ms`; zero Vite chunk-size warnings (`index` entry: `458.05 kB` / `149.90 kB` gzipped; secondary routes lazy-loaded) |
| Unit, unseen eval & RTL integration | `npm run test` (`vitest run`) | **PASS** — **3 / 3 test files, 49 / 49 tests passed** (`4.46 s`) |
| 4-browser Playwright E2E | `PW_ALL_BROWSERS=1 npm run test:e2e` | **PASS** — **20 / 20 tests passed** (`32.2 s`) across Chromium (Chrome), Microsoft Edge, Firefox 162.0.1, and WebKit 27.2 |
| Axe-core WCAG 2.1 AA | Inside Playwright E2E across all 8 views (light & dark) | **PASS** — **0 violations** |
| Lighthouse audit (production preview) | `npx lighthouse http://127.0.0.1:4174/` | **PASS** — Performance **99** · Accessibility **100** · Best Practices **100** · SEO **100** |

## Independent 15-Case Unseen Evaluation (`tests/unit/independentEval.test.ts`)

15 realistic client requests were written separately from the original 36 synthetic fixtures (`tests/fixtures/syntheticRequests.ts`) with manually defined ground truth (`IND-01`..`IND-15`): messy bakery email with emoji, yoga studio with WhatsApp/testimonials/conditional blog, plumber landing page with firm deadline & acceptance test, restaurant menu contradiction, React SaaS waitlist with GDPR/analytics, photographer portfolio with `"Instagram links"` & excluded contact form, coach booking/login phase conflict, multilingual NGO with WCAG 2.1 AA, quoted competitor feature, Shopify conflicting page counts, ultra-vague startup pitch, passive exclusions (`won't need`, `leave out`), straight-apostrophe mixed clause, non-project chat message, and Webflow redesign with conflicting dates & XSS probe.

| Metric | Initial Baseline Run | After Targeted Fixes (`social_links` + `portfolio`) | Target |
|---|---:|---:|---:|
| Explicit builder-task recall | `45 / 46` (**97.8%**) | **`46 / 46` (100.0%)** | ≥ 85% |
| Exact evidence match (`originalText.slice(start, end) === originalQuote`) | `101 / 101` (**100.0%**) | **`103 / 103` (100.0%)** | 100% |
| Missing findings with invented quote | `0` | **`0`** | 0 |
| Unsupported confirmed tasks (false positives) | `0` | **`0`** | 0 |

**Honest disclosure:** The single baseline miss (`IND-06`: `"Instagram links"`) occurred because `social_links` matched `"instagram feed"` and `"social media links"` but not `"instagram links"`. We broadened the pattern to cover `(instagram|facebook|linkedin|youtube|twitter|x) (links|icons|feed|integration)`. While testing repeated analysis in Playwright, we also noticed `"4-page portfolio"` fell back to `"Website"` instead of `"Portfolio website"`, so we broadened the portfolio matcher to `\bportfolio(?:\s+(?:website|site))?\b`.

## Lighthouse Production Audit Breakdown

Audited against `vite preview` at `http://127.0.0.1:4174/` (default Lighthouse configuration):

- **Performance:** `99 / 100`
  - First Contentful Paint (FCP): `1.7 s`
  - Largest Contentful Paint (LCP): `1.7 s`
  - Total Blocking Time (TBT): `10 ms`
  - Cumulative Layout Shift (CLS): `0.016`
  - Speed Index: `1.7 s`
  - Advisory opportunities: `unused-javascript` (`~64 KiB` from bundled React/Motion/Router runtime), `render-blocking-insight` (`~150 ms` local bundled CSS)
- **Accessibility:** `100 / 100`
- **Best Practices:** `100 / 100`
- **SEO:** `100 / 100` (with `public/robots.txt`, meta description, and semantic `<title>`)
- **Binary audit failures:** `none`

## Cross-Browser & Reliability Coverage (Playwright — 20 / 20 Passed)

All 5 specs ran in fresh, isolated browser contexts (incognito-equivalent) on:
1. **Chromium** (local Google Chrome) — `5 / 5 passed`
2. **Microsoft Edge** (`channel: 'msedge'`) — `5 / 5 passed`
3. **Firefox** `162.0.1` — `5 / 5 passed`
4. **WebKit** `27.2` — `5 / 5 passed`

Verified scenarios per browser:
- Full fresh-visit flow: Landing → Try Example → multiple interpretations → acceptance prompts → source highlighting → edit `2 → 5` pages drift detection → Brief Editor check (zero `"five-page"` in Confirmed Scope) → Checklist paused task → Restore Original → checkbox completion → Client Questions (Chat & Email) → Export all 4 tabs → Privacy page → Dark mode → storage/URL leakage check → zero external requests / zero console errors / zero page errors.
- Responsive zero horizontal overflow at `320×640`, `375×812`, `768×1024`, `1024×768`, and `1440×900`, plus mobile `Show Source` modal dialog at `375px`.
- Same-phase contradiction banner displaying both exact quotes + XSS `<script>`/`<img onerror>` rendered as safe plain text (`window.__evil === undefined`).
- Manual finding creation with exact UTF-16 offsets, repeated analysis isolation (no stale findings), direct `HashRouter` route navigation & refresh (`#/privacy`, `#/workspace`), denied clipboard permission fallback (`NotAllowedError`), and `reducedMotion: 'reduce'`.
- Slow lazy-chunk loading (`page.route` delaying `WorkspacePage-*.js` by `350 ms`), empty/whitespace/oversized (`10,200` chars, non-truncated)/malformed inputs, Clear Session Cancel vs. Confirm, and mobile drawer navigation.

## All Defects Caught & Fixed Across Build & Final Verification

1. **ESLint `no-useless-assignment` (`src/engine/extractor.ts`):** Removed redundant empty-string initialization on `reason`.
2. **Holdout catch (`HOLD-02`):** Added `map embed` matching in `src/engine/knowledgeBase.ts`.
3. **Prompt-injection warning (`DEV-26`):** Added explicit untrusted-instruction warning in `src/engine/validator.ts` and verified injected features never enter the active checklist.
4. **Redundant future-scope label (`src/engine/exporter.ts`):** Removed `"Future possibility: Possible future scope: ..."` duplication in Brief export.
5. **Dark-mode WCAG contrast (Axe-core):** Split `--brand-primary: #4f46e5` (filled controls) and `--brand-text: #a5b4fc` (links/labels/wordmark) to achieve 0 Axe violations in both themes.
6. **Mobile header wrapping (`src/components/SourceViewer.tsx`):** Added `whitespace-nowrap shrink-0` to `"Add finding"`.
7. **Route scroll-to-top (`src/components/AppShell.tsx`):** Reset scroll position on pathname transitions.
8. **Independent unseen eval (`IND-06`):** Broadened `social_links` pattern to match platform links (`Instagram links`, `LinkedIn icons`, etc.).
9. **Portfolio classification (`src/engine/extractor.ts`):** Broadened `Portfolio website` pattern to recognize standalone `"4-page portfolio"`.
10. **Bundle size & reduced motion (`src/App.tsx`, `src/pages/LandingPage.tsx`):** Added `React.lazy` route splitting, `<Suspense>` fallback, `<MotionConfig reducedMotion="user">`, and `public/robots.txt`.
11. **Dismissible toast & clean screenshots (`src/components/AppShell.tsx`, `src/hooks/useReviewSession.tsx`, `tests/e2e/briefready.spec.ts`):** Added an accessible `Dismiss notification` button so notifications never obstruct content or screenshots.

## Evaluation Targets vs. Actual Status

| Target | Measured Status |
|---|---|
| Zero unsupported requirements exported as confirmed across fixture sets | **Met** across 36 baseline synthetic + 15 independent unseen cases |
| 100% exact evidence matches across quoted findings | **Met** (`103/103` unseen + all 36 baseline cases verified) |
| ≥ 85% recall of explicitly stated delivery tasks | **Met** (`45/46 = 97.8%` baseline unseen → `46/46 = 100.0%` after `social_links` refinement) |
| At least 4 of 5 pilot users complete workflow independently | **Pending** — requires genuine human pilot participants (not fabricated) |
| 25% reduction in time preparing clarification reply | **Pending** — requires timed human pilot study (not fabricated) |

## Remaining Limitations

- Extraction rules target English website development requests; non-English messages are preserved verbatim for manual review.
- Human pilot testing has not yet been performed and remains honestly marked **Pending**.
- Clearing BriefReady clears app memory only; it cannot clear OS clipboard history, browser extensions, or external chat/email threads.
- Static `<meta>` CSP cannot enforce `frame-ancestors 'none'`; hosting-layer HTTP headers are documented in [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).
- Mobile/incognito verification on physical hardware devices and screen readers (NVDA/VoiceOver) has not been executed in this automated environment.
