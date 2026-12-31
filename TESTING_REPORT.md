# BriefReady release verification · 1 January 2027

## Final application verification · 06f3c58

- [PR checks](https://github.com/soumadip-engage/BriefReady/actions/runs/53029696687) and [push checks](https://github.com/soumadip-engage/BriefReady/actions/runs/53029688718) passed. Lint, types and production build succeeded. Vitest passed 68/68. Each run passed 8/8 per browser across Chromium, Firefox, WebKit and Edge, 32/32 total. No failed or skipped tests.
- Mobile Lighthouse 13.9.1 performance was 69 on PR, 71 on push and 98 locally on the production preview. Accessibility 100, best practices 100, SEO 91 and CLS 0 on all three. The workflow records scores without enforcing thresholds. Performance 90+ is not consistently met. Compare repeated runs on identical hardware before making a performance claim.
- The local audit used Chromium 158 with 160 ms total blocking time and 1.9 s largest contentful paint. The remote runs use GitHub-hosted Linux runners. These lab results do not establish live-site performance.

## Keyboard navigation follow-up

Both new tests failed on Chromium before the fix. HashRouter consumed local fragment links instead of focusing the workspace or landing sections. The app now keeps the URL stable, moves focus to the target and clears the sticky header. All six targeted checks passed locally across Chromium, Firefox and WebKit. The final bundle is 383.88 kB (120.26 kB gzip). The four-project matrix now includes two extra checks per browser.

## Earlier optimization benchmark

Candidate `14fb5d8` combines the merged fixes with `4ac7d35`. [CI evidence](https://github.com/soumadip-engage/BriefReady/actions/runs/53029039081). Linux, Node 24.24.0 and npm 11.21.3 locally. CI verifies the app on Node 22.

| Check | Result |
|---|---|
| npm ci and npm run check | 68 passed, 0 failed, 0 skipped across five files. Lint, types and Vite passed. Main JS fell from 505.36 to 383.62 kB (120.16 kB gzip) by splitting Motion into workspace chunks, using transform-only landing effects and loading Lenis separately on fine pointers. |
| Independent evaluation | 46/46 expected task matches, 103/103 exact quotes, no invented missing evidence and no forbidden task matches. Frozen expectations unchanged. This checks named exclusions, not every possible false positive. |
| Browser projects | Local 18/18 passed on Chromium, Firefox and WebKit. GitHub Actions passed 24/24 across Chromium, Edge, Firefox and WebKit with no failures or skips. Six tests per project, including production privacy and selected Axe WCAG 2.2 AA rules. See linked jobs for browser-level results. |
| Lighthouse 13.9.1 | GitHub performance 97, accessibility 100, CLS 0. Local final performance 99. An earlier concurrent run scored 58 and an earlier isolated run 75. Environment and load affect timings. Keep the connection policy even when the SEO audit cannot fetch robots.txt. |

## Failure and retest log

1. Two new integration checks failed on stale five-page proposals and dismissed questions. The session now removes invalid change requests, suppresses dismissed questions and restores edited text on undo. Both passed.
2. A third failing check found the style question at position six before approval at position eight. Style now sorts last. The test passed.
3. A same-origin fetch succeeded in the production preview. A new test now verifies rejection and checks a synthetic marker in network, console, storage, cookies and URL. The browser test passed.
4. Initial local runs hit blocked Chromium downloads, GTK dependency checks and Firefox timeouts. The local suite used Chromium 158 via CHROMIUM_PATH and headless WPE WebKit. Firefox passed after waiting for the rendered page before measuring overflow. WebKit showed a stale hero panel. The final implementation replaces outgoing panels immediately and retains the original five-second hero assertion. A separate WebKit run reported contrast as low as 3.93 during a fade. The hero now moves without reducing opacity.
5. The [main deployment](https://github.com/soumadip-engage/BriefReady/actions/runs/53027305951) failed at Configure Pages with a site lookup error. Enable GitHub Actions in repository Pages settings before deployment. Verify the public URL and privacy behavior independently.

## Evidence limits

The five-person pilot, manual assistive technology pass and live demo remain pending. The local suite uses synthetic data. No measured time-saving claim is made.

## Historical Antigravity report · 31 December 2026 · Windows

The following original results describe the earlier branch only.
 (Post-Fixes)

| Check | Command | Actual Result |
|---|---|---|
| Combined check (`feat/premium-ui`) | `npm.cmd run check` | **PASS** — 0 ESLint errors/warnings, 0 TypeScript errors, **65 / 65 Vitest tests passed** (`5.47 s`), Vite built cleanly in `535 ms` (`index` entry: `505.36 kB` / `163.39 kB` gzipped; Vite emits a `> 500 kB` chunk-size advisory after adding Lenis + hero animation components) |
| 4-browser Playwright E2E + Axe WCAG 2.1 AA (`feat/premium-ui`) | `PW_ALL_BROWSERS=1 npm.cmd run test:e2e` | **PASS** — **20 / 20 tests passed** (`45.4 s`) across Chromium (Chrome), Microsoft Edge, Firefox `162.0.1`, and WebKit `27.2` (includes step-by-step Hero `Replay` + step tabs and Workspace/Landing/Review overflow at `320–1440px`) |
| Lighthouse audit (`feat/premium-ui`, `vite preview`) | `npx lighthouse http://127.0.0.1:4175/` | **PASS** — Performance **94** · Accessibility **100** · Best Practices **100** · SEO **100** (`FCP 0.8s`, `LCP 2.2s`, `TBT 80ms`, `CLS 0.128`, `SI 1.2s`; target `Perf 90+`, `A11y 100` met) |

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
- **Lighthouse CLS & chunk size:** `feat/premium-ui` scored Performance `94` / Accessibility `100` / Best Practices `100` / SEO `100`. Mobile `CLS` was `0.128` (associated with the hero card bounding box settling after webfont load), and `index` JS slightly crossed Vite's `500 kB` advisory (`505.36 kB` minified, `163.39 kB` gzipped) because Lenis and the hero transformation live in the entry chunk.
- **Human pilot, physical mobile hardware & screen reader passes:** Not yet executed.
- **Language scope:** Extraction rules target English requests; non-English requests are preserved verbatim for manual review.
- **CSP framing header:** Static `<meta>` CSP cannot enforce `frame-ancestors 'none'`; configure HTTP headers at the hosting layer where supported.
