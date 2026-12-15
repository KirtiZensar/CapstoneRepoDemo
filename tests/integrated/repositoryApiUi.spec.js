// npx playwright test tests/integrated/repositoryApiUi.spec.js --grep  "@APIUItest1" --headed --reporter=list
// npx playwright test tests/integrated/repositoryApiUi.spec.js --grep  "@APIUItest2" --headed --reporter=list
// npx playwright test tests/integrated/repositoryApiUi.spec.js --grep  "@APIUItest3" --headed --reporter=list
// Run all tests in this file (PowerShell):
// npx.cmd playwright test tests/integrated/repositoryApiUi.spec.js --headed --reporter=list
// Run Integrated Scenario 1:
// npx.cmd playwright test tests/integrated/repositoryApiUi.spec.js --grep "@APIUItest1" --headed --reporter=list
// Run Integrated Scenario 2:
// npx.cmd playwright test tests/integrated/repositoryApiUi.spec.js --grep "@APIUItest2" --headed --reporter=list
// Run Integrated Scenario 3:
// npx.cmd playwright test tests/integrated/repositoryApiUi.spec.js --grep "@APIUItest3" --headed --reporter=list

const { test, expect } = require('../../src/fixtures/customFixtures');
const config = require('../../config/env');
const { GitHubHomePage } = require('../../src/pages/GitHubHomePage');
const { RepositoryPage } = require('../../src/pages/RepositoryPage');
const { generateUniqueRepositoryName } = require('../../src/utils/DataUtil');
const {
  createGitHubService,
  getConfiguredRepository,
  expectJsonResponse,
} = require('../../src/utils/ApiUtil');

test('Integrated Scenario - Compare Repository API and UI @integrated-api-ui @APIUItest1', async ({ request, page }) => {
  const { owner, name } = getConfiguredRepository();
  const apiService = createGitHubService(request);
  const apiResponse = await apiService.getRepository(owner, name);

  expect(apiResponse.status()).toBe(200);
  expect(apiResponse.ok()).toBe(true);
  expectJsonResponse(apiResponse);

  const apiRepository = await apiResponse.json();
  expect(apiRepository.name).toBe(name);
  expect(apiRepository.owner.login).toBe(owner);
  expect(apiRepository.full_name).toBe(`${owner}/${name}`);
  expect(apiRepository.html_url).toBe(`https://github.com/${owner}/${name}`);

  await page.goto(apiRepository.html_url);
  const repositoryPage = new RepositoryPage(page);
  await repositoryPage.validateRepositoryDetails(apiRepository.owner.login, apiRepository.name);
  await expect(page).toHaveURL(apiRepository.html_url);
});

test('Integrated Scenario 2 - Create Repository via API and Validate via UI @integrated-api-ui @APIUItest2', async ({ request, page }) => {
  const service = createGitHubService(request);
  const userResponse = await service.getAuthenticatedUser();
  expect(userResponse.status()).toBe(200);
  const user = await userResponse.json();
  const repositoryName = generateUniqueRepositoryName('aiqe-capstone-api-ui');
  let createdRepository;

  try {
    // The browser context is unauthenticated, so this temporary repo must be public for UI validation.
    const createResponse = await service.createRepository(repositoryName, { isPrivate: false });
    if (createResponse.status() !== 201) {
      throw new Error(`Repository creation failed with status ${createResponse.status()}`);
    }

    expectJsonResponse(createResponse);
    createdRepository = await createResponse.json();
    expect(createdRepository.name).toBe(repositoryName);
    expect(createdRepository.owner.login).toBe(user.login);
    expect(createdRepository.private).toBe(false);
    expect(createdRepository.html_url).toBe(`https://github.com/${user.login}/${repositoryName}`);

    await page.goto(createdRepository.html_url);
    const repositoryPage = new RepositoryPage(page);
    await repositoryPage.validateRepositoryDetails(user.login, repositoryName);
    await repositoryPage.validateRepositoryVisibility();
    await expect(page).toHaveURL(createdRepository.html_url);
  } finally {
    if (createdRepository) {
      const currentResponse = await service.getRepository(user.login, repositoryName);
      if (currentResponse.status() !== 200) {
        throw new Error(`Cleanup stopped: cannot verify created repository "${repositoryName}"`);
      }

      const currentRepository = await currentResponse.json();
      const matchesCreatedRepository =
        currentRepository.id === createdRepository.id &&
        currentRepository.name === repositoryName &&
        currentRepository.owner.login.toLowerCase() === user.login.toLowerCase();

      if (!matchesCreatedRepository) {
        throw new Error(`Cleanup stopped: repository "${repositoryName}" did not match test-created repository`);
      }

      const deleteResponse = await service.deleteRepository(user.login, repositoryName);
      if (deleteResponse.status() !== 204) {
        throw new Error(
          `Cleanup failed for "${user.login}/${repositoryName}" with status ${deleteResponse.status()}`
        );
      }
      console.log(`Cleaned up temporary API-created repository: ${repositoryName}`);
    }
  }
});

