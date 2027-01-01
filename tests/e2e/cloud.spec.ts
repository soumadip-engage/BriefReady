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

test('account navigation and admin metrics fit narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(() => {
    sessionStorage.setItem(
      'br-auth',
      JSON.stringify({
        access_token: 'mock-token',
        refresh_token: 'mock-refresh',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'mock-id', email: 'guest@example.invalid', user_metadata: {} },
      }),
    );
  });
  await page.route('https://*.supabase.co/**', (route) => {
    const url = route.request().url();
    return route.fulfill({
      json: url.includes('br_manage')
        ? {
            users: 1,
            projects: 0,
            members: [{ id: 'mock-id', admin: true, locked: false, joined: '2027-01-01' }],
          }
        : [],
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  await page.goto('/#/account');
  await expect(page.getByText('Active projects', { exact: false })).toBeVisible();
  for (const label of ['Library', 'Settings', 'Administration']) {
    await page.locator('.console nav').getByRole('button', { name: label }).click();
    if (label === 'Library') await expect(page.getByText('All projects')).toBeVisible();
    if (label === 'Settings') await expect(page.getByText('Profile and preferences')).toBeVisible();
    if (label === 'Administration')
      await expect(page.getByText('Account management')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
});
