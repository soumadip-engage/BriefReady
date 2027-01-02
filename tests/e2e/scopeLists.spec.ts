import { expect, test } from '@playwright/test';

test('bakery exclusions and ordering survive repeat analysis and export', async ({ page }) => {
  await page.goto('/#/workspace');
  const box = page.getByLabel(/client project request/i);
  const analyze = page.getByRole('button', { name: /analyze request/i }).first();
  const brief = page.getByLabel(/complete project brief exact copy preview/i);
  const openExport = async () => {
    await page.getByRole('heading', { name: /original client request/i }).waitFor();
    await page.getByRole('link', { name: /^export$/i }).click();
    await expect(brief).toBeVisible();
  };
  await box.fill(
    'Build a three-page website for our bakery. No online ordering, user accounts or delivery. We will send the photos. We need it in 10 days.',
  );
  await analyze.click();
  await openExport();
  await expect(brief).toHaveValue(/3 confirmed exclusions/i);
  await expect(brief).toHaveValue(/Excluded: delivery/i);
  await expect(brief).not.toHaveValue(/checkout/i);
  await page
    .getByRole('link', { name: /^workspace/i })
    .first()
    .click();
  await box.fill('Build a website with online ordering but no online payments.');
  await analyze.click();
  await openExport();
  await expect(brief).toHaveValue(/Excluded: Online payments/i);
  await expect(brief).not.toHaveValue(/Excluded: delivery/i);
  await page.getByRole('tab', { name: /deliverables checklist/i }).click();
  const list = page.getByLabel(/deliverables checklist exact copy preview/i);
  await expect(list).toHaveValue(/online ordering/i);
  await expect(list).not.toHaveValue(/payments|checkout/i);
});
