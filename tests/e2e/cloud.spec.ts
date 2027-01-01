import { expect, test } from '@playwright/test';
test('mobile sign-in, registration, recovery and guest access', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await page.route('https://*.supabase.co/**', (route) =>
    route.fulfill({
      json: { external: { github: true, google: false } },
      headers: { 'access-control-allow-origin': '*' },
    }),
  );
  await page.goto('/#/account');
  const form = page.locator('form').first();
  await expect(form.getByText(/GitHub/)).toBeEnabled();
  await expect(form.getByText(/Google/)).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await form.getByText('Register').click();
  await expect(form.getByLabel('Password')).toHaveAttribute('minlength', '10');
  await form.getByText('Forgot password?').click();
  await expect(form.getByText('Send reset email')).toBeVisible();
  await page
    .getByText(/Continue as guest/)
    .first()
    .click();
  await expect(page.getByLabel(/client project request/i)).toBeVisible();
});
