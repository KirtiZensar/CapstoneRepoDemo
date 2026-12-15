// npx playwright test tests/api/githubApi.spec.js --grep "@APItest1" --headed --reporter=list
// npx playwright test tests/api/githubApi.spec.js --grep "@APItest2" --headed --reporter=list
// npx playwright test tests/api/githubApi.spec.js --grep "@APItest3" --headed --reporter=list
// npx playwright test tests/api/githubApi.spec.js --grep "@APItest4" --headed --reporter=list
// npx playwright test tests/api/githubApi.spec.js --grep "@APItest5" --headed --reporter=list

// npx.cmd playwright test tests/integrated/repositoryApiUi.spec.js --grep "@APIUItest1" --headed --reporter=list
// Run all tests in this file (PowerShell):
// npx.cmd playwright test tests/api/githubApi.spec.js --headed --reporter=list
// Run API Scenario 1:
// npx.cmd playwright test tests/api/githubApi.spec.js --grep "@APItest1" --headed --reporter=list
// Run API Scenario 2:
// npx.cmd playwright test tests/api/githubApi.spec.js --grep "@APItest2" --headed --reporter=list
// Run API Scenario 3:
// npx.cmd playwright test tests/api/githubApi.spec.js --grep "@APItest3" --headed --reporter=list
// Run API Scenario 4:
// npx.cmd playwright test tests/api/githubApi.spec.js --grep "@APItest4" --headed --reporter=list
// Run API Scenario 5:
// npx.cmd playwright test tests/api/githubApi.spec.js --grep "@APItest5" --headed --reporter=list

const { test, expect } = require('@playwright/test');
const config = require('../../config/env');
const { loadTestData } = require('../../src/utils/DataUtil');
const negativeApiData = loadTestData('negativeApiData.json');
const {
  createGitHubService,
  getConfiguredRepository,
  expectJsonResponse,
} = require('../../src/utils/ApiUtil');

