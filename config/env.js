// config/env.js
require('dotenv').config();

module.exports = {
  GITHUB_UI_BASE_URL: process.env.GITHUB_UI_BASE_URL || 'https://github.com',
  GITHUB_API_BASE_URL: process.env.GITHUB_API_BASE_URL || 'https://api.github.com',
  GITHUB_USER_ID: process.env.GITHUB_USER_ID,
  GITHUB_PASSWORD: process.env.GITHUB_PASSWORD || process.env.PASSWORD,
  GITHUB_OWNER: process.env.GITHUB_OWNER,
  GITHUB_ORG: process.env.GITHUB_ORG,
  GITHUB_TOKEN: process.env.GITHUB_TOKEN,
  GITHUB_TEST_REPO: process.env.GITHUB_TEST_REPO,
  GITHUB_TEST_REPO_DEMO: process.env.GITHUB_TEST_REPO_DEMO,
  GITHUB_STORAGE_STATE_PATH: process.env.GITHUB_STORAGE_STATE_PATH || 'playwright/.auth/user.json',
};
