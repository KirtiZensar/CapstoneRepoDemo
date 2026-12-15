// Run the authentication setup test (PowerShell):
// npx.cmd playwright test tests/auth.setup.spec.js --headed --reporter=list
// Run all tests in this file (PowerShell):
// npx.cmd playwright test tests/auth.setup.spec.js --headed --reporter=list

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../config/env');

test('authenticate GitHub for browser tests', async ({ page }) => {
  const username = config.GITHUB_USER_ID;
  const password = config.GITHUB_PASSWORD;
  const missingValues = [
    !username && 'GITHUB_USER_ID',
    !password && 'GITHUB_PASSWORD',
  ].filter(Boolean);

  if (missingValues.length > 0) {
    throw new Error(`Missing required .env values: ${missingValues.join(', ')}`);
  }

  const storageStatePath = path.resolve(config.GITHUB_STORAGE_STATE_PATH);
  fs.mkdirSync(path.dirname(storageStatePath), { recursive: true });

  const baseURL = `${config.GITHUB_UI_BASE_URL.replace(/\/+$/, '')}/`;
  await page.goto(new URL('login', baseURL).toString());
  await page.locator('#login_field').fill(username);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForLoadState('domcontentloaded');

  if (/two-factor|captcha|sso/i.test(page.url())) {
    throw new Error('GitHub requires an additional authentication step: MFA, CAPTCHA, or SSO');
  }

  await expect(page.getByRole('button', { name: /user navigation menu/i })).toBeVisible({
    timeout: 15000,
  });

  await page.context().storageState({ path: storageStatePath });
  console.log('GitHub storage state saved');
});
