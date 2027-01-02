# BriefReady 3.0 · Next three priorities

The shipping workflow covers English website briefs, evidence checks, client questions and export. Reply comparison, project history, Markdown, print-to-PDF, optional accounts, device inference and public research already exist. See [implemented features](FEATURES.md).

## 1. Validate the current workflow with freelancers

Run the [matched pilot](docs/PILOT.md) with five consenting volunteers. Measure whether people can produce a usable client reply without help, then compare their manual and assisted times. Review mistakes before changing prompts. Also test keyboard navigation and screen-reader announcements through export.

**Decision point.** Publish the completion count, median difference and failed tasks. The original targets are four of five unaided completions and 25% median time saving. These remain unmeasured. Fix blockers and repeat the affected tasks before claiming a benefit.

## 2. Check unfamiliar commercial wording

The bakery case showed why ordering, payment and delivery need separate decisions. Collect newly authored, anonymised requests across food service, retail and a non-web category. Have two reviewers label inclusions, exclusions and future work independently. Resolve disagreements and freeze a separate evaluation set before tuning.

**Decision point.** Report recall and unsupported active tasks by category. Require exact quote agreement and no known excluded tasks in the checklist on that set. Keep unfamiliar requests under manual review until those checks hold.

## 3. Validate multilingual evidence handling

Start with English and Hindi mixed in the same message. Test negation, amounts, dates and character offsets with bilingual reviewers. Compare results with the English baseline before considering Bengali or additional domains.

**Decision point.** Release a language only after checking every evidence span and publishing the reviewed error cases. A translation alone must never establish agreement.

Shared client approvals and team workspaces remain outside this release. They would require separate consent and access controls.
