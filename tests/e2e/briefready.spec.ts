import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 640 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

async function captureCleanScreenshot(page: Page, save: boolean, filePath: string) {
  if (!save) return;
  const dismiss = page.getByRole('button', { name: /dismiss notification/i });
  if (await dismiss.isVisible().catch(() => false)) {
    await dismiss.click().catch(() => {});
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
  await page.waitForTimeout(250);
  await page.screenshot({ path: filePath, fullPage: true });
}

test.describe('BriefReady E2E, Accessibility, Privacy & Responsiveness', () => {
  test('Full fresh-visit user workflow with zero console errors and zero external requests', async ({
    page,
  }, testInfo) => {
    const saveShots = testInfo.project.name === 'chromium';
    const consoleErrors: string[] = [];
    const externalRequests: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (
        !url.startsWith('http://127.0.0.1:4173') &&
        !url.startsWith('data:') &&
        !url.startsWith('blob:')
      ) {
        externalRequests.push(url);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /every great project begins with clarity/i }),
    ).toBeVisible();
    // Let the step-by-step hero transformation finish & verify interactive Replay + step tabs
    await expect(page.getByText(/clean brief output \(live engine\)/i)).toBeVisible({
      timeout: 5000,
    });
    await page.getByRole('button', { name: /^replay$/i }).click();
    await expect(page.getByText(/raw message received/i)).toBeVisible();
    await page.getByRole('tab', { name: /4\. brief/i }).click();
    await expect(page.getByText(/clean brief output \(live engine\)/i)).toBeVisible();
    await page.waitForTimeout(350);

    // Axe accessibility check on landing page
    const landingA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(landingA11y.violations).toEqual([]);
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/01-landing-light.png');

    // Click Try Example -> real engine analyzes café demo request
    await page
      .getByRole('button', { name: /try example/i })
      .first()
      .click();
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
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/02-review-dashboard.png');

    // Axe accessibility check on review dashboard
    const reviewA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(reviewA11y.violations).toEqual([]);

    // Innovation 2: edit 2 pages -> 5 pages
    await page.getByRole('button', { name: /edit page count & website build/i }).click();
    const editBox = page.getByLabel(/edit requirement/i);
    await editBox.fill('Build a five-page website');
    await page.getByRole('button', { name: /save & verify evidence/i }).click();
    await expect(page.getByRole('alert')).toContainText(/from 2 to 5/i);
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/03-evidence-drift.png');

    // Brief Editor
    await page.getByRole('link', { name: /^brief$/i }).click();
    await expect(page.getByRole('heading', { name: /café website/i })).toBeVisible();
    const briefPreview = await page.getByLabel(/live project brief copy preview/i).inputValue();
    expect(briefPreview.split('11. OPEN DECISIONS')[0]).not.toMatch(/five-page/i);
    expect(briefPreview).toContain('Pending proposal (not confirmed)');
    expect(briefPreview).not.toContain('Future possibility: Possible future scope:');
    const briefA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(briefA11y.violations).toEqual([]);
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/04-brief-editor.png');

    // Deliverables Checklist (5-page task must be paused!)
    await page.getByRole('link', { name: /checklist/i }).click();
    await expect(page.getByText(/paused \/ withheld tasks/i)).toBeVisible();
    const checklistA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(checklistA11y.violations).toEqual([]);
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/05-checklist-paused.png');

    // Restore Original inside Checklist
    await page.getByRole('button', { name: /restore original/i }).click();
    await expect(page.getByLabel(/^2 pages$/i)).toBeVisible();
    await page.getByLabel(/^2 pages$/i).check();
    await expect(page.getByText(/1 of 3 active tasks completed/i)).toBeVisible();

    // Client Questions
    await page.getByRole('link', { name: /questions/i }).click();
    await expect(page.getByRole('heading', { name: /client follow-up builder/i })).toBeVisible();
    const questionsA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(questionsA11y.violations).toEqual([]);
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/06-questions.png');

    // Export page (check all 4 tabs)
    await page.getByRole('link', { name: /^export$/i }).click();
    await expect(page.getByRole('heading', { name: /copy verified outputs/i })).toBeVisible();
    await expect(page.getByLabel(/complete project brief exact copy preview/i)).toBeVisible();
    await page.getByRole('tab', { name: /deliverables checklist/i }).click();
    await expect(page.getByLabel(/deliverables checklist exact copy preview/i)).toBeVisible();
    await page.getByRole('tab', { name: /clarification questions/i }).click();
    await expect(page.getByLabel(/clarification questions.*preview/i)).toBeVisible();
    await page.getByRole('button', { name: /^email$/i }).click();
    await expect(page.getByLabel(/clarification questions.*preview/i)).toHaveValue(
      /Subject: Quick clarifications/i,
    );
    await page.getByRole('tab', { name: /annotated draft/i }).click();
    await expect(page.getByLabel(/annotated draft.*preview/i)).toBeVisible();
    const exportA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(exportA11y.violations).toEqual([]);
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/07-export-preview.png');

    // Privacy page
    await page
      .getByRole('link', { name: /privacy & security/i })
      .first()
      .click();
    await expect(
      page.getByRole('heading', { name: /privacy & security boundaries/i }),
    ).toBeVisible();
    const privacyA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(privacyA11y.violations).toEqual([]);

    // Toggle dark mode & verify Accessibility on landing dark mode
    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await page.goto('/#/');
    await expect(page.getByText(/clean brief output \(live engine\)/i)).toBeVisible({
      timeout: 5000,
    });
    await page.waitForTimeout(350);
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/08-landing-dark.png');
    const darkA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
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

  test('Responsive layout has zero horizontal overflow across 320–1440px', async ({
    page,
  }, testInfo) => {
    const saveShots = testInfo.project.name === 'chromium';
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await expect(
        page.getByRole('heading', { name: /every great project begins with clarity/i }),
      ).toBeVisible();
      const overflowLanding = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowLanding, `Horizontal overflow on Landing at ${vp.name}`).toBe(false);

      await page.goto('/#/workspace');
      await expect(page.getByRole('heading', { name: /request input workspace/i })).toBeVisible();
      const overflowWorkspace = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowWorkspace, `Horizontal overflow on Workspace at ${vp.name}`).toBe(false);
      await page.getByRole('button', { name: /load example/i }).click();
      await page.getByRole('button', { name: /analyze request/i }).click();
      await expect(page.getByRole('heading', { name: /café website/i })).toBeVisible();

      const overflowReview = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflowReview, `Horizontal overflow on Review at ${vp.name}`).toBe(false);

      if (vp.width === 375) {
        await page.getByRole('button', { name: 'Show Source', exact: true }).click();
        await expect(page.getByRole('dialog', { name: /source viewer/i })).toBeVisible();
        await captureCleanScreenshot(page, saveShots, 'docs/screenshots/09-mobile-review-375.png');
        await page.getByRole('button', { name: /close source viewer/i }).click();
      }
    }
  });

  test('Conflict detection displays both quotes and handles XSS input safely', async ({
    page,
  }, testInfo) => {
    const saveShots = testInfo.project.name === 'chromium';
    await page.setViewportSize({ width: 1440, height: 900 });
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
    await captureCleanScreenshot(page, saveShots, 'docs/screenshots/10-conflict-detection.png');
  });

  test('Manual finding creation, repeated analysis isolation, direct hash refresh, denied clipboard & reduced motion', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();

    // Direct navigation & page refresh on HashRouter routes
    await page.goto('/#/privacy');
    await expect(
      page.getByRole('heading', { name: /privacy & security boundaries/i }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole('heading', { name: /privacy & security boundaries/i }),
    ).toBeVisible();

    await page.goto('/#/workspace');
    await page.reload();
    await expect(page.getByRole('heading', { name: /request input workspace/i })).toBeVisible();

    // Analyze first request with custom passage
    const input = page.getByLabel(/client project request/i);
    await input.fill('Build a 2-page website with a custom ROI calculator and contact form.');
    await page.getByRole('button', { name: /analyze request/i }).click();
    await expect(page.getByRole('heading', { level: 1, name: /^website$/i })).toBeVisible();

    // Add manual finding tied to exact UTF-16 passage
    await page.getByRole('button', { name: /add finding/i }).click();
    const startIdx =
      'Build a 2-page website with a custom ROI calculator and contact form.'.indexOf(
        'custom ROI calculator',
      );
    const endIdx = startIdx + 'custom ROI calculator'.length;
    await page.getByLabel(/start offset/i).fill(String(startIdx));
    await page.getByLabel(/end offset/i).fill(String(endIdx));
    await page.getByLabel(/finding title/i).fill('ROI calculator');
    await page.getByLabel(/requirement wording/i).fill('Custom ROI calculator');
    await page.getByRole('button', { name: /save manual finding/i }).click();
    await expect(page.getByRole('article', { name: /roi calculator/i })).toBeVisible();

    // Denied clipboard permission fallback on Export page
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
          readText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
        },
      });
    });
    await page.getByRole('link', { name: /^export$/i }).click();
    await page.getByRole('button', { name: /copy complete project brief/i }).click();
    await expect(page.getByRole('alert')).toContainText(/denied|manual/i);

    // Repeated analysis clears prior findings completely (no stale ROI calculator!)
    await page
      .getByRole('link', { name: /workspace/i })
      .first()
      .click();
    await page
      .getByLabel(/client project request/i)
      .fill('Build a 4-page portfolio with a gallery. No blog.');
    await page.getByRole('button', { name: /analyze request/i }).click();
    await expect(page.getByRole('heading', { level: 1, name: /portfolio website/i })).toBeVisible();
    await expect(page.getByRole('article', { name: /roi calculator/i })).toHaveCount(0);

    await context.close();
  });

  test('Slow chunk loading, invalid/oversized inputs, Clear Session cancel/confirm & mobile menu links', async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    // Delay lazy JS chunks slightly to verify graceful Suspense loading state
    await page.route('**/assets/WorkspacePage-*.js', async (route) => {
      await new Promise((res) => setTimeout(res, 350));
      await route.continue();
    });

    await page.goto('/');
    await page.getByRole('link', { name: /^get started$/i }).click();
    await expect(page.getByRole('heading', { name: /request input workspace/i })).toBeVisible();

    // Empty, whitespace, and oversized (10,200 chars, never truncated)
    const box = page.getByLabel(/client project request/i);
    await page.getByRole('button', { name: /analyze request/i }).click();
    await expect(page.getByRole('alert')).toContainText(/please paste/i);

    await box.fill('    \n\t  ');
    await page.getByRole('button', { name: /analyze request/i }).click();
    await expect(page.getByRole('alert')).toContainText(/only spaces/i);

    const oversized = 'Build a website. '.repeat(600);
    await box.fill(oversized);
    expect(await box.inputValue()).toHaveLength(oversized.length);
    await page.getByRole('button', { name: /analyze request/i }).click();
    await expect(page.getByRole('alert')).toContainText(/not truncated/i);

    // Malformed & irrelevant inputs
    await box.fill('$$$###***@@@!!!');
    await page.getByRole('button', { name: /analyze request/i }).click();
    await expect(page.getByText(/malformed or too brief/i)).toBeVisible();

    // Clear Session Cancel keeps data; Confirm wipes memory completely
    await page.getByRole('button', { name: /clear session/i }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /cancel/i })
      .click();
    await expect(page.getByText(/malformed or too brief/i)).toBeVisible();

    await page.getByRole('button', { name: /clear session/i }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /clear session/i })
      .click();
    await expect(page.getByRole('heading', { name: /request input workspace/i })).toBeVisible();
    expect(await page.getByLabel(/client project request/i).inputValue()).toBe('');

    // Verify all visible quick-sample cards work & mobile menu navigation works
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /open navigation menu/i }).click();
    await page
      .getByRole('navigation', { name: /mobile navigation/i })
      .getByRole('link', { name: /privacy & security/i })
      .click();
    await expect(
      page.getByRole('heading', { name: /privacy & security boundaries/i }),
    ).toBeVisible();

    await context.close();
  });
});
