import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 640 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

test.describe('BriefReady E2E, Accessibility, Privacy & Responsiveness', () => {
  test('Full fresh-visit user workflow with zero console errors and zero external requests', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const externalRequests: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /from unclear requests to actionable project briefs/i }),
    ).toBeVisible();
    // Wait for entrance motion animations to settle at opacity: 1 before contrast scan
    await page.waitForTimeout(800);

    // Axe accessibility check on landing page
    const landingA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(landingA11y.violations).toEqual([]);

    // Capture landing screenshot
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: 'docs/screenshots/01-landing-light.png', fullPage: true });

    // Click Try Example -> real engine analyzes café demo request
    await page.getByRole('button', { name: /try example/i }).first().click();
    await expect(page.getByRole('heading', { name: /café website/i })).toBeVisible();

    // Highlight source evidence for booking (Innovation 1)
    const bookingCard = page.getByRole('article', {
      name: /booking \/ reservation functionality/i,
    });
    await bookingCard.getByRole('button', { name: /possible interpretations/i }).click();
    await expect(bookingCard.getByText(/simple booking request form/i)).toBeVisible();

    // Highlight source on Contact Form & inspect Acceptance (Innovation 3)
    const contactCard = page.getByRole('article', { name: /contact form$/i });
    await contactCard.getByRole('button', { name: /completion & acceptance prompts/i }).click();
    await expect(contactCard.getByText(/suggested completion checks to confirm/i)).toBeVisible();

    // Highlight source on desktop split view
    await bookingCard.getByRole('button', { name: /show source/i }).click();
    await expect(page.locator('mark.evidence-unclear')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    await page.screenshot({ path: 'docs/screenshots/02-review-dashboard.png', fullPage: true });

    // Axe accessibility check on review dashboard
    const reviewA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(reviewA11y.violations).toEqual([]);

    // Innovation 2: edit 2 pages -> 5 pages
    await page.getByRole('button', { name: /edit page count & website build/i }).click();
    const editBox = page.getByLabel(/edit requirement/i);
    await editBox.fill('Build a five-page website');
    await page.getByRole('button', { name: /save & verify evidence/i }).click();
    await expect(page.getByRole('alert')).toContainText(/from 2 to 5/i);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'docs/screenshots/03-evidence-drift.png', fullPage: true });

    // Brief Editor
    await page.getByRole('link', { name: /^brief$/i }).click();
    await expect(page.getByRole('heading', { name: /café website/i })).toBeVisible();
    const briefPreview = await page
      .getByLabel(/live project brief copy preview/i)
      .inputValue();
    expect(briefPreview.split('11. OPEN DECISIONS')[0]).not.toMatch(/five-page/i);
    expect(briefPreview).toContain('Pending proposal (not confirmed)');
    expect(briefPreview).not.toContain('Future possibility: Possible future scope:');
    const briefA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(briefA11y.violations).toEqual([]);
    await page.screenshot({ path: 'docs/screenshots/04-brief-editor.png', fullPage: true });

    // Deliverables Checklist (5-page task must be paused!)
    await page.getByRole('link', { name: /checklist/i }).click();
    await expect(page.getByText(/paused \/ withheld tasks/i)).toBeVisible();
    const checklistA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(checklistA11y.violations).toEqual([]);
    await page.screenshot({ path: 'docs/screenshots/05-checklist-paused.png', fullPage: true });

    // Restore Original inside Checklist
    await page.getByRole('button', { name: /restore original/i }).click();
    await expect(page.getByLabel(/^2 pages$/i)).toBeVisible();
    await page.getByLabel(/^2 pages$/i).check();
    await expect(page.getByText(/1 of 3 active tasks completed/i)).toBeVisible();

    // Client Questions
    await page.getByRole('link', { name: /questions/i }).click();
    await expect(page.getByRole('heading', { name: /client follow-up builder/i })).toBeVisible();
    const questionsA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(questionsA11y.violations).toEqual([]);
    await page.screenshot({ path: 'docs/screenshots/06-questions.png', fullPage: true });

    // Export page (check all 4 tabs + dark mode screenshot)
    await page.getByRole('link', { name: /^export$/i }).click();
    await expect(page.getByRole('heading', { name: /copy verified outputs/i })).toBeVisible();
    await page.getByRole('tab', { name: /annotated draft/i }).click();
    await expect(page.getByLabel(/annotated draft.*preview/i)).toBeVisible();
    const exportA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(exportA11y.violations).toEqual([]);
    await page.screenshot({ path: 'docs/screenshots/07-export-preview.png', fullPage: true });

    // Privacy page
    await page.getByRole('link', { name: /privacy & security/i }).first().click();
    await expect(page.getByRole('heading', { name: /privacy & security boundaries/i })).toBeVisible();
    const privacyA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(privacyA11y.violations).toEqual([]);

    // Toggle dark mode & verify Accessibility on landing dark mode
    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await page.goto('/#/');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'docs/screenshots/08-landing-dark.png', fullPage: true });
    const darkA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(darkA11y.violations).toEqual([]);

    // Verify private request NEVER landed in localStorage, sessionStorage, or URL
    const storageDump = await page.evaluate(() => ({
      ls: JSON.stringify(localStorage),
      ss: JSON.stringify(sessionStorage),
      url: location.href,
    }));
    expect(storageDump.ls).not.toContain('café');
    expect(storageDump.ls).not.toContain('booking');
    expect(storageDump.ss).toBe('{}');
    expect(storageDump.url).not.toContain('booking');

    expect(externalRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('Responsive layout has zero horizontal overflow across 320–1440px', async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      const overflowLanding = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowLanding, `Horizontal overflow on Landing at ${vp.name}`).toBe(false);

      await page.goto('/#/workspace');
      await page.getByRole('button', { name: /load example/i }).click();
      await page.getByRole('button', { name: /analyze request/i }).click();
      await expect(page.getByRole('heading', { name: /café website/i })).toBeVisible();

      const overflowReview = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowReview, `Horizontal overflow on Review at ${vp.name}`).toBe(false);

      if (vp.width === 375) {
        // Test Mobile Show Source control
        await page.getByRole('button', { name: 'Show Source', exact: true }).click();
        await expect(page.getByRole('dialog', { name: /source viewer/i })).toBeVisible();
        await page.screenshot({ path: 'docs/screenshots/09-mobile-review-375.png', fullPage: true });
      }
    }
  });

  test('Conflict detection displays both quotes and handles XSS input safely', async ({ page }) => {
    await page.goto('/#/workspace');
    const input = page.getByLabel(/client project request/i);
    await input.fill(
      '<script>window.__evil=1</script> Build a 3-page clinic site with online booking. Do not include online booking in the first release.',
    );
    await page.getByRole('button', { name: /analyze request/i }).click();

    await expect(page.getByText(/conflict detected: booking/i)).toBeVisible();
    await expect(page.getByText(/quote 1/i)).toBeVisible();
    await expect(page.getByText(/quote 2/i)).toBeVisible();

    const evil = await page.evaluate(() => (window as unknown as { __evil?: number }).__evil);
    expect(evil).toBeUndefined();
    await page.screenshot({ path: 'docs/screenshots/10-conflict-detection.png', fullPage: true });
  });
});
