// Run all tests in this file (PowerShell):
// npx.cmd playwright test tests/example.spec.js --headed --reporter=list
// Run the homepage title test:
// npx.cmd playwright test tests/example.spec.js --grep "Playwright documentation homepage displays the expected title" --headed --reporter=list

const { test, expect } = require('@playwright/test');

test('Playwright documentation homepage displays the expected title', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
});