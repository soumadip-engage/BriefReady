# BriefReady 3.0 · Data handling

The guest workflow has no login requirement. Analyse fictional or redacted text. The browser checks for likely passwords, API keys, payment cards, email addresses and phone numbers. This heuristic can miss secrets or flag harmless text. Review the input before continuing.

| Action | Where the data goes | How to clear it |
|---|---|---|
| Analyse, edit and export as a guest | The original message, offsets, findings, checklist and questions live in the current React session. The app renders supplied HTML as text. | Clear Session clears the working state. Remove copied text, downloads and print files separately. |
| Theme and account authentication | The theme preference persists locally. Opening My projects checks provider availability with Supabase. Authentication uses Supabase and the selected provider. Session credentials are tab-scoped. Temporary PKCE verifier entries may be shared across tabs and are ignored after one hour. | Sign out separately. In restricted browsers, open email links in the initiating tab. |
| Save or enable autosave | Supabase receives the analysed request, evidence, edits, checklist and questions. A blocked original cannot be saved. Inspect titles and later edits yourself. History keeps up to ten previous versions. | Delete saved projects or use account deletion after a fresh sign-in. Clearing the local draft leaves cloud versions intact. |
| Research | A separate document sends the approved keywords to GitHub or English Wikipedia. Providers may record queries and connection details. | Remove results locally. This cannot erase provider logs. |
| BriefBuddy | The guide uses local rules. Optional device AI uses a compatible browser model or a selected GGUF file. Browser model installation may require a download. Chat and model files are outside the saved project. | Clear local work. Manage downloaded models separately. |

## Controls and limits

- The production parent page allows connections to the configured Supabase host. The research and model documents have separate policies. See [index.html](index.html), [research](public/discovery.html) and [model runtime](device.html). Local development permits the Vite connection.
- Postgres row-level security checks project ownership and active sessions. Administrator operations check a private role. Administrators see counts and account IDs and can suspend or reactivate storage. The admin view does not expose project text.
- Only the public endpoint and publishable key belong in the frontend. Keep OAuth client secrets, SMTP credentials and service-role keys outside Git. See [cloud setup](docs/CLOUD.md).
- Hosting access logs, browser extensions, shared machines, clipboard history and external recipients remain outside app control. A static CSP meta tag cannot provide every HTTP-header protection. No formal security certification is claimed.

For verification, use synthetic markers and test accounts. Inspect browser requests and storage before analysis, after analysis and after explicit saving. Run the privacy and account tests in [tests/e2e](tests/e2e). Browser fixtures and live service checks are distinguished in the [test report](TESTING_REPORT.md).
