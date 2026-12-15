require('dotenv').config();
const path = require('node:path');

module.exports = {
  testDir: './tests',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    [
      'allure-playwright',
      {
        detail: false,
        reportMatchers: true,
        reportAnnotations: false,
      },
    ],
  ],
  retries: 1,
  workers: 1,
  globalTeardown: './src/utils/RedactionUtil.js',
  projects: [
    {
      name: 'public',
      testMatch: /publicRepositorySearch\.spec\.js/,
      use: {
        browserName: 'chromium',
      },
    },
    {
      name: 'setup',
      testMatch: /auth\.setup\.spec\.js/,
    },
    {
      name: 'chromium',
      testIgnore: [/auth\.setup\.spec\.js/, /publicRepositorySearch\.spec\.js/],
      dependencies: ['setup'],
      use: {
        browserName: 'chromium',
        storageState: path.resolve(
          process.env.GITHUB_STORAGE_STATE_PATH || 'playwright/.auth/user.json'
        ),
      },
    },
  ],
  use: {
    baseURL: process.env.GITHUB_UI_BASE_URL || 'https://github.com',
    headless: Boolean(process.env.CI),
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
};
