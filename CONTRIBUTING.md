# Contributing to BriefReady

Thank you for helping improve BriefReady. Contributions must honor the project's core rules: free/open-source stack, local-first privacy (no external AI APIs or telemetry), and never silently turning an assumption into a confirmed requirement.

## Development Setup

```bash
npm ci
npm run dev
```

Requires Node.js 22.12+ and npm 10+.

## Quality Checks

Run before opening a pull request:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Guidelines

1. **Keep the engine pure:** Do not import React, DOM APIs, or browser storage inside `src/engine/*`.
2. **Preserve exact offsets:** Every confirmed/unclear finding with a quotation must pass `verifyFindingEvidence(originalText, finding) === 'verified'`. Missing findings must keep `originalQuote: null`, `sourceStart: null`, and `sourceEnd: null`.
3. **Protect unsaved drafts.** Only an explicit cloud save or enabled autosave may persist a project. Do not store request text, findings, edits, or questions in `localStorage`, `sessionStorage`, cookies, or URL parameters.
4. **Never use `dangerouslySetInnerHTML`** for client-provided text.
5. **Add synthetic test cases:** Any new analysis rule must include positive, negated, and edge-case fixtures in `tests/unit/`.
6. **Use feature branches:** Commit cleanly on a feature branch, avoid force-pushing `main`, and describe actual verification commands and results in your PR.
