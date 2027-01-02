# BriefReady — Implemented Features

The main workflow works as a guest. The example uses the same local analysis rules as a pasted request. The optional services below have separate requirements.

## Connected Screens

1. **Landing Page (`#/`)** — Branded hero with live engine transformation preview of the default café request, Get Started and Try Example CTAs, 3-step How It Works, three innovation cards, privacy commitment, and Team QuantumMinds footer.
2. **Request Input Workspace (`#/workspace`)** — Multiline input (max 10,000 characters, live counter and meter, zero truncation), Paste from clipboard (with permission-denied fallback), Load Example, 4 quick sample requests, Clear, inline validation for empty/whitespace/oversized inputs, privacy notice, and HTML/script plain-text notice.
3. **Analysis & Review Dashboard (`#/review`)** — Sticky split-screen layout on desktop (immutable Original Client Request + filterable findings stream) and an accessible **Show Source** modal drawer on mobile. Includes clickable summary counters, category filters, contradiction banners displaying both source quotes with reviewer note entry, and manual passage selection to add missed findings.
4. **Project Brief Editor (`#/brief`)** — Editable 10-section structured brief (Overview, Confirmed Scope, Confirmed Deliverables, Features, Constraints, Client Responsibilities, Exclusions, Timeline & Deadline, Acceptance & Approval, Open Decisions). Unresolved items explicitly display `"To be confirmed."` Includes side-by-side Live Copy Preview and Copy Brief button.
5. **Deliverables Checklist (`#/checklist`)** — Interactive checklist built strictly from confirmed, in-scope, unblocked builder tasks. Completion checkboxes update completion state only and never convert unclear items to confirmed. Paused edits and conflict-held tasks appear separately with **Restore Original** and **Ask Client** actions.
6. **Client Follow-up Builder (`#/questions`)** — Prioritized questions (High/Medium/Low) with top 5 shown and selected by default, expandable lower-priority tier, inline edit, add custom question, remove, accessible up/down reordering, select/clear all, Chat vs Email format toggle, live copy preview, and manual-copy-only notice (never auto-sends).
7. **Export & Preview (`#/export`)** — Four separate copy outputs: Complete Brief, Deliverables Checklist, Clarification Questions (Chat/Email), and Annotated Working Draft containing tagged unresolved proposals. Displays live pre-export verification metrics (`evidence verified`, `confirmed exclusions`, `withheld edits/conflicts`, `source mismatches`) and falls back gracefully with auto-selected text if clipboard write permission is denied.
8. **Privacy & Security (`#/privacy`)** — Transparent explanation of enforced protections, honest platform boundaries, active session memory counter, and immediate Clear Session button.

## Three Core Innovation Features

1. **Multiple Interpretation Detection** — Ambiguous features (such as booking/reservations, menu, contact form, online payments, blog, newsletter, user accounts, search, and live chat) expose realistic interpretations and the decisions required for each — without selecting one automatically. Suppressed when the feature is explicitly excluded (e.g., `"No table booking"`).
2. **Continuous Evidence Verification** — Editing any extracted requirement keeps the original quote, value, status, and UTF-16 offsets intact while re-verifying continuously. Editing `"2 pages"` to `"Build a five-page website"` detects `+3 additional pages`, marks an **Unsupported proposed change**, pauses the checklist task, excludes it from Confirmed Scope export, lists it safely inside Annotated Draft and Open Decisions, and provides **Restore Original** and **Ask Client**.
3. **Acceptance & Completion Planning** — Surfaces practical completion checks labeled honestly as suggested prompts (never agreed requirements). When the client explicitly provides an acceptance test (e.g., `"test form submission must arrive at team@example.com before sign-off"`), it is recorded as confirmed and duplicate questions are suppressed.

## Advanced Edge-Case Handling

- Local negation detection (`"No online payments"`, trailing `"are not needed"`, `"without login or shopping cart"`) with false-positive guards (`"not only"`, `"don't hesitate"`).
- Future-phase, optional, and conditional scope separation (`"Maybe add booking later"`, `"If budget allows, add a blog"`).
- Same-phase conflict detection across features, page counts, delivery dates, and budgets while avoiding false conflicts across distinct phases.
- Client vs builder ownership detection (`"We’ll send photos"`, `"Copy will be provided by our team"`).
- Distinction between firm deadlines, preferred target dates, and vague urgency (`quickly`, `ASAP`, `soon`) without inventing calendar dates.
- Quoted-example guard and untrusted-instruction warning for prompt-injection-like text.
- Manual review: highlight any passage (or use exact start/end character offset inputs) to add missed findings grounded in the immutable request; dismiss and restore findings non-destructively.
- Original BriefReady SVG logo + matching favicon, light/dark theme toggle, self-hosted Inter/Manrope fonts, `prefers-reduced-motion` support, and keyboard-accessible controls.

## Scope and input safeguards

- The input warning identifies possible credentials, card numbers, email addresses and phone numbers. The user can revise or remove the text before analysis.
- Explicit lists can mix known terms with short unfamiliar exclusions. Online ordering and payments are independent. A date such as “in 10 days” stays relative and prompts for a start date.
- For non-website requests the tool asks about features, users, timing, budget and acceptance. Detailed domain interpretation requires manual review.

## Studio and BriefBuddy

- **Chat and guided tour** explain the workflow using local rules. Optional free-form advice requires a compatible browser model or a trusted local GGUF model.
- **Discovery** turns a problem and audience into proposals for user review.
- **Plan** displays coverage of five decisions, risks and proposed phases. A high score does not imply client approval.
- **Scope map** links tasks to evidence and separates proposals and exclusions. List view and zoom controls support inspection.
- **Compare replies** previews selected lines before reanalysis. Save existing edits before applying a new revision.
- **Public research** sends approved generic keywords to GitHub or English Wikipedia. Results include source links. Availability depends on the providers.
- **Blueprint** combines reviewed project material and proposals for Markdown download or browser print-to-PDF.

## Optional account screens

- **Sign-in and registration** support email and password, password recovery, GitHub and Google when enabled. Users can continue as guests.
- **My projects** shows project and question counts. Saving is explicit. Autosave can be enabled for an open project.
- **Library** supports search, rename, duplicate, archive, restore, deletion and reopening. Restore up to ten prior versions as drafts. A stale update requires conflict resolution.
- **Settings** supports profile preferences, JSON download, sign-out and account deletion after a fresh login.
- **Administration** checks a server-side role before showing account and project counts, recent sign-ups and storage status. Administrators can suspend or reactivate storage. They do not get a private-brief viewer.

See [data boundaries](PRIVACY_AND_SECURITY.md) and [test coverage](TESTING_REPORT.md).
