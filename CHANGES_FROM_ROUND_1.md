# Round 1 delivery review · 2 January 2027

Source: BriefReady_Complete_Submission.pdf, 13 pages, supplied in the project workspace. Page numbers count the two continuation slides. The source is kept outside this public repository. “Done” means the behavior exists in the released application. Evaluation, publication and human evidence are tracked separately.

## What changed and why

The original promise remains the guest journey from one message to a brief, a checked task list and client questions. The team kept deterministic extraction because a reviewer must be able to trace each finding to the source. React Context and a custom splitter preserve one revision and exact text offsets. The team separated ordering from checkout after a bakery example showed that treating them as the same could misstate scope.

The team went beyond the original workflow. Reply comparison and version history help when a client revises a request. BriefBuddy, the scope map and readiness checks help explain decisions. Discovery, public research and optional local inference offer ideas that require separate approval. Blueprint adds Markdown and print export. Accounts, a library and administrative controls allow returning users to manage stored work. These additions changed the original local-only architecture. The guest workflow still works without a login. [Data boundaries](PRIVACY_AND_SECURITY.md) describe the exceptions.

The team has no measured usability or time-saving outcome, no proof of the originally planned frozen benchmark and no claim of full accessibility conformance. See [test evidence](TESTING_REPORT.md).

## Commitment review

| Pages | Commitment | Status | Implementation or remaining evidence |
|---|---|---|---|
| 1–2 | Pre-quote support for freelancers, small agencies and students | Done | English website requests are the primary use case. No automated estimates or commitments. |
| 3–4 | One client message, editable brief, deliverables and follow-up | Done | Workspace, Review, Brief, Checklist, Questions and Export share a session. |
| 3–4 | Confirmed, Unclear and Missing with exact source spans where available | Done | segmenter.ts and evidenceVerifier.ts preserve UTF-16 ranges, reject mismatches and keep missing evidence null. |
| 3–5 | Scope Guard for exclusions, later ideas, uncertainties and conflicts | Done | contextAnalyzer.ts, conflictAndGapDetector.ts and checklist eligibility. Conflicts hold tasks for review. |
| 3, 8 | Live Edit Re-check, proposal, pause, Restore Original and Ask Client | Done | Editing two pages to five pauses the task. Undo or replacing the proposal now removes its outdated question. |
| 3, 6 | Done Prompts and suppression of settled topics | Done | Feature catalog suggests checks. Explicit acceptance evidence suppresses duplicate prompts for recognized features. |
| 4–5 | Café walkthrough including menu, contact form, client photos, excluded payments and possible booking | Done | Real engine in the landing demo and the default fixture in engine.test.ts. Friday remains a target to clarify. |
| 4–6 | Highlight, mobile Show Source, manual selection, dismiss and restore | Done | SourceViewer and FindingCard. Undo preserves edited follow-ups. |
| 4–6 | Manual copy of brief, checklist and questions, plain-text fallback | Done | exporter.ts and clipboard.ts. Annotated draft is an additional output. No automatic sending. |
| 6 | Up to five ranked prompts with duplicate filtering and remaining gaps visible | Done | Five preselected at most. Scope and conflicts precede dates within tiers, style comes last. Reviewers can explicitly add or select more. |
| 6 | Text labels, plain text rendering and small screens | Done | StatusBadge, escaped React text, responsive Playwright checks from 320 to 1440 px. |
| 7–8 | Local React, TypeScript, CSS, Vite and deterministic rules | Done | Guest analysis uses local rules. Optional saved projects use Supabase. Tailwind generates local CSS. |
| 7–8 | Single state, precise clause positions, reset and replacement | Done | React context and state replace the proposed useReducer. A custom splitter replaces Intl.Segmenter. The guest draft stays in memory. Account sessions and saved projects follow separate rules. |
| 7–8 | No request content in logs, analytics, URLs or persistent storage | Partial | Guest drafts stay in memory. Explicit cloud saving and opt-in autosave persist project data. Research sends approved keywords separately. Browser extensions and user copies are outside app control. |
| 7–9 | Static HTTPS and deployed privacy verification | Done | Pages serves the HTTPS build. Live Chromium checks covered a synthetic sensitive marker, storage, outgoing requests and same-origin fetch blocking. |
| 8–10 | GitHub, CI, architecture diagrams, rule and journey tests | Done | Workflow matrix, Mermaid in ARCHITECTURE.md, Vitest, Playwright and Axe. |
| 8–10 | Keyboard, accessibility and WCAG 2.2 AA | Partial | Automated checks cover selected routes. Manual keyboard and assistive technology review remains open. |
| 9, 13 | Team ownership, cross-review, disclosures and official build-window evidence | Partial | Three roles in README and PDF. Git history records changes. Team review, event eligibility and private registration details require separate evidence. |
| 10–11 | Original benchmark of 20 development and 10 frozen unseen messages with six category quotas | Partial | 26 development and 10 holdout fixtures exist, plus 15 independent and 15 regression cases. Original quotas and pre-build freeze cannot be established. Previously inspected fixtures are regression data. |
| 10–11 | One logged failure, repair and retest | Done | See TESTING_REPORT.md for the bakery exclusion failure, correction and repeat analysis. |
| 11 | Exact quote match 100% and explicit task recall at least 85% | Done | The final rerun of the labelled fixtures produced 104/104 exact quoted findings and 46/46 expected task matches. These are fixture results only. |
| 11 | Zero unsupported confirmed exports | Partial | No listed forbidden task matched. The benchmark does not enumerate every possible unexpected export. |
| 10–11 | Five matched pairs, four independent completions and 25% median time saving | Not done | See docs/PILOT.md. No real participant outcomes supplied. |
| 10 | Live presentation | Not done | Demo path prepared in docs/PILOT.md. No claim that a presentation occurred. |
| 12 | Roadmap for paraphrases, dates, other domains, reply comparison, Markdown/PDF, languages, teams and opt-in AI safeguards | Done | Documented as future work in ROADMAP.md. Relative durations and general non-web fallback are available now. |
| 12 | Full implementation of those future extensions | Partial | Reply comparison, opt-in local AI, public keyword research, Markdown and print-to-PDF are available. Multilingual analysis and shared team workspaces remain future work. |
