import fs from 'node:fs';
import { chromium } from '@playwright/test';
const site = 'https://soumadip-engage.github.io/BriefReady/';
const repo = 'https://github.com/soumadip-engage/BriefReady';
const checks = repo + '/actions/runs/53223576893';
const shot = (name, caption) =>
  '<figure><img src="data:image/jpeg;base64,' +
  fs.readFileSync('docs/screenshots/' + name + '.jpg').toString('base64') +
  '"><figcaption>' +
  caption +
  '</figcaption></figure>';
const pair = (a, b) => '<div class="pair">' + a + b + '</div>';
const report = [
  [
    'Final submission',
    'BriefReady 3.0',
    `
<p class="lead">Turn a client message into a project brief, a checklist of agreed work and the questions to ask before quoting. Every finding can be checked against the original message.</p>
${shot('landing-dark', 'Select Try Example for a complete café brief. No account or model download is required.')}
<h2>Team QuantumMinds</h2>
<p><b>Soumadip Das</b> · Team lead, architecture, analysis and integration<br>
<b>Shubham Mukharjee</b> · Interface design and frontend development<br>
<b>Tridip Debroy</b> · Research, quality assurance and repository management</p>
<p><a href="${site}">Open the app · Try Example</a> &nbsp; &nbsp; <a href="${repo}">Browse the source</a></p>`,
  ],
  [
    'The problem',
    'What did the client agree to?',
    `
<p class="lead">“Maybe add booking later” can become an expensive promise if a team puts it on a delivery checklist. BriefReady keeps the original wording beside each decision.</p>
${shot('review-dark', 'Café example • Five confirmed findings, three unclear items and six missing decisions.')}
<h2>Try a change that the client never requested</h2>
<p><b>01 &nbsp; Review.</b> Choose Try Example. Choose All Active, then select the page count and use Show source to locate the words “two-page” in the original message.</p>
<p><b>02 &nbsp; Edit.</b> Change two pages to five. The original quote no longer supports the edit. The task is paused and the team can ask the client to confirm.</p>
<p><b>03 &nbsp; Recover.</b> Restore the original value. Recheck the task and remove any outdated follow-up before sending the brief.</p>`,
  ],
  [
    'Core workflow',
    'From evidence to handoff',
    `
<p class="lead">Each output answers a different question. What is in scope? What can we start? What do we need to ask?</p>
${pair(shot('checklist', 'Deliverables grouped by readiness.'), shot('questions-dark', 'Editable questions with a client preview.'))}
<h2>Keep proposals separate</h2>
<p>The brief distinguishes confirmed scope, constraints, client responsibilities, exclusions and open decisions. The checklist holds disputed or unsupported work. It leaves out explicitly excluded features.</p>
<p>Choose up to five initially prioritised questions. Edit or reorder them and switch between chat and email. A request for delivery “within two weeks” keeps the relative wording and prompts for the start date.</p>
${pair(shot('export', 'The exact text can be reviewed before copying.'), '<div><h2>Export with context</h2><p>Choose the brief, checklist, client questions or annotated draft. The studio also offers a Markdown blueprint and a print view for saving a PDF. Review the contents before sharing.</p></div>')}`,
  ],
  [
    'BriefBuddy and discovery',
    'An assistant beside the brief',
    `
<p class="lead">BriefBuddy can explain a screen, suggest a next step or help a team test an idea. A suggestion stays separate from client evidence.</p>
${pair(shot('assistant', 'BriefBuddy with optional on-device AI.'), shot('plan', 'Readiness, risks and proposed phases.'))}
<h2>Explore an idea</h2>
<p>Describe the audience and problem. Review candidate features before adding them as proposals. Use the scope map to inspect a task’s source. Compare a client reply line by line. Save the current brief first, because applying a reply starts a new review.</p>
<h2>Check public sources with consent</h2>
<p>Approve generic keywords for GitHub or English Wikipedia. The comparison checks words in short descriptions. A missing keyword cannot establish that a competitor lacks a feature. Read the linked source before drawing conclusions.</p>
<h2>Understand the score</h2>
<p>Supported work, timing, budget, ownership of inputs and acceptance each contribute 20 points. A complete score still requires a human review of conflicts and approval.</p>
<aside>Local rules power the default guide. Free-form AI needs a compatible browser model or a trusted GGUF file. AI answers can be wrong.</aside>`,
  ],
  [
    'Accounts and storage',
    'From first draft to saved project',
    `
<p class="lead">Anyone can try a brief without signing in. An account lets a freelancer return to the same project when a client replies.</p>
<div class="steps"><b>My projects</b> &nbsp; → &nbsp; Dashboard &nbsp; / &nbsp; Library &nbsp; / &nbsp; Settings &nbsp; / &nbsp; Administration</div>
<h2>Personal dashboard and project library</h2>
<p>Register with email and password or sign in with Google or GitHub. Open a saved brief, update its checklist or duplicate it to explore a different scope. Archive completed work and bring it back when the client returns.</p>
<p>If a revision goes too far, restore one of the ten most recent earlier versions as a draft. Settings lets users edit their profile, download a JSON copy of their data or delete their account.</p>
<h2>Administrator dashboard</h2>
<p>Under My projects, choose Administration. The dashboard shows account and project totals, sign-up trends and suspended accounts. Administrators can identify accounts by ID and suspend or reactivate project storage.</p>
<aside><b>Access control</b><br>Supabase checks the signed-in session and administrator role before returning management data. The dashboard does not expose private briefs or grant administrators access to edit them.</aside>
<h2>What leaves the browser?</h2>
<p>React and TypeScript analyse the request locally. BriefReady warns about possible passwords, API keys, card numbers and contact details so users can edit the text first. Saving sends the request and review to Supabase. Clear Session leaves cloud copies intact.</p>
<p><a href="${site}#/account">Open My projects</a> &nbsp; · &nbsp; <a href="${repo}/blob/main/docs/CLOUD.md">Account and storage guide</a></p>`,
  ],
  [
    'Release checks  /  2 January 2027',
    'What we verified',
    `
<div class="stats"><div><b>83</b>unit and integration tests passed</div><div><b>18</b>scenarios per browser</div><div><b>4</b>browser configurations</div></div>
<h2>Authentication and permissions</h2>
<table>
<tr><th>Email and password</th><td>Supabase reported email, Google and GitHub enabled. Temporary accounts passed password sign-in checks. The browser workflow also covered sign-out.</td></tr>
<tr><th>Google and GitHub</th><td>Supabase confirmed a Google identity linked to the verified owner account. The owner confirmed GitHub sign-in.</td></tr>
<tr><th>Password recovery</th><td>The owner reported testing Forgot Password. After a routing fix, a simulated two-tab reset passed. The automated test did not verify email delivery.</td></tr>
<tr><th>Administration</th><td>Supabase confirmed the owner’s admin role. Temporary accounts passed tests for project isolation, admin restrictions, suspension and reactivation.</td></tr>
</table>
<h2>One failure and its repair</h2>
<p>“No online ordering, user accounts or delivery” previously produced two exclusions and confused ordering with payment. The corrected export lists all three. A second request for online orders without payment keeps ordering on the checklist and leaves checkout off it.</p>
<p>All 18 scenarios passed in Chromium, Edge, Firefox and WebKit. They include repeated analysis, empty and oversized inputs, source edits, clipboard fallback, selected accessibility checks and layouts from 320 to 1440 pixels.</p>
<aside>On 15 previously labelled messages, 104 of 104 quotes matched their source and 46 of 46 expected tasks were found. These are regression results. A matching quote alone cannot prove correct interpretation.</aside>
<p><a href="${checks}">Browser and build checks</a> &nbsp; · &nbsp; <a href="${repo}/blob/main/TESTING_REPORT.md">Testing details</a></p>`,
  ],
  [
    'Round 1 comparison and roadmap',
    'What changed and why',
    `
<p class="lead">A freelancer can still complete the entire original workflow as a guest. The team kept the rules local so a reviewer can trace a decision back to the client’s words.</p>
<h2>How the product works</h2>
<div class="steps">Validate input &nbsp; → &nbsp; Locate clauses &nbsp; → &nbsp; Check evidence &nbsp; → &nbsp; Review &nbsp; → &nbsp; Export</div>
<p>React and TypeScript share a review session. A custom splitter records character positions, even around emoji. The exporter checks each quotation again and withholds disputed tasks. Vite builds the site for GitHub Pages.</p>
<p>Compared with Round 1, reply comparison and saved versions help teams revisit a changing request. Optional Supabase storage replaces the local-only assumption for saved projects. BriefBuddy and research help explore alternatives. Their suggestions cannot establish client approval.</p>
<h2>Three priorities after submission</h2>
<table>
<tr><th>1 &nbsp; Measure usability</th><td>Run five paired manual and assisted tasks with volunteers. Record completion and time. No measured time savings or full accessibility certification are claimed.</td></tr>
<tr><th>2 &nbsp; Check vocabulary</th><td>Freeze a fresh set of retail and service requests before tuning. Track missed work and wrongly included tasks separately.</td></tr>
<tr><th>3 &nbsp; Test mixed languages</th><td>Start with English and Hindi. Bilingual reviewers should verify negation, dates and source positions before wider use.</td></tr>
</table>
<aside>English website requests work best. Check unfamiliar language and non-web requests manually. Antigravity and ChatGPT/Codex assisted with development, testing and documentation. QuantumMinds is responsible for the submission.</aside>
<p><a href="${repo}/blob/main/FEATURES.md">Features</a> &nbsp; · &nbsp; <a href="${repo}/blob/main/ARCHITECTURE.md">Architecture</a> &nbsp; · &nbsp; <a href="${repo}/blob/main/CHANGES_FROM_ROUND_1.md">Plan comparison</a> &nbsp; · &nbsp; <a href="${repo}/blob/main/ROADMAP.md">Roadmap</a></p>`,
  ],
];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  await page.setContent(`<html lang="en"><head><title>BriefReady 3.0 | Team QuantumMinds</title><style>
 @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#14233b;font:11.2pt/1.48 Arial,sans-serif}
 section{background:#fffaf1;width:210mm;height:297mm;padding:16mm 17mm;position:relative;break-after:page;border-top:5px solid #e5a061}
 section:first-child{background:#071329;color:#ffe6c5}section:last-child{break-after:auto}
 header,footer{display:flex;justify-content:space-between;letter-spacing:1.35px;text-transform:uppercase;font-size:8pt;font-weight:bold}
 footer{position:absolute;bottom:11mm;left:17mm;right:17mm;border-top:1px solid #bd905e;padding-top:10px}
 h1{font:normal 30pt/1.12 Georgia,serif;margin:26px 0 16px;letter-spacing:-1px}
 section:first-child h1{font-size:46pt;margin-bottom:8px}
 h2{font-size:14pt;margin:20px 0 6px}p{margin:8px 0 13px}.lead{font-size:13pt;line-height:1.42}
 figure{margin:19px 0 13px}img{display:block;width:100%;border-radius:11px;border:1px solid #ba98694d}
 figcaption{font-size:9pt;margin-top:7px}a{font-weight:bold;color:#853910}section:first-child a{color:#ffce90}
 .pair{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:center}
 aside{padding:14px 17px;border-left:4px solid #c5732c;background:#ffedd5;font-size:10pt;margin:17px 0}
 .steps,.stats{background:#10213b;color:#ffe6c5;padding:17px;border-radius:9px;margin:22px 0}.stats{display:grid;grid-template-columns:1fr 1fr 1fr;font-size:10pt;gap:19px}.stats b{display:block;font:26pt Georgia;color:#ffbc7c}table{border-collapse:collapse;font-size:10.6pt}th,td{text-align:left;vertical-align:top;padding:11px 5px;border-bottom:1px solid #ddc7ab}th{width:29%;color:#843a13}section:nth-child(n+5) h1{font-size:27pt}</style></head><body>${report.map(([tag, title, body], i) => '<section><header><span>BuildX MeetAndHack</span><span>' + tag + '</span></header><h1>' + title + '</h1>' + body + '<footer><span>QuantumMinds &nbsp; / &nbsp; BriefReady</span><span>0' + (i + 1) + ' &nbsp; / &nbsp; ' + String(report.length).padStart(2, '0') + '</span></footer></section>').join('')}</body></html>`);
  const gaps = await page.evaluate(() =>
    Array.from(document.querySelectorAll('footer'), (f) =>
      Math.round(
        f.getBoundingClientRect().top - f.previousElementSibling.getBoundingClientRect().bottom,
      ),
    ),
  );
  console.log('Footer clearances', gaps);
  if (Math.min(...gaps) < 5) throw new Error('Page overflow');
  await page.pdf({
    path: 'docs/BriefReady_Final_Submission.pdf',
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
  });
} finally {
  await browser.close();
}
