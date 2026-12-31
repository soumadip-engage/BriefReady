import { expect, test } from '@playwright/test';

test('production CSP blocks even same-origin fetch and client text stays in memory', async ({
  page,
}) => {
  const marker = 'private-demo-90210@example.invalid';
  const leaks: string[] = [];
  page.on('request', (r) => {
    if (decodeURIComponent(r.url()).includes(marker) || r.postData()?.includes(marker))
      leaks.push('network');
  });
  page.on('console', (msg) => {
    if (msg.text().includes(marker)) leaks.push('console');
  });
  await page.goto('/#/workspace');
  const input = page.getByLabel(/client project request/i);
  await input.fill('Build a website. Email ' + marker);
  await expect(page.getByText(/possible sensitive information/i).first()).toBeVisible();
  await page.getByRole('button', { name: /analyze request/i }).click();
  await expect(page).toHaveURL(/review/);
  expect(
    await page.evaluate(
      (m) =>
        JSON.stringify([localStorage, sessionStorage, document.cookie, location.href]).includes(m),
      marker,
    ),
  ).toBe(false);
  expect(leaks).toEqual([]);
  expect(
    await page.evaluate(() =>
      fetch('./robots.txt').then(
        () => 'allowed',
        () => 'blocked',
      ),
    ),
  ).toBe('blocked');
});
