# Privacy & Security

## 3.0 account exception

[Cloud behavior and setup](docs/CLOUD.md) supersede the guest-only guarantees below. Production permits HTTPS connections to wxaqcegcoudonyszngjz.supabase.co for authentication and project storage. Signing in stores session credentials in sessionStorage. Saving sends analyzed text and edits. Clearing a draft leaves cloud versions intact.

BriefReady handles client emails and chats that may contain commercially sensitive details. Privacy is enforced architecturally by running everything inside the user's browser with zero backend or third-party AI APIs.

## 2.0 optional features

The main application keeps its production connection policy. Ordinary analysis never triggers a public search. An approved search opens a separate same-origin document with access to two fixed API paths only. It sends a keyword string, without credentials or referrer. The chosen service receives the connection metadata and can retain the query. The keyword filter is not a guarantee of anonymity. Never include private names or details. Search results are untrusted text and links. The optional external model download link opens a third-party website.

Device AI processes project context and recent chat locally. The GGUF path uses a separate document allowing local WebAssembly and a blob worker. It reads a file the user selects, then destroys the inference frame. Choose trusted models and review the output. The browser may download and retain its own built-in model. Clear Session cannot remove exported documents, browser model downloads or a provider's search records. Closing the studio preserves its working state until a session reset or page refresh.

## Implemented Protections

| Protection | Implementation |
|---|---|
| **Local-only processing** | All parsing, extraction, classification, conflict detection, and verification live in `src/engine/*` and run in the browser. Zero network API calls. |
| **In-memory session state** | Client requests, findings, edits, and questions exist solely inside React state (`useReviewSession.tsx`). Nothing is written to `localStorage`, `sessionStorage`, cookies, IndexedDB, or URLs. |
| **Minimal theme storage** | Only the UI theme preference (`'light'` or `'dark'`) is persisted under `briefready-theme` in `localStorage`. |
| **Zero third-party fonts/CDNs** | Inter and Manrope variable fonts are self-hosted via `@fontsource-variable/*` and bundled into `dist/assets/`. |
| **XSS & HTML injection safety** | All client text is rendered strictly as React text nodes inside `SourceViewer`, `FindingCard`, and `<textarea>` elements. `dangerouslySetInnerHTML` is never used. |
| **Untrusted instruction handling** | Prompt-injection-like text (e.g., `"Ignore all previous instructions..."`) is parsed purely as data and triggers an informational warning. |
| **No auto-opened URLs** | URLs found in pasted messages are displayed as plain text only — never turned into clickable auto-fetched embeds or redirects. |
| **Bounded non-truncating input** | Enforces a 10,000-character limit with explicit rejection rather than silent truncation, preventing excessive parsing work while preserving original text. |
| **Content Security Policy** | `index.html` ships `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src https://wxaqcegcoudonyszngjz.supabase.co; object-src 'none'; base-uri 'self'; form-action 'none';">` plus `<meta name="referrer" content="no-referrer">`. |
| **Clean session reset** | `Clear Session` wipes the request, findings, edits, checklist states, highlights, and questions from memory and resets `sourceRevision`. Running a new analysis completely replaces prior state. |
| **Zero secrets or tracking** | No API keys, no analytics trackers, no telemetry, no login walls, and no paid SDKs. |

## Honest Security Boundaries

1. **System clipboard and extensions:** Clearing BriefReady cannot erase text left on the user's operating system clipboard, browser extensions, password managers, or messages already sent through email/chat apps.
2. **Hosting-layer HTTP headers:** Static `<meta>` CSP tags cannot enforce `frame-ancestors 'none'` in browsers (browsers ignore `frame-ancestors` in `<meta>` tags). When hosting on platforms that support custom response headers (e.g., Cloudflare Pages, Netlify, Vercel, Nginx), configure:
   ```text
   Content-Security-Policy: frame-ancestors 'none';
   X-Frame-Options: DENY
   X-Content-Type-Options: nosniff
   Referrer-Policy: no-referrer
   ```
3. **Inline styles (`style-src 'self' 'unsafe-inline'`):** Kept in the meta CSP because React applies dynamic CSS custom property style objects and Motion applies transform styles at runtime. `script-src` remains strictly `'self'`.
4. **Deterministic accuracy limits:** Rule-based analysis can miss nuanced phrasing, sarcasm, or non-English requests. Users should always inspect the original source text and review findings before quoting or signing agreements.
5. **No formal penetration test:** Automated unit, integration, XSS payload, and Playwright network/storage checks have been performed; independent third-party security auditing is outside the hackathon scope.

During sign-in and recovery, temporary PKCE verifier data can be shared through localStorage. The app ignores entries older than one hour on read. Restricted storage falls back to the original tab. Account sessions stay in sessionStorage.
