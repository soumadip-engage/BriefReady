import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('dark review and follow-up preserve selection, contrast and draft', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: /switch to dark mode/i }).click();
  await page.getByRole('button', { name: 'Try Example', exact: true }).first().click();
  const missing = page.getByRole('button', { name: /^Missing 6$/ }).first();
  await missing.click();
  await expect(missing).toHaveAttribute('aria-pressed', 'true');
  const checkContrast = async () => {
    const result = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(
      result.violations.flatMap((v) => v.nodes.map((n) => [n.target, n.failureSummary])),
    ).toEqual([]);
  };
  await checkContrast();
  await page.getByRole('link', { name: /^questions/i }).click();
  const preview = page.getByLabel('Client questions copy preview');
  await expect(preview).toBeVisible();
  await checkContrast();
  const draft = await preview.inputValue();
  expect(draft.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: /switch to light mode/i }).click();
  await expect(preview).toHaveValue(draft);
});
