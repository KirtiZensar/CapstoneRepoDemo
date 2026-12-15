const { test: base, expect } = require('@playwright/test');
const config = require('../../config/env');
const { GitHubHomePage } = require('../pages/GitHubHomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const { RepositoryPage } = require('../pages/RepositoryPage');
const { ProfilePage } = require('../pages/ProfilePage');
const { loadTestData, generateUniqueRepositoryName } = require('../utils/DataUtil');
const {
  createGitHubService,
  getConfiguredRepository,
} = require('../utils/ApiUtil');

const test = base.extend({
  githubConfig: async ({}, use) => {
    await use(config);
  },

  testData: async ({}, use) => {
    await use({
      ui: loadTestData('uiData.json'),
      repository: loadTestData('repositoryData.json'),
      negativeApi: loadTestData('negativeApiData.json'),
    });
  },

  pageObjects: async ({ page }, use) => {
    await use({
      home: new GitHubHomePage(page),
      searchResults: new SearchResultsPage(page),
      repository: new RepositoryPage(page),
      profile: new ProfilePage(page),
    });
  },

  githubService: async ({ request }, use) => {
    await use(createGitHubService(request));
  },

  configuredRepository: async ({ githubConfig }, use) => {
    await use(getConfiguredRepository(githubConfig));
  },

  authenticatedPage: async ({ page, githubConfig }, use) => {
    const fs = require('node:fs');
    const path = require('node:path');
    const storageStatePath = path.resolve(githubConfig.GITHUB_STORAGE_STATE_PATH);

    if (!fs.existsSync(storageStatePath)) {
      throw new Error('GitHub storage state is missing. Run the auth setup project first.');
    }

    await page.goto(githubConfig.GITHUB_UI_BASE_URL);
    await expect(page.getByRole('button', { name: /user navigation menu/i })).toBeVisible({
      timeout: 15000,
    });

    await use(page);
  },

  uniqueRepositoryName: async ({}, use) => {
    await use(prefix => generateUniqueRepositoryName(prefix));
  },

});

module.exports = { test, expect };
