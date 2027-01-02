# BriefReady 3.0 verification · 2 January 2027

[Production website](https://soumadip-engage.github.io/BriefReady/) · [Engine revision 2423815](https://github.com/soumadip-engage/BriefReady/commit/24238159e803f9dc911dcddd352f3b8026240928) · [Build and browser checks](https://github.com/soumadip-engage/BriefReady/actions/runs/53223576893) · [Current CI](https://github.com/soumadip-engage/BriefReady/actions/workflows/ci.yml)

## Release evidence

| Check | Result | Scope |
|---|---|---|
| npm run check | Passed | ESLint, TypeScript, 83 Vitest tests across seven files, Vite production build |
| Local production preview | 18 of 18 passed | Chromium, two workers, including the new repeat-analysis case |
| GitHub Actions browser matrix | 72 of 72 passed, 18 per browser | Chromium, Edge, Firefox and WebKit. These are the same scenarios on four targets. The linked run is the record of each result. |
| Previously labelled evaluation | 46 of 46 expected tasks, 104 of 104 exact source quotes, zero listed forbidden active tasks | 15 cases in tests/unit/independentEval.test.ts. The suite checks listed tasks and exact string matches. It cannot establish the meaning of every quote or rule out every unexpected task. |
| Additional preview checks | Passed | Fifteen guided messages, four examples, redaction warnings, scope edits and restoration, clipboard, question editing, filters and narrow layouts. Repeated runs are not additional unique examples. |
| Lighthouse on the engine revision | Performance 84, accessibility 100, best practices 100, SEO 91, CLS 0 | One simulated production preview run. Performance fell below the 90 target. This is neither a real-user speed measurement nor a WCAG certificate. |

## Reproducing a failure

1. Enter “Build a three-page website for our bakery. No online ordering, user accounts or delivery. We will send the photos. We need it in 10 days.”
2. The old result conflated ordering with checkout and dropped delivery. The corrected brief excludes ordering, accounts and delivery separately, retains the duration and leaves all three out of active work.
3. Replace the request with “Build a website with online ordering but no online payments.” Ordering now appears on the checklist. The first request’s exclusions do not carry over.
4. See [unit cases](tests/unit/scopeLists.test.ts) and the [browser reproduction](tests/e2e/scopeLists.spec.ts). The first draft of the unit test passed arguments to the evidence helper in reverse order. After correcting the harness, five of seven cases failed on the original engine. Two further tests exposed over-capture of a client statement and loss of a trailing “needed” exclusion. All nine now pass.

## What the tests exercise

- The connected workflow opens a fresh session, inspects evidence, edits a two-page scope to five, verifies the task pauses, restores it and exports the result. Invalid, whitespace-only, oversized and script-like inputs are included.
- Browser tests cover clipboard denial, direct navigation, consecutive requests, small screens, keyboard shortcuts, reduced motion, dark mode and selected Axe rules. The new case checks the actual exported text.
- Controlled fixtures simulate public search, AI responses, account state and the second-tab password reset. They check UI behaviour independently of provider uptime.
- Earlier live checks on the 3.0 deployment confirmed that the sign-in screen exposed Google and GitHub, and that GitHub and Wikipedia returned results. The owner confirmed GitHub login and reported testing recovery. Supabase showed a linked Google identity and a verified administrator role. Separate temporary-account checks covered password sign-in, private project isolation, stale writes, history and storage suspension. See [cloud validation](docs/CLOUD.md).
- OAuth consent, email delivery and a real model download are not part of the automated matrix. Live services, model availability and browser storage policies may change.

## Repeat locally

Use Node 22.12 or newer. Run from the repository root.

```sh
npm ci
npm run check
npx vitest run tests/unit/independentEval.test.ts --reporter=verbose
npx playwright install chromium firefox webkit
npm run test:e2e -- --workers=2
PW_ALL_BROWSERS=1 npm run test:e2e
```

The last command also needs Edge installed. On PowerShell set `$env:PW_ALL_BROWSERS="1"` before running `npm run test:e2e`. For a specific browser, append `-- --project=firefox` or the relevant project name. The local release checks used a supplied Chromium executable through CHROMIUM_PATH.

## Limits and earlier records

The original development and holdout split is documented, but a pre-build freeze cannot be proven. Previously inspected requests count as regression data. No five-person study, measured time saving, live presentation or complete manual screen-reader audit is claimed. See [pilot procedure](docs/PILOT.md) and [Round 1 comparison](CHANGES_FROM_ROUND_1.md).

The [earlier testing log](https://github.com/soumadip-engage/BriefReady/blob/22853268e147da827a1e0d68074d187af827aec8/TESTING_REPORT.md) preserves historical failures, fixes, setup issues and dated measurements. Its earlier test counts and provider settings apply only to those builds.
