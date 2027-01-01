import { describe, expect, it } from 'vitest';
import { analyzeRequest } from '../../src/engine/analyze';
import { isEligibleChecklistTask, verifyFindingEvidence } from '../../src/engine/evidenceVerifier';
import { buildExportPayload } from '../../src/engine/exporter';

/**
 * 15 targeted regression & edge-case test messages for:
 *  1. List negation ("We do not need a blog, gallery or login", "No blog, gallery or login",
 *     "without X, Y and Z", "but" clauses, contractions).
 *  2. Durations as deadlines ("in 10 days", "within 2 weeks", "in one month").
 *  3. Non-website requests ("Build an Android app for attendance", etc.).
 *  4. Sensitive information warnings (password, API key, card number, email, phone).
 */

describe('Fix 1 — List negation, without-lists, but-clauses, and contractions', () => {
  it('FIX1-01: "We do not need a blog, gallery or login" excludes all three from checklist', () => {
    const input =
      'Build a 3-page website with a contact form. We do not need a blog, gallery or login.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const checklist = res.result.findings.filter((f) =>
      isEligibleChecklistTask(f, res.result.originalText),
    );
    const checklistKeys = checklist.map((f) => f.featureKey ?? f.category);
    expect(checklistKeys).toContain('contact_form');
    expect(checklistKeys).not.toContain('blog');
    expect(checklistKeys).not.toContain('gallery');
    expect(checklistKeys).not.toContain('user_accounts');

    for (const key of ['blog', 'gallery', 'user_accounts']) {
      const excluded = res.result.findings.find(
        (f) => f.featureKey === key && f.inclusion === 'excluded',
      );
      expect(excluded, `Expected "${key}" to be excluded`).toBeDefined();
      expect(verifyFindingEvidence(input, excluded!)).toBe('verified');
    }

    const exportText = buildExportPayload(res.result, 'checklist').content.toLowerCase();
    expect(exportText).not.toContain('blog');
    expect(exportText).not.toContain('gallery');
    expect(exportText).not.toContain('login');
  });

  it('FIX1-02: "No blog, gallery or login" excludes all three', () => {
    const input = 'Build a 2-page portfolio. No blog, gallery or login.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    for (const key of ['blog', 'gallery', 'user_accounts']) {
      expect(
        res.result.findings.some((f) => f.featureKey === key && f.inclusion === 'excluded'),
        `Expected "${key}" excluded`,
      ).toBe(true);
      expect(
        res.result.findings.some(
          (f) => f.featureKey === key && isEligibleChecklistTask(f, res.result.originalText),
        ),
      ).toBe(false);
    }
  });

  it('FIX1-03: "without X, Y and Z" excludes all three items', () => {
    const input = 'Create a 4-page business website without payments, booking, and newsletter.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    for (const key of ['payments', 'booking', 'newsletter']) {
      expect(
        res.result.findings.some((f) => f.featureKey === key && f.inclusion === 'excluded'),
        `Expected "${key}" excluded`,
      ).toBe(true);
      expect(
        res.result.findings.some(
          (f) => f.featureKey === key && isEligibleChecklistTask(f, res.result.originalText),
        ),
      ).toBe(false);
    }
  });

  it('FIX1-04: "but" clause stops negation ("no blog but add a gallery")', () => {
    const input = 'Build a 2-page website with no blog but add a gallery.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(
      res.result.findings.some((f) => f.featureKey === 'blog' && f.inclusion === 'excluded'),
    ).toBe(true);
    expect(
      res.result.findings.some(
        (f) => f.featureKey === 'gallery' && isEligibleChecklistTask(f, res.result.originalText),
      ),
    ).toBe(true);
  });

  it('FIX1-05: contractions ("don’t need a blog, gallery or login") exclude all three', () => {
    const input = "Build a 2-page website. We don't need a blog, gallery or login.";
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    for (const key of ['blog', 'gallery', 'user_accounts']) {
      expect(
        res.result.findings.some((f) => f.featureKey === key && f.inclusion === 'excluded'),
        `Expected "${key}" excluded`,
      ).toBe(true);
    }
  });

  it('FIX1-06: "won\'t need" / "doesn\'t need" list negation + "but we do want" reset', () => {
    const input =
      "Build a 3-page site. We won't need live chat, blog, or payments, but we do want a contact form.";
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    for (const key of ['live_chat', 'blog', 'payments']) {
      expect(
        res.result.findings.some((f) => f.featureKey === key && f.inclusion === 'excluded'),
        `Expected "${key}" excluded`,
      ).toBe(true);
    }
    expect(
      res.result.findings.some(
        (f) =>
          f.featureKey === 'contact_form' && isEligibleChecklistTask(f, res.result.originalText),
      ),
    ).toBe(true);
  });
});

