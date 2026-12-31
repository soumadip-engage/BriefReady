import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const OUT_PDF = path.join(ROOT, 'docs', 'BriefReady_Final_Submission.pdf');
const SHOT_DIR = path.join(ROOT, 'docs', 'screenshots');

function imgDataUri(filename) {
  const full = path.join(SHOT_DIR, filename);
  if (!fs.existsSync(full)) throw new Error('Missing screenshot ' + filename);
  const b64 = fs.readFileSync(full).toString('base64');
  return `data:image/png;base64,${b64}`;
}

const deployNote =
  process.env.DEPLOY_URL ||
  'https://soumadip-engage.github.io/BriefReady/ (see final report for Pages activation status)';

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>BriefReady — Final Submission PDF</title>
<style>
  @page { size: A4; margin: 11mm 12mm 11mm 12mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: 'Segoe UI', Inter, system-ui, -apple-system, sans-serif;
    color: #0f172a;
    line-height: 1.42;
    font-size: 9.2pt;
    background: #ffffff;
  }
  .page-break { page-break-before: always; }
  .cover {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 270mm;
    padding: 8mm 8mm;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    background: linear-gradient(160deg, #eef2ff 0%, #ffffff 42%, #f8fafc 100%);
  }
  .badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 999px;
    background: #4338ca;
    color: #ffffff;
    font-size: 7.8pt;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  h1 {
    font-size: 27pt;
    margin: 8px 0 6px;
    line-height: 1.1;
    color: #0f172a;
    letter-spacing: -0.025em;
  }
  h1 span { color: #4338ca; }
  h2 {
    font-size: 13.5pt;
    color: #0f172a;
    border-bottom: 2px solid #e2e8f0;
    padding-bottom: 4px;
    margin: 0 0 8px;
  }
  h3 { font-size: 10pt; margin: 9px 0 4px; color: #3730a3; }
  p { margin: 0 0 6px; color: #334155; }
  .subtitle { font-size: 11.2pt; color: #334155; max-width: 155mm; }
  .principle {
    margin-top: 10px;
    padding: 9px 13px;
    border-left: 4px solid #4338ca;
    background: #eef2ff;
    border-radius: 6px;
    font-weight: 600;
    color: #1e1b4b;
  }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 7px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-top: 7px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-top: 10px; }
  .card {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 8px 10px;
    background: #f8fafc;
  }
  .card-title { font-weight: 700; font-size: 9pt; color: #0f172a; margin-bottom: 3px; }
  .kpi {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 7px 8px;
    text-align: center;
    background: #ffffff;
  }
  .kpi .num { font-size: 14.5pt; font-weight: 800; color: #065f46; }
  .kpi .lbl { font-size: 7pt; color: #475569; text-transform: uppercase; font-weight: 700; }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 7px 0;
    font-size: 8.1pt;
  }
  th, td {
    border: 1px solid #cbd5e1;
    padding: 4.5px 6.5px;
    text-align: left;
    vertical-align: top;
  }
  th { background: #eef2ff; color: #1e1b4b; font-weight: 700; }
  figure {
    margin: 5px 0;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    overflow: hidden;
    background: #f8fafc;
  }
  figure img {
    display: block;
    width: 100%;
    max-height: 76mm;
    object-fit: cover;
    object-position: top center;
  }
  figure img.contain { object-fit: contain; background: #ffffff; max-height: 76mm; }
  figcaption {
    font-size: 7.3pt;
    color: #475569;
    padding: 3.5px 7px;
    border-top: 1px solid #e2e8f0;
    background: #f1f5f9;
  }
  code {
    font-family: Consolas, ui-monospace, monospace;
    font-size: 7.7pt;
    background: #f1f5f9;
    padding: 1px 3.5px;
    border-radius: 4px;
    color: #0f172a;
  }
  .footer-meta {
    display: flex;
    justify-content: space-between;
    font-size: 7.7pt;
    color: #475569;
    border-top: 1px solid #cbd5e1;
    padding-top: 7px;
  }
  .pass { color: #065f46; font-weight: 700; }
  .pending { color: #92400e; font-weight: 700; }
  ul, ol { margin: 4px 0 7px 16px; padding: 0; }
  li { margin-bottom: 2.5px; color: #334155; }
  .small { font-size: 7.8pt; color: #475569; }
</style>
</head>
<body>

<!-- PAGE 1: COVER -->
<section class="cover">
  <div>
    <span class="badge">BuildX MeetAndHack Final Round · Team QuantumMinds</span>
    <h1>Brief<span>Ready</span></h1>
    <p class="subtitle"><strong>From unclear requests to actionable project briefs.</strong> A privacy-first, zero-cost, browser-based web application turning messy client messages into evidence-verified briefs, confirmed-only deliverable checklists, and prioritized clarification questions.</p>
    <div class="principle">Central Principle: BriefReady must never silently turn an assumption into an agreed requirement.</div>

    <div class="grid-4">
      <div class="kpi"><div class="num">68 / 68</div><div class="lbl">Vitest Unit, Eval &amp; Integration</div></div>
      <div class="kpi"><div class="num">32 / 32</div><div class="lbl">4-Browser Playwright E2E</div></div>
      <div class="kpi"><div class="num">69 / 98</div><div class="lbl">Performance · CI / local</div></div>
      <div class="kpi"><div class="num">100 / 100</div><div class="lbl">Lighthouse Accessibility</div></div>
    </div>

    <figure style="margin-top: 10px;">
      <img src="${imgDataUri('01-landing-light.png')}" alt="BriefReady landing page" style="max-height: 98mm;" />
      <figcaption>Figure 1 — BriefReady landing page featuring a live engine preview of the café website demo request.</figcaption>
    </figure>
  </div>

  <div>
    <table style="margin-bottom: 8px;">
      <thead><tr><th>Team Member</th><th>Role</th><th>Primary Focus</th></tr></thead>
      <tbody>
        <tr><td><strong>Soumadip Das</strong></td><td>Team Leader</td><td>Project architecture, analysis engine, research &amp; system integration</td></tr>
        <tr><td><strong>Shubham Mukharjee</strong></td><td>Frontend &amp; UI/UX</td><td>Frontend development, interface design, responsive layout &amp; interactions</td></tr>
        <tr><td><strong>Tridip Debroy</strong></td><td>Research &amp; QA</td><td>Research, documentation, GitHub management, code review &amp; QA</td></tr>
      </tbody>
    </table>
    <div class="footer-meta">
      <span><strong>GitHub:</strong> https://github.com/soumadip-engage/BriefReady</span>
      <span><strong>Deadline:</strong> 2 January 2027, 10:00 AM IST</span>
    </div>
  </div>
</section>

<!-- PAGE 2: PROBLEM, WORKFLOW & INNOVATIONS -->
<section class="page-break">
  <h2>1. Problem, Workflow &amp; Three Core Innovations</h2>
  <p>Freelancers, designers, and small agencies regularly receive incomplete project requests (e.g., <em>"Build a modern website quickly."</em>). Guessing missing page names, content ownership, budgets, deadlines, or acceptance criteria leads directly to scope creep and delivery disputes.</p>
  <p>BriefReady converts <strong>one pasted message</strong> into a synchronized, editable review workspace where every item carries an explicit status — <strong>Confirmed</strong>, <strong>Unclear</strong>, or <strong>Missing</strong> — backed by exact immutable UTF-16 character offsets (or <code>null</code> with zero invented quotes for missing decisions).</p>

  <div class="grid-3">
    <div class="card">
      <div class="card-title">Innovation 1: Multiple Interpretations</div>
      <p class="small">Features like <em>"table booking"</em> surface realistic options (simple request form, staff approval, instant availability, third-party embed) without auto-selecting one. Suppressed when excluded (e.g., <em>"No table booking"</em>).</p>
    </div>
    <div class="card">
      <div class="card-title">Innovation 2: Continuous Evidence Verification</div>
      <p class="small">Editing <em>"2 pages"</em> to <em>"Build a five-page website"</em> detects <strong>+3 additional pages</strong>, preserves original evidence, pauses the checklist task, blocks confirmed export, and offers <strong>Restore Original</strong> or <strong>Ask Client</strong>.</p>
    </div>
    <div class="card">
      <div class="card-title">Innovation 3: Acceptance Planning</div>
      <p class="small">Prompts for form destination, required fields, and pass checks — labeled honestly as unagreed suggestions. When the client specifies an acceptance test, it is recorded and duplicate questions are suppressed.</p>
    </div>
  </div>

  <div class="grid-2" style="margin-top: 9px;">
    <figure>
      <img src="${imgDataUri('03-evidence-drift.png')}" alt="Evidence drift alert" style="max-height: 82mm;" />
      <figcaption>Figure 2 — Continuous evidence verification flagging 2 → 5 pages (+3) with Restore Original and Ask Client.</figcaption>
    </figure>
    <figure>
      <img class="contain" src="${imgDataUri('05-checklist-paused.png')}" alt="Paused checklist task" style="max-height: 82mm;" />
      <figcaption>Figure 3 — Deliverables checklist keeping the unsupported 5-page edit paused outside active tasks.</figcaption>
    </figure>
  </div>

  <h3>Demo Scenario Verification (Real Engine — Zero Hardcoded Output)</h3>
  <p>Input: <em>"Build a modern two-page café website with a menu and a contact form. We’ll send photos. No online payments. Maybe add booking later. Ideally live by Friday."</em></p>
  <table>
    <thead><tr><th>Classification</th><th>Extracted Result</th><th>Checklist / Export Effect</th></tr></thead>
    <tbody>
      <tr><td><strong>Confirmed Deliverables</strong></td><td>2-page website, Menu display, Contact form</td><td>Eligible for active checklist &amp; Confirmed Brief</td></tr>
      <tr><td><strong>Client Responsibility</strong></td><td>Photos (<em>"We’ll send photos."</em>)</td><td>Recorded under Client Responsibilities; not a builder task</td></tr>
      <tr><td><strong>Confirmed Exclusion</strong></td><td>Online payments (<em>"No online payments."</em>)</td><td>Excluded; payment questions suppressed</td></tr>
      <tr><td><strong>Unclear / Future</strong></td><td>"modern", "Maybe add booking later.", "Ideally live by Friday."</td><td>Open Decisions / questions; excluded from initial checklist</td></tr>
      <tr><td><strong>Missing Decisions</strong></td><td>Page names, form destination, copy &amp; timing, budget, platform, acceptance</td><td>Displayed as <em>"To be confirmed."</em> (no invented quotes)</td></tr>
    </tbody>
  </table>
</section>

<!-- PAGE 3: CONNECTED SCREENS -->
<section class="page-break">
  <h2>2. Connected Screens &amp; Cross-Device UX</h2>
  <p>All views share one in-memory React state (<code>useReviewSession</code>) so edits, task completions, conflict holds, and question reordering remain synchronized with zero reloads, zero login walls, and zero toast/header clutter.</p>

  <div class="grid-2">
    <figure>
      <img src="${imgDataUri('06-questions.png')}" alt="Client follow-up builder" />
      <figcaption>Figure 4 — Client Follow-up Builder (top 5 prioritized selected, edit/reorder/add/remove, Chat &amp; Email preview).</figcaption>
    </figure>
    <figure>
      <img class="contain" src="${imgDataUri('07-export-preview.png')}" alt="Export and preview screen" />
      <figcaption>Figure 5 — Export &amp; Preview with live pre-export verification counts and Annotated Draft view.</figcaption>
    </figure>
  </div>

  <div class="grid-2" style="margin-top: 7px;">
    <figure>
      <img src="${imgDataUri('10-conflict-detection.png')}" alt="Conflict detection and XSS safety" />
      <figcaption>Figure 6 — Same-phase booking contradiction showing both quotes + escaped XSS payload rendered as plain text.</figcaption>
    </figure>
    <figure>
      <img src="${imgDataUri('09-mobile-review-375.png')}" style="object-position: center 11.7%" alt="Mobile review screen with Show Source drawer" />
      <figcaption>Figure 7 — Responsive 375px mobile layout with accessible Show Source dialog and zero horizontal overflow.</figcaption>
    </figure>
  </div>

  <figure style="margin-top: 7px;">
    <img src="${imgDataUri('08-landing-dark.png')}" alt="Dark mode landing page" style="max-height: 60mm;" />
    <figcaption>Figure 8 — Dark mode verified with 0 WCAG 2.1 AA Axe violations (<code>--brand-primary: #4f46e5</code> / <code>--brand-text: #a5b4fc</code>).</figcaption>
  </figure>
</section>

<!-- PAGE 4: ARCHITECTURE & PRIVACY -->
<section class="page-break">
  <h2>3. Technical Architecture, Performance &amp; Privacy</h2>
  <p>Zero-backend, free, open-source stack: <strong>React 19</strong>, <strong>TypeScript</strong>, <strong>Vite 8</strong>, <strong>Tailwind CSS v4</strong>, <strong>Motion</strong> (<code>reducedMotion="user"</code>), <strong>Lucide React</strong>, <strong>React Router (HashRouter)</strong>, and self-hosted variable fonts (<strong>Inter</strong> &amp; <strong>Manrope</strong>).</p>

  <div class="card" style="margin: 7px 0; font-family: Consolas, monospace; font-size: 7.7pt; background: #0f172a; color: #e2e8f0; border-color: #1e293b;">
    Client Request (immutable, ≤ 10,000 UTF-16 chars) → Input Validator → UTF-16 Offset Segmenter<br/>
    → Candidate Extractor → Context Analyzer (negation / uncertainty / phase / ownership)<br/>
    → Conflict &amp; Missing-Decision Detector → Evidence Verifier (slice === originalQuote)<br/>
    → Shared In-Memory ReviewSession → Lazy-Loaded Routes (Review · Brief · Checklist · Questions)<br/>
    → Continuous Edit Verification → Pre-Export Check → Exact Preview &amp; Clipboard Copy
  </div>

  <h3>Engine &amp; Performance Architecture</h3>
  <table>
    <thead><tr><th>Module / Layer</th><th>Responsibility</th></tr></thead>
    <tbody>
      <tr><td><code>src/engine/validator.ts</code></td><td>Bounds (1–10,000 chars, no truncation), quality classification, untrusted-instruction warning.</td></tr>
      <tr><td><code>src/engine/segmenter.ts</code></td><td>Sentence &amp; clause segmentation preserving exact UTF-16 offsets (emoji &amp; CRLF safe).</td></tr>
      <tr><td><code>src/engine/knowledgeBase.ts</code></td><td>Feature catalog, multi-interpretation options, acceptance prompts, vague terms, page keywords.</td></tr>
      <tr><td><code>src/engine/contextAnalyzer.ts</code></td><td>Local negation with false-positive guards, conditionals, future phase, ownership, quoted examples.</td></tr>
      <tr><td><code>src/engine/extractor.ts</code></td><td>Extracts project type, counts, pages, features, NFRs, constraints, dates, budget, approval, acceptance.</td></tr>
      <tr><td><code>src/engine/conflictAndGapDetector.ts</code></td><td>Same-phase contradictions (features, counts, dates, budgets) + missing decisions with <code>null</code> quotes.</td></tr>
      <tr><td><code>src/engine/evidenceVerifier.ts</code></td><td>Immutable offset verifier, edit drift calculator (2 → 5 pages), export/checklist eligibility guards.</td></tr>
      <tr><td><code>src/engine/questionGenerator.ts</code></td><td>Prioritized, deduplicated questions; suppresses excluded features &amp; answered acceptance tests.</td></tr>
      <tr><td><code>src/engine/exporter.ts</code></td><td>Re-verifies every quote before building Brief, Checklist, Questions (Chat/Email), and Annotated Draft.</td></tr>
      <tr><td><code>src/App.tsx</code> &amp; <code>src/utils/privacyCheck.ts</code></td><td><code>React.lazy</code> routes (<code>383.88 kB</code> entry / <code>120.26 kB</code> gzipped); local non-echoing sensitive-data detector; AutoAnimate + landing Lenis.</td></tr>
    </tbody>
  </table>

  <h3>Privacy &amp; Security Controls (Production build)</h3>
  <ul>
    <li><strong>In-memory session only:</strong> Client requests, findings, edits, and questions are never written to <code>localStorage</code>, <code>sessionStorage</code>, cookies, IndexedDB, or URLs. (Only UI theme preference uses <code>localStorage</code>.)</li>
    <li><strong>Zero external network calls:</strong> Self-hosted fonts and local rules produced 0 external requests across Playwright checks.</li>
    <li><strong>XSS &amp; injection safety:</strong> Rendered strictly as React text nodes (no <code>dangerouslySetInnerHTML</code>). Embedded URLs never auto-open; prompt-injection text triggers an informational warning and is treated strictly as data.</li>
    <li><strong>Content Security Policy:</strong> Ships strict meta CSP (<code>default-src 'self'; script-src 'self'; connect-src 'none'; object-src 'none'; form-action 'none';</code>) and <code>no-referrer</code>. Hosting HTTP headers are required for <code>frame-ancestors 'none'</code>.</li>
    <li><strong>Honest boundary:</strong> Clearing BriefReady clears app memory only — not OS clipboard history, extensions, or external emails/chats.</li>
  </ul>
</section>

<!-- PAGE 5: QA, UNSEEN EVAL, LIGHTHOUSE & ROADMAP -->
<section class="page-break">
  <h2>4. Final Verification Results, Round 1 Alignment &amp; Roadmap</h2>
  <p>1 January 2027 · Production build · Candidate 06f3c58 · Results from local tests and GitHub Actions run 53029696687.</p>
  <table>
    <thead><tr><th>Verification</th><th>Measured result</th></tr></thead>
    <tbody>
      <tr><td>Lint, TypeScript, production build</td><td>Passed. Entry bundle 383.88 kB, 120.26 kB compressed.</td></tr>
      <tr><td>Vitest and React Testing Library</td><td>68 tests passed across five files, including 15 targeted regressions.</td></tr>
      <tr><td>15 independent regression examples</td><td>46/46 expected tasks, 103/103 exact evidence matches. No listed forbidden task appeared. These results apply to the tested examples.</td></tr>
      <tr><td>Playwright and Axe</td><td>Eight tests passed per browser across Chromium, Edge, Firefox and WebKit. Includes mobile widths and selected WCAG 2.2 checks.</td></tr>
      <tr><td>Lighthouse mobile</td><td>Performance 69 on PR, 71 on push and 98 locally. The 90 target remains inconsistent. Accessibility 100, best practices 100, SEO 91 and CLS 0.</td></tr>
      <tr><td>Five-person pilot</td><td>Pending. Targets are four independent completions and 25% median time saved.</td></tr>
    </tbody>
  </table>
  <h3>What changed after testing</h3>
  <ul>
    <li><strong>Stale client replies.</strong> Restoring a two-page site left a question about five pages in the reply. The session now withdraws obsolete proposals and hides follow-ups tied to dismissed findings. Undo preserves the reviewer's wording.</li>
    <li><strong>Scope.</strong> Exclusions cover lists and reset at contrast clauses. Relative deadlines retain the original duration. Non-website requests get general questions and a manual review notice.</li>
    <li><strong>Privacy.</strong> The production policy now blocks even same-origin fetches. A synthetic marker test checks network activity, console output, browser storage, cookies and URL.</li>
    <li><strong>Usability.</strong> Style questions now follow launch and acceptance decisions. Hero panels keep full contrast. Keyboard shortcuts to page sections preserve the active route.</li>
  </ul>
  <h3>Round 1 commitments and limitations</h3>
  <p>The 13-page plan called for an evidence-backed brief, a guarded checklist and a reply. The working product covers all three. Rules focus on English website requests. Review unusual phrasing and confirm uncertain dates with the client.</p>
  <p>The benchmark includes 26 development and 10 holdout fixtures. We cannot verify the original freeze date or category quotas. Manual accessibility checks and a live public deployment still need confirmation.</p>
  <h3>Next steps</h3>
  <p>Run the matched-task pilot, then evaluate other domains, multilingual requests and revision comparison. Any future external model would require privacy review and explicit consent.</p>
  <h3>Development disclosure</h3>
  <p>Antigravity and ChatGPT/Codex assisted with implementation, testing and documentation. The application analyzes messages locally using TypeScript rules.</p>
</section>

</body>
</html>
`;

async function main() {
  fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: OUT_PDF,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await browser.close();
  console.log(`Generated PDF: ${OUT_PDF} (${Math.round(fs.statSync(OUT_PDF).size / 1024)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
