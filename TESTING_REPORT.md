# BriefReady 3.0 · Submission checks · 2 January 2027

[Live app](https://soumadip-engage.github.io/BriefReady/) · [Dashboard CI](https://github.com/soumadip-engage/BriefReady/actions/runs/53160295213)

## Dark theme and submission update

- Lint, type checking, the production build and 74 unit and integration tests passed. All 17 local Chromium scenarios passed on rerun, including layout checks from 320 to 1440 px.
- The new dark-mode test first exposed a missing pressed state on the Review summary buttons. After that fix, its Questions selector matched two links. The corrected test targets the navigation link and checks the draft after switching back to light mode.
- Axe reported no colour contrast violations on the sampled dark landing, review, questions, brief, checklist, export, workspace and sign-in screens. Automated tests cover selected states only.
- Supabase reported Google, GitHub and email enabled. The verified owner account had a Google identity and administrator access. The owner reported GitHub sign-in and testing password recovery. The two-tab test uses simulated auth responses. The latest pass did not complete an external OAuth consent flow or verify mailbox delivery.
- [Release CI](https://github.com/soumadip-engage/BriefReady/actions/workflows/ci.yml) runs Chromium, Edge, Firefox and WebKit. [Previous recovery release](https://github.com/soumadip-engage/BriefReady/actions/runs/53215610926) passed all six jobs.

## Earlier dashboard and recovery checks

- Dashboard release 6164752 passed 15 checks per browser on Chrome's Chromium engine, Edge, Firefox and WebKit. Edge initially failed to install and passed on retry.
- The deployed Chromium retest passed five workflows including all 15 sample messages, editing, questions, clipboard, redaction and responsive checks. The first local browser launcher was unavailable. Retested using the bundled Chromium executable.
- The registration provider reports GitHub and email enabled. The owner confirmed GitHub login. Google was disabled at that earlier inspection. Mailbox delivery and live password recovery still need independent verification.
- A new two-tab password recovery test initially failed. After the fix it passed using simulated auth responses. Only the PKCE verifier data is shared across tabs. The authenticated session remains tab-specific.
- npm run check passed with 74 tests, lint, typecheck and production build. See GitHub Actions for the full submission revision browser matrix.
- Two local Chromium checks timed out during a concurrent run (responsive layout and reset). Both passed on a serial rerun after routing callback URLs before the lazy account module loads.
- No human pilot outcomes were recorded. Earlier results below are historical.

# BriefReady 2.0 release verification · 1 January 2027

[Live application](https://soumadip-engage.github.io/BriefReady/) · [Design PR](https://github.com/soumadip-engage/BriefReady/pull/7) · [Amber release](https://github.com/soumadip-engage/BriefReady/pull/8) · [Browser checks](https://github.com/soumadip-engage/BriefReady/actions/runs/53125081273) · [Deployment](https://github.com/soumadip-engage/BriefReady/actions/runs/53125538191)

## Results

74 unit and integration tests passed. All 52 browser checks passed across Chromium, Edge, Firefox and WebKit.

All 15 live Chromium checks passed, including a batch of 15 client messages. GitHub and Wikipedia returned results. A separately loaded SmolLM2 model generated a reply, though its advice was generic.

Lighthouse performance reached 97 on the deployed revision, versus 75 on the PR and 84 on the branch. All three scored 100 for accessibility and best practices, 91 for SEO and zero layout shift.

[Deployed revision](https://github.com/soumadip-engage/BriefReady/actions/runs/53125538193), [PR audit](https://github.com/soumadip-engage/BriefReady/actions/runs/53125081273) and [branch audit](https://github.com/soumadip-engage/BriefReady/actions/runs/53125077945) are simulated lab runs on GitHub. Do not interpret them as observed visitor speed. Axe scans apply to the tested states. A manual screen reader review remains open.

## Reproduction and scope

Use Node 22, npm ci, npm run check and npm run test:e2e. The CI matrix runs the same 13 cases separately in Chromium, Edge, Firefox and WebKit. It covers input validation, evidence drift, paused work, exclusions and conflicts, export, clipboard fallback, clearing the session, keyboard navigation, responsive layouts, reduced motion and selected accessibility checks. Device AI and research responses in the suite are controlled fixtures.

### Live walkthrough · 1 January 2027

The deployed entry script was index-BxdYvboa.js and the stylesheet was index-BkzkltVU.css. They matched the build log of the deployed revision 9665554. The live Chromium run used the repository tests with the Pages path, network proxy settings and longer network waits. The two additional checks were an amber scroll and reduced-motion check and the message batch below. These are separate from the four-browser CI totals.

| # | Fictional input | Check | Tasks |
|---|---|---|---|
|1|Build a 3-page website with a gallery.|Page count and gallery|2|
|2|No blog, gallery or login.|Three exclusions|0|
|3|Build a website without login, payments and blog.|Three exclusions|0|
|4|No blog but add a gallery.|One exclusion and a gallery|1|
|5|We don't need login or payments.|Two exclusions|0|
|6|Build a website in 10 days.|Relative deadline and start date question|0|
|7|Complete my website within 2 weeks.|Relative deadline and start date question|0|
|8|Deliver my website in one month.|Relative deadline and start date question|0|
|9|Maybe add booking later.|Future possibility|0|
|10|I will provide all photos and content.|Client responsibility|0|
|11|Build a website with online booking.|Booking interpretations|1|
|12|I need a beautiful website ASAP.|Ambiguous urgency|0|
|13|Build an Android attendance app.|Manual review, features, users, budget, acceptance and timing|0|
|14|My email is demo@example.com.|Sensitive information warning before analysis|0|
|15|Add a blog. Actually, no blog is required.|Contradiction|0|

The real local guide identified missing budget, launch timing and approval details for the café. The brief outline moved focus to section eight. Separate consent-based searches returned GitHub repositories for “medicine reminder” and English Wikipedia articles for “project management”. The blueprint printed to a two-page browser PDF. These checks do not certify search quality or coverage.

The live site loaded the separately downloaded SmolLM2 360M Instruct Q4_K_M model with the SHA-256 recorded in README. For an attendance MVP it generated a device AI reply about dates and scheduling. The advice was generic and requires review. Built-in browser AI reported downloadable and was simulated separately in adapter tests. No built-in browser model download was tested.

The main page's content policy blocked a direct fetch. The marker test checked console, outgoing requests, storage, cookies and URL for a fictional email. This is a bounded regression check. Search providers can retain submitted keywords and network metadata. A browser download, copied text or saved document can outlive the active session.


## Corrections during the redesign

- The compact menu label and reduced-motion controls failed initial checks. The visible label now matches the accessible name. Motion controls respond to the current media query.
- A style shared with the hero covered blueprint controls. Restricting it to the prism restored the download and tour.
- The first amber run passed 11 of 13 local checks. Replay missed the first step while the section moved, and End tour detached during a rebuild. Animation now targets the explanatory text. With a stable production build the complete local rerun passed 13 of 13.
- Earlier overlapping local jobs had two integration timeouts. The isolated rerun and final hosted checks passed.

- Firefox reported pointer interception on the moving cube. The artwork now moves independently of its controls and scales to fit short displays. The targeted Firefox test passed after this change.

## Evidence limits

Manual team signoff, the five-person paired pilot and presentation remain separate. No savings percentage or universal accuracy is inferred from the fixture set. The original results below describe historical builds.

---

## Historical BriefReady release verification · 1 January 2027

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

- Firefox reported pointer interception on the moving cube. The artwork now moves independently of its controls and scales to fit short displays. The targeted Firefox test passed after this change.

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
