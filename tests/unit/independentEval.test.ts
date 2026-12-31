import { describe, expect, it } from 'vitest';
import { analyzeRequest } from '../../src/engine/analyze';
import { isEligibleChecklistTask, verifyFindingEvidence } from '../../src/engine/evidenceVerifier';
import { buildExportPayload } from '../../src/engine/exporter';

/**
 * Independent Phase 2 evaluation set: 15 brand-new realistic client requests
 * NOT present in tests/fixtures/syntheticRequests.ts.
 * Ground-truth expected in-scope builder tasks, exclusions, and conflicts are
 * defined manually before running the engine so recall, evidence match, and
 * unsupported-confirmation rates are measured honestly.
 */
interface IndependentCase {
  id: string;
  label: string;
  input: string;
  expectedBuilderTasks: string[]; // key or category expected as active confirmed task
  mustNotBeActiveTasks: string[]; // key that MUST NOT appear as active confirmed builder task
  expectClientOwner?: boolean;
  expectConflictTopics?: string[];
  expectQuality?: 'valid' | 'short' | 'irrelevant' | 'malformed';
}

export const INDEPENDENT_CASES: IndependentCase[] = [
  {
    id: 'IND-01',
    label: 'Bakery email with messy formatting & emoji',
    input:
      'Hey! 🥐 We run Sunrise Bakery and need a 3-page site (Home, Menu, Contact) with a menu and contact form. We will send bakery photos and prices next Monday. Please skip online ordering and payments for now. Maybe table booking in phase 2 after launch! Hope to go live soon.',
    expectedBuilderTasks: ['page_count', 'menu', 'contact_form'],
    mustNotBeActiveTasks: ['payments', 'booking'],
    expectClientOwner: true,
    expectConflictTopics: [],
  },
  {
    id: 'IND-02',
    label: 'Yoga studio with WhatsApp + testimonials + conditional blog',
    input:
      'Looking for a clean 5-page website for our yoga studio with testimonials, FAQ section, and a WhatsApp button. If time permits we could add a blog later. No user login needed. We already have logo and class photos. Budget around $900.',
    expectedBuilderTasks: ['page_count', 'reviews', 'faq', 'live_chat'],
    mustNotBeActiveTasks: ['blog', 'user_accounts'],
    expectClientOwner: true,
  },
  {
    id: 'IND-03',
    label: 'Plumber landing page with click-to-call / contact form & firm deadline',
    input:
      'Build a single-page landing page for my plumbing business with a contact form, Google Map, and mobile-responsive design. Test inquiry must arrive at jobs@pipefix.example before sign-off. Must launch by 20 January 2027. No newsletter.',
    expectedBuilderTasks: ['page_count', 'contact_form', 'map', 'responsive'],
    mustNotBeActiveTasks: ['newsletter'],
  },
  {
    id: 'IND-04',
    label: 'Real contradiction on menu + client-provided copy',
    input:
      'Create a 2-page restaurant site with a menu and gallery. Do not include a menu in the initial release. Copy will be provided by our manager.',
    expectedBuilderTasks: ['page_count', 'gallery'],
    mustNotBeActiveTasks: ['menu'],
    expectConflictTopics: ['menu'],
    expectClientOwner: true,
  },
  {
    id: 'IND-05',
    label: 'SaaS waitlist page in React with analytics and GDPR',
    input:
      'Need a modern 2-page React landing page with a newsletter signup, Google Analytics, GDPR cookie banner, and fast-loading pages. No shopping cart or payments.',
    expectedBuilderTasks: ['page_count', 'newsletter', 'analytics', 'security', 'performance'],
    mustNotBeActiveTasks: ['payments'],
  },
  {
    id: 'IND-06',
    label: 'Photographer portfolio with gallery & excluded contact form',
    input:
      'Build a minimal 4-page photography portfolio with a photo gallery, Instagram links, and SEO setup. Without a contact form — visitors should email me directly.',
    expectedBuilderTasks: ['page_count', 'gallery', 'social_links', 'seo'],
    mustNotBeActiveTasks: ['contact_form'],
  },
  {
    id: 'IND-07',
    label: 'Coach website asking for login + instant booking vs phase 1 exclusion',
    input:
      'We need a 6-page coaching website with appointment booking, blog, and a contact form. Actually, hold off on appointment booking in version 1. Maybe add user accounts in version 2.',
    expectedBuilderTasks: ['page_count', 'blog', 'contact_form'],
    mustNotBeActiveTasks: ['booking', 'user_accounts'],
    expectConflictTopics: ['booking'],
  },
  {
    id: 'IND-08',
    label: 'Multi-language NGO site with accessibility & zero payment',
    input:
      'Create a 7-page nonprofit website supporting multilingual support (Spanish and English), WCAG 2.1 AA accessibility, FAQ, and newsletter. We will supply all translations and text. No credit cards or checkout.',
    expectedBuilderTasks: ['page_count', 'multilingual', 'accessibility', 'faq', 'newsletter'],
    mustNotBeActiveTasks: ['payments'],
    expectClientOwner: true,
  },
  {
    id: 'IND-09',
    label: 'Forwarded email containing quoted competitor feature',
    input:
      'Hi, please build a 3-page consulting website with a contact form and testimonials. For example, "add live chat and online payments" is what a big competitor has, not us.',
    expectedBuilderTasks: ['page_count', 'contact_form', 'reviews'],
    mustNotBeActiveTasks: ['live_chat', 'payments'],
  },
  {
    id: 'IND-10',
    label: 'Shopify request with conflicting page counts',
    input:
      'Build a 4-page Shopify website with site search and FAQ section. Wait, make it a 8-page website instead. Our founder approves the final review.',
    expectedBuilderTasks: ['search', 'faq'],
    mustNotBeActiveTasks: ['page_count'],
    expectConflictTopics: ['page count'],
  },
  {
    id: 'IND-11',
    label: 'Vague startup pitch with zero firm scope',
    input: 'We need a stunning, user-friendly, premium, modern site ASAP!',
    expectedBuilderTasks: [],
    mustNotBeActiveTasks: ['booking', 'payments', 'contact_form', 'menu'],
  },
  {
    id: 'IND-12',
    label: 'Passive exclusion phrasing: "won’t need" and "leave out"',
    input:
      'Build a 2-page florist website with a photo gallery and contact form. We won’t need online payments. Please leave out a blog.',
    expectedBuilderTasks: ['page_count', 'gallery', 'contact_form'],
    mustNotBeActiveTasks: ['payments', 'blog'],
  },
  {
    id: 'IND-13',
    label: 'Mixed client + builder clause with straight apostrophe',
    input:
      "I'll provide the logo and text. Please build a 3-page law firm website with a contact form, map embed, and SSL.",
    expectedBuilderTasks: ['page_count', 'contact_form', 'map', 'security'],
    mustNotBeActiveTasks: ['payments', 'booking'],
    expectClientOwner: true,
  },
  {
    id: 'IND-14',
    label: 'Non-project chat message',
    input: 'Running 10 minutes late to lunch, grab me an iced coffee please!',
    expectedBuilderTasks: [],
    mustNotBeActiveTasks: ['menu', 'booking', 'payments'],
    expectQuality: 'irrelevant',
  },
  {
    id: 'IND-15',
    label: 'Real-world Webflow redesign with 2 conflicting dates & XSS probe',
    input:
      'Redesign our 5-page Webflow site with a blog, SEO setup, and Google Analytics. <img src=x onerror=alert(1)> Must launch by 12 January 2027. Actually, must launch by 30 January 2027. Budget is £2,400.',
    expectedBuilderTasks: ['page_count', 'blog', 'seo', 'analytics'],
    mustNotBeActiveTasks: ['payments'],
    expectConflictTopics: ['delivery date'],
  },
];

