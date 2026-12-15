const { expect } = require('@playwright/test');
const config = require('../../config/env');
const { GitHubService } = require('../services/GitHubService');

function createGitHubService(request) {
  return new GitHubService(request);
}

function getConfiguredRepository() {
  const owner = config.GITHUB_OWNER || config.GITHUB_ORG || config.GITHUB_USER_ID;
  const name = config.GITHUB_TEST_REPO_DEMO || config.GITHUB_TEST_REPO;

  if (!owner || !name) {
    throw new Error('Set GITHUB_OWNER (or GITHUB_ORG) and GITHUB_TEST_REPO_DEMO in .env');
  }

  return { owner, name };
}

function expectJsonResponse(response) {
  expect(response.headers()['content-type']).toMatch(/application\/(?:[\w.-]+\+)?json/i);
}

module.exports = {
  createGitHubService,
  getConfiguredRepository,
  expectJsonResponse,
};
