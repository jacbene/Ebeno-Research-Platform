import { expect, test } from '@playwright/test';

test('serves the login page from the frontend container', async ({ page }) => {
  await page.goto('/login');

  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
});

test('proxies API readiness through the frontend to PostgreSQL', async ({ page }) => {
  await page.goto('/login');

  const readiness = await page.evaluate(async () => {
    const response = await fetch('/api/health/ready');
    return {
      status: response.status,
      body: await response.json(),
    };
  });

  expect(readiness.status).toBe(200);
  expect(readiness.body.ready).toBe(true);
  expect(readiness.body.checks.db.ok).toBe(true);
});