test('API Scenario 1 - Get Authenticated User @api-authenticated-user @APItest1', async ({ request }) => {
  const response = await createGitHubService(request).getAuthenticatedUser();
  expect(response.status()).toBe(200);
  expect(response.ok()).toBe(true);
  expectJsonResponse(response);

  const user = await response.json();
  expect(user.login).toBe(config.GITHUB_USER_ID);
  expect(user.id).toEqual(expect.any(Number));
  expect(user.id).toBeGreaterThan(0);
  expect(user.node_id).toEqual(expect.any(String));
  expect(user.url).toMatch(/^https:\/\/api\.github\.com\/users\//);
  expect(user.html_url).toMatch(/^https:\/\/github\.com\//);
  expect(user.type).toEqual(expect.any(String));
});

test('API Scenario 2 - Get Dedicated Repository Details @api-repository-details @APItest2', async ({ request }) => {
  const { owner, name } = getConfiguredRepository();
  const response = await createGitHubService(request).getRepository(owner, name);
  expect(response.status()).toBe(200);
  expect(response.ok()).toBe(true);
  expectJsonResponse(response);

  const repository = await response.json();
  expect(repository.name).toBe(name);
  expect(repository.owner.login).toBe(owner);
  expect(repository.full_name).toBe(`${owner}/${name}`);
  expect(typeof repository.private).toBe('boolean');
  expect(repository.default_branch).toEqual(expect.any(String));
  expect(repository.default_branch.length).toBeGreaterThan(0);
  expect(repository.html_url).toBe(`https://github.com/${owner}/${name}`);
  expect(repository.id).toEqual(expect.any(Number));
  expect(repository.node_id).toEqual(expect.any(String));
});

test('API Scenario 3 - List Authenticated User Repositories @api-user-repositories @APItest3', async ({ request }) => {
  const { owner, name } = getConfiguredRepository();
  const response = await createGitHubService(request).listRepositories();
  expect(response.status()).toBe(200);
  expect(response.ok()).toBe(true);
  expectJsonResponse(response);

  const repositories = await response.json();
  expect(Array.isArray(repositories)).toBe(true);
  expect(repositories.length).toBeGreaterThan(0);
  expect(repositories.length).toBeLessThanOrEqual(100);

  for (const repository of repositories) {
    expect(repository.name).toEqual(expect.any(String));
    expect(repository.full_name).toEqual(expect.any(String));
    expect(repository.owner.login).toEqual(expect.any(String));
    expect(typeof repository.private).toBe('boolean');
    expect(repository.html_url).toMatch(/^https:\/\/github\.com\//);
  }

  expect(
    repositories.some(
      repository => repository.full_name.toLowerCase() === `${owner}/${name}`.toLowerCase()
    )
  ).toBe(true);
});

test('API Scenario 4 - Create and Clean Up Test Repository @api-create-repository @APItest4', async ({ request }) => {
  const service = createGitHubService(request);
  const userResponse = await service.getAuthenticatedUser();
  expect(userResponse.status()).toBe(200);
  const authenticatedUser = await userResponse.json();
  expect(authenticatedUser.login).toEqual(expect.any(String));

  const repositoryName = `aiqe-capstone-${Date.now()}`;
  let createdRepository;

  try {
    const createResponse = await service.createRepository(repositoryName);
    expect(createResponse.status()).toBe(201);
    expectJsonResponse(createResponse);

    createdRepository = await createResponse.json();
    expect(createdRepository.name).toBe(repositoryName);
    expect(createdRepository.owner.login).toBe(authenticatedUser.login);
    expect(createdRepository.private).toBe(true);
    expect(createdRepository.html_url).toBe(
      `https://github.com/${authenticatedUser.login}/${repositoryName}`
    );
    expect(createdRepository.default_branch).toEqual(expect.any(String));
    expect(createdRepository.default_branch.length).toBeGreaterThan(0);
    expect(createdRepository.id).toEqual(expect.any(Number));
    expect(createdRepository.node_id).toEqual(expect.any(String));
  } finally {
    if (createdRepository) {
      const currentResponse = await service.getRepository(authenticatedUser.login, repositoryName);
      if (currentResponse.status() !== 200) {
        throw new Error(
          `Cleanup stopped: created repository "${repositoryName}" could not be revalidated`
        );
      }

      const currentRepository = await currentResponse.json();
      const isCreatedRepository =
        currentRepository.id === createdRepository.id &&
        currentRepository.name === repositoryName &&
        currentRepository.owner.login.toLowerCase() === authenticatedUser.login.toLowerCase();

      if (!isCreatedRepository) {
        throw new Error(
          `Cleanup stopped: "${repositoryName}" no longer matches the repository created by this test`
        );
      }

      const deleteResponse = await service.deleteRepository(authenticatedUser.login, repositoryName);
      if (deleteResponse.status() !== 204) {
        throw new Error(
          `Cleanup failed for test-created repository "${repositoryName}" with status ${deleteResponse.status()}`
        );
      }
      console.log(`Cleaned up temporary test-created repository: ${repositoryName}`);
    }
  }
});

test('API Scenario 5 - Nonexistent Repository Request @api-negative-repository @APItest5', async ({ request }) => {
  const configuredOwner = config.GITHUB_OWNER || config.GITHUB_ORG || config.GITHUB_USER_ID;
  if (!configuredOwner) {
    throw new Error('Set GITHUB_OWNER, GITHUB_ORG, or GITHUB_USER_ID in .env');
  }

  const timestamp = Date.now();
  const negativeCases = [
    {
      owner: `${negativeApiData.invalidOwner.ownerPrefix}${timestamp}`,
      repository: `${negativeApiData.invalidOwner.repositoryPrefix}${timestamp}`,
      expectedStatus: negativeApiData.invalidOwner.expectedStatus,
      expectedMessage: negativeApiData.invalidOwner.expectedMessage,
    },
    {
      owner: configuredOwner,
      repository: `${negativeApiData.invalidRepository.repositoryPrefix}${timestamp}`,
      expectedStatus: negativeApiData.invalidRepository.expectedStatus,
      expectedMessage: negativeApiData.invalidRepository.expectedMessage,
    },
  ];

  const service = createGitHubService(request);
  for (const negativeCase of negativeCases) {
    const response = await service.getRepository(negativeCase.owner, negativeCase.repository);
    expect(response.status()).toBe(negativeCase.expectedStatus);
    expectJsonResponse(response);

    const error = await response.json();
    expect(error.message).toBe(negativeCase.expectedMessage);
    expect(error.documentation_url).toMatch(/^https:\/\/docs\.github\.com\//);
  }
});
