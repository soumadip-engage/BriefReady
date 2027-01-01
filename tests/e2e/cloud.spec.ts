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

test('password reset can finish in a second tab without sharing the session', async ({
  page,
  context,
}) => {
  const user = { id: 'qa', email: 'test@example.invalid', user_metadata: {} };
  await context.route('https://*.supabase.co/**', (route) => {
    const url = route.request().url();
    const json = url.includes('/token')
      ? {
          access_token: 'mock-access',
          refresh_token: 'mock-refresh',
          expires_in: 3600,
          token_type: 'bearer',
          user,
        }
      : url.includes('/user')
        ? user
        : url.includes('br_projects')
          ? []
          : {};
    return route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('/#/account');
  await page.getByText('Forgot password?').click();
  await page.getByLabel('Email', { exact: true }).fill(user.email);
  await page.getByText('Send reset email').click();
  await expect(page.getByText(/If registered/)).toBeVisible();
  const tab = await context.newPage();
  await tab.goto('/?code=mock-code');
  await expect(tab.getByRole('heading', { name: 'Choose password' })).toBeVisible({
    timeout: 12000,
  });
  expect(await tab.evaluate(() => localStorage.getItem('br-auth'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('br-auth'))).toBeNull();
  await tab.getByLabel('Password', { exact: true }).fill('TestFixture42!');
  await tab.getByRole('button', { name: 'Choose password' }).click();
  await expect(tab.getByText('Active projects', { exact: false })).toBeVisible();
});
