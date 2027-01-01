import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
function studio(page: Page) {
  const panel = page.getByRole('dialog', { name: 'BriefBuddy studio' });
  const click = (name: string) => panel.getByRole('button', { name, exact: true }).first().click();
  const launch = () => page.getByRole('button', { name: 'Open BriefBuddy' }).click();
  return { panel, click, launch };
}
test('guided discovery, proposal isolation, map, blueprint and session reset', async ({ page }) => {
  const { panel, click, launch } = studio(page);
  await page.goto('/');
  await page.getByRole('button', { name: /Explore an idea/ }).click();
  await panel.getByLabel('Project idea').fill('Medicine reminders');
  await click('Review proposal');
  await click('Add to proposals');
  await click('Map');
  await expect(panel.getByText('Proposed only (1)')).toBeVisible();
  await click('Blueprint');
  const file = page.waitForEvent('download');
  await click('Download Markdown');
  expect((await file).suggestedFilename()).toBe('BriefReady-blueprint.md');
  await click('Tour');
  await click('Guide me to Workspace');
  await page.getByRole('button', { name: 'End tour' }).click();
  await page.getByRole('button', { name: 'Load Example' }).click();
  await page.getByRole('button', { name: 'Analyze Request' }).click();
  await expect(page.getByRole('heading', { name: /café website/i })).toBeVisible();
  await launch();
  await click('Map');
  await expect(panel.getByText('Proposed only (0)')).toBeVisible();
  await click('Plan');
  await expect(panel.getByText('Project readiness')).toBeVisible();
  await click('Replies');
  await panel.getByLabel('Client reply').fill('Make it 5 pages.\nAdd a blog.');
  await panel.getByLabel('Make it 5 pages.').check();
  await expect(panel.getByText(/Held for review/).first()).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Apply reviewed lines' })).toBeDisabled();
  await panel.getByLabel(/Start a new analysis/).check();
  await click('Apply reviewed lines');
  await expect(page.getByLabel('Immutable original client request text')).toContainText(
    'Make it 5 pages.',
  );
  await expect(page.getByLabel('Immutable original client request text')).not.toContainText(
    'Add a blog.',
  );
});
test('consent gated research with source links, redaction and failures', async ({ page }) => {
  const { panel, click, launch } = studio(page);
  let count = 0;
  await page.route('https://api.github.com/**', async (route) => {
    count++;
    expect(decodeURIComponent(route.request().url())).toContain('medicine reminder');
    await route.fulfill({
      status: count === 1 ? 200 : 403,
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: {
        items: [
          {
            full_name: 'demo/reminder',
            html_url: 'https://github.com/demo/reminder',
            description: 'Offline medicine reminder',
          },
        ],
      },
    });
  });
  await page.goto('/');
  await launch();
  await click('Research');
  const query = panel.getByLabel('Public keywords');
  await query.fill('demo@example.com');
  await expect(panel.getByRole('alert')).toBeVisible();
  await query.fill('medicine reminder');
  await expect(panel.getByRole('button', { name: 'Search public sources' })).toBeDisabled();
  expect(count).toBe(0);
  await panel.getByRole('checkbox').check();
  await click('Search public sources');
  await expect(panel.getByRole('link', { name: /demo\/reminder/ })).toHaveAttribute(
    'href',
    'https://github.com/demo/reminder',
  );
  await panel.getByRole('checkbox').check();
  await click('Search public sources');
  await expect(panel.getByRole('alert')).toContainText('unavailable');
  expect(count).toBe(2);
});
test('AI adapter, failure fallback, deletion and navigation', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'LanguageModel', {
      configurable: true,
      value: {
        availability: async () => 'available',
        create: async () => ({
          prompt: async (s: string) => {
            if (s.includes('fail-test')) throw Error();
            return 'Test assistant reply';
          },
          destroy() {},
        }),
      },
    }),
  );
  const { panel, click, launch } = studio(page);
  await page.goto('/');
  await launch();
  await panel.getByLabel(/Device AI/).check();
  const field = panel.getByLabel('Ask BriefBuddy');
  await field.fill('Help me pitch');
  await click('Send');
  await expect(panel.getByText(/Test assistant reply/)).toBeVisible();
  await field.fill('fail-test');
  await click('Send');
  await expect(panel.getByText(/Device AI unavailable/)).toBeVisible();
  await click('Clear chat');
  await expect(panel.getByText(/Test assistant reply/)).toHaveCount(0);
  await field.fill('Show my workspace');
  await click('Send');
  await click('Open Workspace');
  await expect(page).toHaveURL(/workspace$/);
});
test('studio tabs fit small screens and support keyboard dismissal', async ({ page }) => {
  const { panel, click, launch } = studio(page);
  await page.goto('/');
  await launch();
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 720 });
    for (const name of [
      'Chat',
      'Discovery',
      'Research',
      'Plan',
      'Map',
      'Replies',
      'Blueprint',
      'Tour',
    ]) {
      await click(name);
      expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth), name).toBeLessThan(2);
      expect(
        await panel.locator('section').evaluate((el) => el.scrollWidth - el.clientWidth),
        name,
      ).toBeLessThan(2);
    }
  }
  await click('Chat');
  expect(
    (
      await new AxeBuilder({ page })
        .include('.bb')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});
