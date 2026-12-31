import { expect, test } from '@playwright/test';

test('keyboard skip preserves the workspace hash and moves focus', async ({ page }) => {
  await page.goto('/#/workspace');
  await expect(page.getByLabel(/client project request/i)).toBeVisible();
  await page.getByRole('link', { name: /skip to main/i }).focus();
  await expect(page.getByRole('link', { name: /skip to main/i })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page).toHaveURL(/#\/workspace$/);
});
test('section navigation clears the sticky header without replacing the route', async ({
  page,
}) => {
  await page.goto('/#/');
  for (const [name, id] of [
    ['How it works', 'how-it-works'],
    ['Features', 'innovations'],
  ]) {
    await page.getByRole('link', { name, exact: true }).first().click();
    const section = page.locator('#' + id);
    await expect(section).toBeFocused();
    await expect
      .poll(() =>
        section.evaluate((el) =>
          Math.abs(
            el.getBoundingClientRect().top -
              document.querySelector('header')!.getBoundingClientRect().bottom,
          ),
        ),
      )
      .toBeLessThan(30);
    await expect(page).toHaveURL(/#\/$/);
  }
});
