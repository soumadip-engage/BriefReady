import fs from 'node:fs';
import { chromium } from '@playwright/test';
const site = 'https://soumadip-engage.github.io/BriefReady/';
const repo = 'https://github.com/soumadip-engage/BriefReady';
const checks = repo + '/actions/runs/53215610926';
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
<p class="lead">A freelancer can turn a client message into a brief, check what the client actually agreed to and send back the questions that still matter.</p>
${shot('landing-dark', 'Dark mode uses charcoal panels and blue controls. The demo runs the same analysis as the workspace.')}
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
${pair(shot('assistant', 'Chat and optional device AI.'), shot('plan', 'Readiness, risks and proposed phases.'))}
<h2>Explore an idea</h2>
<p>Describe the audience and problem. Review candidate features before adding them as proposals. Use the scope map to inspect the source behind a task, or compare a reply line by line before accepting changes.</p>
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
<div class="stats"><div><b>74</b>unit and integration tests passed</div><div><b>4</b>browser suites passed</div><div><b>15</b>client messages checked live</div></div>
<h2>Authentication and permissions</h2>
<table>
<tr><th>Email and password</th><td>Supabase reported email, Google and GitHub enabled. Temporary accounts passed password sign-in checks. The browser workflow also covered sign-out.</td></tr>
<tr><th>Google and GitHub</th><td>Supabase confirmed a Google identity linked to the verified owner account. The owner confirmed GitHub sign-in.</td></tr>
<tr><th>Password recovery</th><td>The owner reported testing Forgot Password. After a routing fix, a simulated two-tab reset passed. The automated test did not verify email delivery.</td></tr>
<tr><th>Administration</th><td>Supabase confirmed the owner’s admin role. Temporary accounts passed tests for project isolation, admin restrictions, suspension and reactivation.</td></tr>
</table>
<h2>Production checks for the 3.0 release</h2>
<p>All six checks passed on pull request #11, including Lighthouse and browser runs in Chromium, Edge, Firefox and WebKit. GitHub Pages deployed commit <b>58c6d9f</b>.</p>
<p>All five live Chromium workflows passed. They covered the 15 messages, editing, follow-up questions, clipboard actions, redaction, sample requests, filters, task updates and narrow screens.</p>
<aside>English website briefs work best. Other projects need manual review. Antigravity and ChatGPT/Codex assisted with development, testing and documentation. Team QuantumMinds is responsible for the final work.</aside>
<p><a href="${checks}">Build checks</a> &nbsp; · &nbsp; <a href="${repo}/actions/runs/53219427875">Deployment</a> &nbsp; · &nbsp; <a href="${repo}/blob/main/CHANGES_FROM_ROUND_1.md">Round 1 comparison</a></p>`,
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
 .steps,.stats{background:#10213b;color:#ffe6c5;padding:17px;border-radius:9px;margin:22px 0}.stats{display:grid;grid-template-columns:1fr 1fr 1fr;font-size:10pt;gap:19px}.stats b{display:block;font:26pt Georgia;color:#ffbc7c}table{border-collapse:collapse;font-size:10.6pt}th,td{text-align:left;vertical-align:top;padding:11px 5px;border-bottom:1px solid #ddc7ab}th{width:29%;color:#843a13}section:nth-child(n+5) h1{font-size:27pt}</style></head><body>${report.map(([tag, title, body], i) => '<section><header><span>BuildX MeetAndHack</span><span>' + tag + '</span></header><h1>' + title + '</h1>' + body + '<footer><span>QuantumMinds &nbsp; / &nbsp; BriefReady</span><span>0' + (i + 1) + ' &nbsp; / &nbsp; 06</span></footer></section>').join('')}</body></html>`);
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