test('Integrated Scenario 3 - Create Repository via UI and Validate via API @integrated-api-ui @APIUItest3', async ({ request, authenticatedPage: page, githubConfig }) => {
  const username = githubConfig.GITHUB_USER_ID;

  if (!username) {
    throw new Error('Missing required .env value: GITHUB_USER_ID');
  }

  const service = createGitHubService(request);
  const baseURL = `${config.GITHUB_UI_BASE_URL.replace(/\/+$/, '')}/`;
  const repositoryName = generateUniqueRepositoryName('aiqe-capstone-ui-api');
  let createdRepository;
  let creationSubmitted = false;

  try {
    const preflightResponse = await service.getRepository(username, repositoryName);
    if (preflightResponse.status() !== 404) {
      throw new Error(
        `Cannot safely create "${repositoryName}": preflight returned status ${preflightResponse.status()}`
      );
    }

    await page.goto(new URL('new', baseURL).toString());
    const nameField = page.getByRole('textbox', { name: 'Repository name *' });
    await expect(nameField).toBeVisible();
    await nameField.fill(repositoryName);
    await expect(page.getByText(`${repositoryName} is available.`, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Add README', exact: true }).click();

    creationSubmitted = true;
    const createButton = page.getByRole('button', { name: 'Create repository', exact: true });
    await expect(createButton).toBeEnabled();
    await createButton.click();
    await expect(page).toHaveURL(new RegExp(`/${username}/${repositoryName}$`), {
      timeout: 15000,
    });

    const apiResponse = await service.getRepository(username, repositoryName);
    expect(apiResponse.status()).toBe(200);
    expectJsonResponse(apiResponse);
    createdRepository = await apiResponse.json();
    expect(createdRepository.name).toBe(repositoryName);
    expect(createdRepository.owner.login).toBe(username);
    expect(createdRepository.private).toBe(false);
    expect(createdRepository.html_url).toBe(`https://github.com/${username}/${repositoryName}`);
    expect(createdRepository.default_branch).toEqual(expect.any(String));
  } finally {
    if (creationSubmitted && !createdRepository) {
      const recoveryResponse = await service.getRepository(username, repositoryName);
      if (recoveryResponse.status() === 200) {
        createdRepository = await recoveryResponse.json();
      } else if (recoveryResponse.status() !== 404) {
        throw new Error(
          `Cleanup stopped: repository lookup returned status ${recoveryResponse.status()}`
        );
      }
    }

    if (creationSubmitted && createdRepository) {
      const currentResponse = await service.getRepository(username, repositoryName);
      if (currentResponse.status() !== 200) {
        throw new Error(`Cleanup stopped: cannot verify UI-created repository "${repositoryName}"`);
      }

      const currentRepository = await currentResponse.json();
      const matchesCreatedRepository =
        currentRepository.id === createdRepository.id &&
        currentRepository.name === repositoryName &&
        currentRepository.owner.login.toLowerCase() === username.toLowerCase();

      if (!matchesCreatedRepository) {
        throw new Error(`Cleanup stopped: repository "${repositoryName}" did not match test-created repository`);
      }

      const deleteResponse = await service.deleteRepository(username, repositoryName);
      if (deleteResponse.status() !== 204) {
        throw new Error(
          `Cleanup failed for "${username}/${repositoryName}" with status ${deleteResponse.status()}`
        );
      }
      console.log(`Cleaned up temporary UI-created repository: ${repositoryName}`);
    }
  }
});
