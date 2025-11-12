import { test, expect } from '@playwright/test';

test('handle multiple tabs', async ({ page, context }) => {
  await page.goto('https://the-internet.herokuapp.com/windows');
  const [newPage] = await Promise.all([
    context.waitForEvent('page'), 
    page.click('a[href="/windows/new"]') 
  ]);
  await newPage.waitForLoadState();
  await expect(newPage.locator('h3')).toHaveText('New Window');

  await page.bringToFront();
  await expect(page.locator('h3')).toHaveText('Opening a new window');
});