describe('Fix 2 — Duration expressions as deadlines (never invent calendar dates)', () => {
  it('FIX2-01: "in 10 days" is detected as duration deadline and asks for start date', () => {
    const input = 'Build a 2-page website with a menu in 10 days.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const timeline = res.result.findings.find((f) => f.category === 'timeline');
    expect(timeline).toBeDefined();
    expect(timeline?.status).toBe('unclear');
    expect(timeline?.datePrecision).toBe('ambiguous');
    expect(timeline?.originalQuote).toContain('in 10 days');
    // Must not invent a calendar year/date like 2027-01-10
    expect(timeline?.currentValue).not.toMatch(/\b202\d-\d{2}-\d{2}\b/);
    expect(res.result.questions.some((q) => /start date/i.test(q.text))).toBe(true);
  });

  it('FIX2-02: "within 2 weeks" is detected without inventing a date and asks for start date', () => {
    const input = 'Build a 3-page site with a contact form. Launch within 2 weeks.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const timeline = res.result.findings.find((f) => f.category === 'timeline');
    expect(timeline).toBeDefined();
    expect(timeline?.status).toBe('unclear');
    expect(timeline?.originalQuote?.toLowerCase()).toContain('within 2 weeks');
    expect(timeline?.currentValue).not.toMatch(/\b202\d-\d{2}-\d{2}\b/);
    expect(res.result.questions.some((q) => /start date/i.test(q.text))).toBe(true);
  });

  it('FIX2-03: "in one month" (word number) is detected as duration and asks for start date', () => {
    const input = 'Create a portfolio website with a gallery. Ready in one month.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const timeline = res.result.findings.find((f) => f.category === 'timeline');
    expect(timeline).toBeDefined();
    expect(timeline?.status).toBe('unclear');
    expect(timeline?.originalQuote?.toLowerCase()).toContain('in one month');
    expect(timeline?.currentValue).not.toMatch(/\b202\d-\d{2}-\d{2}\b/);
    expect(res.result.questions.some((q) => /start date/i.test(q.text))).toBe(true);
  });
});

describe('Fix 3 — Non-website requests get general missing decisions, questions & scope notice', () => {
  it.each([
    'Build an Android app for attendance.',
    'Build an Android attendance app.',
    'Build an iOS fitness tracking application.',
  ])('FIX3-01: %s produces general missing decisions and notice', (input) => {
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.result.isWebProject).toBe(false);
    expect(res.result.warnings.some((w) => /website/i.test(w) && /manual review/i.test(w))).toBe(
      true,
    );

    const missingTitles = res.result.findings
      .filter((f) => f.status === 'missing')
      .map((f) => f.title.toLowerCase());
    expect(missingTitles.some((t) => /feature|scope/i.test(t))).toBe(true);
    expect(missingTitles.some((t) => /user|audience|role/i.test(t))).toBe(true);
    expect(missingTitles.some((t) => /timeline|deadline/i.test(t))).toBe(true);
    expect(missingTitles.some((t) => /budget/i.test(t))).toBe(true);
    expect(missingTitles.some((t) => /acceptance|approval/i.test(t))).toBe(true);

    // Every missing decision must have NO invented quote
    for (const m of res.result.findings.filter((f) => f.status === 'missing')) {
      expect(m.originalQuote).toBeNull();
      expect(m.sourceStart).toBeNull();
      expect(m.sourceEnd).toBeNull();
    }

    expect(res.result.questions.length).toBeGreaterThanOrEqual(4);
    expect(res.result.questions.some((q) => /feature/i.test(q.text))).toBe(true);
    expect(res.result.questions.some((q) => /user|role/i.test(q.text))).toBe(true);
    expect(res.result.questions.some((q) => /deadline|launch|timeline/i.test(q.text))).toBe(true);
    expect(res.result.questions.some((q) => /budget/i.test(q.text))).toBe(true);
    expect(res.result.questions.some((q) => /accept|complete|sign off/i.test(q.text))).toBe(true);
  });

  it('FIX3-02: Desktop inventory tool request also gets general missing decisions & notice', () => {
    const input = 'Develop a desktop software tool to track warehouse inventory offline.';
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.result.isWebProject).toBe(false);
    expect(res.result.warnings.some((w) => /website/i.test(w) && /manual review/i.test(w))).toBe(
      true,
    );
    expect(res.result.findings.filter((f) => f.status === 'missing').length).toBeGreaterThanOrEqual(
      4,
    );
    expect(res.result.questions.length).toBeGreaterThanOrEqual(4);
  });
});

describe('Fix 4 — Sensitive data warnings (never echo secret values)', () => {
  it('FIX4-01: detects possible password without echoing the secret', () => {
    const secret = 'Sup3rS3cr3t!Pass99';
    const input = `Build a 2-page website. Admin password: ${secret}`;
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const warningText = res.result.warnings.join(' ');
    expect(warningText.toLowerCase()).toContain('password');
    expect(warningText).not.toContain(secret);
  });

  it('FIX4-02: detects possible API key without echoing the key', () => {
    const key = 'sk-proj-1234567890abcdefghijklmnop';
    const input = `Build a 2-page website using API key ${key}.`;
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const warningText = res.result.warnings.join(' ');
    expect(warningText.toLowerCase()).toContain('api key');
    expect(warningText).not.toContain(key);
  });

  it('FIX4-03: detects possible card number (Luhn valid) without echoing digits', () => {
    const card = '4532 0151 1283 0366';
    const input = `Build a 2-page website. Charge my card ${card} later.`;
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const warningText = res.result.warnings.join(' ');
    expect(warningText.toLowerCase()).toContain('card number');
    expect(warningText).not.toContain('4532');
    expect(warningText).not.toContain('0366');
  });

  it('FIX4-04: detects email address and phone number without echoing raw values', () => {
    const email = 'private.owner@example-cafe.com';
    const phone = '+91 98765 43210';
    const input = `Build a 2-page website. Reach me at ${email} or ${phone}.`;
    const res = analyzeRequest(input, 1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const warningText = res.result.warnings.join(' ').toLowerCase();
    expect(warningText).toContain('email');
    expect(warningText).toContain('phone');
    expect(warningText).not.toContain(email);
    expect(warningText).not.toContain('98765');
  });
});
