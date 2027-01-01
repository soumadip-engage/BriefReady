import fs from 'node:fs';
import { chromium } from '@playwright/test';
const site = 'https://soumadip-engage.github.io/BriefReady/';
const repo = 'https://github.com/soumadip-engage/BriefReady';
const checks = repo + '/actions/runs/53125538193';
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
    'BriefReady 2.0',
    `
<p class="lead">A freelancer can turn a client message into a brief, check what the client actually agreed to and send back the questions that still matter.</p>
${shot('landing', 'The interactive demo uses the same analysis rules as the workspace.')}
<h2>Team QuantumMinds</h2>
<p><b>Soumadip Das</b> · Team lead, architecture, analysis and integration<br>
<b>Shubham Mukharjee</b> · Interface design and frontend development<br>
<b>Tridip Debroy</b> · Research, quality assurance and repository management</p>
<p><a href="${site}">Open the live application</a> &nbsp; &nbsp; <a href="${repo}">Browse the source</a></p>`,
  ],
  [
    'The problem',
    'What did the client agree to?',
    `
<p class="lead">“Maybe add booking later” can become an expensive promise if a team puts it on a delivery checklist. BriefReady keeps the original wording beside each decision.</p>
${shot('review', 'Café example • Five confirmed findings, three unclear items and six missing decisions.')}
<h2>Try a change that the client never requested</h2>
<p><b>01 &nbsp; Review.</b> Choose Try Example. Select the page count and use Show source to locate the words “two-page” in the original message.</p>
<p><b>02 &nbsp; Edit.</b> Change two pages to five. The original quote no longer supports the edit. The task is paused and the team can ask the client to confirm.</p>
<p><b>03 &nbsp; Recover.</b> Restore the original value. Recheck the task and remove any outdated follow-up before sending the brief.</p>`,
  ],
  [
    'Core workflow',
    'From evidence to handoff',
    `
<p class="lead">Each output answers a different question. What is in scope? What can we start? What do we need to ask?</p>
${pair(shot('checklist', 'Deliverables grouped by readiness.'), shot('questions', 'Editable follow-up with a client preview.'))}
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
    'Engineering and verification',
    'How we checked the release',
    `
<p class="lead">React and TypeScript run in the browser. Vite builds static files for GitHub Pages. No account or paid API is needed.</p>
<h2>Privacy boundaries</h2>
<p>Client text remains in the active session. Local warnings flag likely secrets and contact details before analysis. Public research runs in a separate document and sends approved keywords to the selected provider. Downloads and provider logs are outside Clear Session.</p>
<h2>Release evidence</h2>
<p><b>74 unit and integration tests passed. All 52 browser checks passed across Chromium, Edge, Firefox and WebKit.</b></p>
<p>All 15 live Chromium checks passed, including a batch of 15 client messages. GitHub and Wikipedia returned results. A separately loaded SmolLM2 model generated a reply, though its advice was generic.</p>
<p>Lighthouse performance reached 97 on the deployed revision, versus 75 on the PR and 84 on the branch. All three scored 100 for accessibility and best practices, 91 for SEO and zero layout shift.</p>
<p>Replay initially failed during a scroll transition. Moving the animation to the accompanying text kept the interactive controls stable on retest.</p>
<h2>What remains unverified</h2>
<p>English website requests are the strongest fit. Other projects require manual review. Automated accessibility scans cover selected flows. The five-person pilot has no recorded outcomes, so the team makes no claim about time saved.</p>
<aside>Antigravity and ChatGPT/Codex assisted with development, verification and documentation. The team is responsible for reviewing the outputs.</aside>
<p><a href="${checks}">Build checks</a> &nbsp; <a href="${repo}/blob/main/TESTING_REPORT.md">Test report</a> &nbsp; <a href="${repo}/blob/main/CHANGES_FROM_ROUND_1.md">Round 1 comparison</a></p>`,
  ],
];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  await page.setContent(`<html lang="en"><head><title>BriefReady 2.0 | Team QuantumMinds</title><style>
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
 </style></head><body>${report.map(([tag, title, body], i) => '<section><header><span>BuildX MeetAndHack</span><span>' + tag + '</span></header><h1>' + title + '</h1>' + body + '<footer><span>QuantumMinds &nbsp; / &nbsp; BriefReady</span><span>0' + (i + 1) + ' &nbsp; / &nbsp; 05</span></footer></section>').join('')}</body></html>`);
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