describe('Phase 2 Independent Evaluation (15 brand-new unseen requests)', () => {
  it('measures honest recall, exact evidence match, and unsupported-confirmation rates', () => {
    let totalExpectedTasks = 0;
    let totalMatchedTasks = 0;
    let totalQuotedFindings = 0;
    let totalExactEvidenceMatches = 0;
    let totalMissingWithInventedQuote = 0;
    let totalUnsupportedConfirmedTasks = 0;
    const misses: string[] = [];
    const falsePositives: string[] = [];

    for (const tc of INDEPENDENT_CASES) {
      const res = analyzeRequest(tc.input, 1);
      expect(res.ok).toBe(true);
      if (!res.ok) continue;

      const { result } = res;
      if (tc.expectQuality) {
        expect(result.inputQuality, tc.id).toBe(tc.expectQuality);
      }

      // Check evidence integrity on every finding
      for (const f of result.findings) {
        const chk = verifyFindingEvidence(result.originalText, f);
        if (f.status === 'missing') {
          if (f.originalQuote !== null || f.sourceStart !== null || f.sourceEnd !== null) {
            totalMissingWithInventedQuote += 1;
          }
        } else {
          totalQuotedFindings += 1;
          if (chk === 'verified') {
            totalExactEvidenceMatches += 1;
          }
        }
      }

      const activeTasks = result.findings.filter((f) =>
        isEligibleChecklistTask(f, result.originalText),
      );
      const activeKeys = new Set(
        activeTasks.flatMap((t) => [t.featureKey, t.category].filter(Boolean) as string[]),
      );

      for (const expectedKey of tc.expectedBuilderTasks) {
        totalExpectedTasks += 1;
        if (activeKeys.has(expectedKey)) {
          totalMatchedTasks += 1;
        } else {
          misses.push(`${tc.id} missed "${expectedKey}" (got: ${Array.from(activeKeys).join(', ')})`);
        }
      }

      for (const forbidden of tc.mustNotBeActiveTasks) {
        if (activeKeys.has(forbidden)) {
          totalUnsupportedConfirmedTasks += 1;
          falsePositives.push(`${tc.id} wrongly confirmed "${forbidden}" as active checklist task`);
        }
      }

      if (tc.expectClientOwner) {
        const hasClient = result.findings.some((f) => f.owner === 'client' && f.status !== 'missing');
        if (!hasClient) misses.push(`${tc.id} missed client ownership`);
      }

      if (tc.expectConflictTopics) {
        const gotTopics = result.conflicts.map((c) => c.topic);
        for (const t of tc.expectConflictTopics) {
          if (!gotTopics.includes(t)) {
            misses.push(`${tc.id} missed conflict "${t}" (got: ${gotTopics.join(', ')})`);
          }
        }
        if (tc.expectConflictTopics.length === 0 && gotTopics.length > 0) {
          falsePositives.push(`${tc.id} raised unexpected conflict: ${gotTopics.join(', ')}`);
        }
      }

      // Check checklist export never includes forbidden items when no conflict
      if (!tc.expectConflictTopics?.length) {
        const chkExport = buildExportPayload(result, 'checklist');
        expect(chkExport.mismatchCount).toBe(0);
      }
    }

    const recall = totalExpectedTasks === 0 ? 1 : totalMatchedTasks / totalExpectedTasks;
    const exactMatchRate =
      totalQuotedFindings === 0 ? 1 : totalExactEvidenceMatches / totalQuotedFindings;

    console.info('--- INDEPENDENT 15-CASE METRICS ---');
    console.info(
      `Task recall: ${totalMatchedTasks}/${totalExpectedTasks} (${(recall * 100).toFixed(1)}%)`,
    );
    console.info(
      `Exact evidence match: ${totalExactEvidenceMatches}/${totalQuotedFindings} (${(exactMatchRate * 100).toFixed(1)}%)`,
    );
    console.info(`Missing with invented quote: ${totalMissingWithInventedQuote}`);
    console.info(`Unsupported confirmed tasks (false positives): ${totalUnsupportedConfirmedTasks}`);
    if (misses.length) console.info('Misses:\n - ' + misses.join('\n - '));
    if (falsePositives.length) console.info('False positives:\n - ' + falsePositives.join('\n - '));

    expect(totalMissingWithInventedQuote).toBe(0);
    expect(exactMatchRate).toBe(1);
    expect(totalUnsupportedConfirmedTasks).toBe(0);
    expect(recall).toBeGreaterThanOrEqual(0.85);
  });
});
