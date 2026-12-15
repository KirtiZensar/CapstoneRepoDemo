// npx playwright test tests/ui/repositorySearch.spec.js --grep "@capstoneRepositoryTest"
// npx playwright test tests/ui/repositorySearch.spec.js --grep "@UItest1" --headed --reporter=list
// npx playwright test tests/ui/repositorySearch.spec.js --grep "@UItest2" --headed --reporter=list
// npx playwright test tests/ui/repositorySearch.spec.js --grep "@UItest3" --headed --reporter=list
// npx playwright test tests/ui/repositorySearch.spec.js --grep "@UItest4" --headed --reporter=list
// npx playwright test tests/ui/repositorySearch.spec.js --grep "@UItest5" --headed --reporter=list
// Run all tests in this file (PowerShell):
// npx.cmd playwright test tests/ui/repositorySearch.spec.js --headed --reporter=list
// Run UI Scenario 3:
// npx.cmd playwright test tests/ui/repositorySearch.spec.js --grep "@UItest3" --headed --reporter=list
// Run UI Scenario 4:
// npx.cmd playwright test tests/ui/repositorySearch.spec.js --grep "@UItest4" --headed --reporter=list
// Run UI Scenario 5:
// npx.cmd playwright test tests/ui/repositorySearch.spec.js --grep "@UItest5" --headed --reporter=list
// Run UI Scenario 6:
// npx.cmd playwright test tests/ui/repositorySearch.spec.js --grep "@UItest6" --headed --reporter=list

const { test, expect } = require('../../src/fixtures/customFixtures');
const config = require('../../config/env');
const { RepositoryPage } = require('../../src/pages/RepositoryPage');
const { GitHubHomePage } = require('../../src/pages/GitHubHomePage');
const { loadTestData } = require('../../src/utils/DataUtil');
const uiData = loadTestData('uiData.json');
const repositoryData = loadTestData('repositoryData.json');

const dedicatedRepositoryData = repositoryData.dedicatedRepository;

test('UI Scenario 3 - Authenticated Navigation @authenticated-navigation @UItest3 @capstoneRepositoryTest', async ({ authenticatedPage: page }) => {
  const repositoryOwner =
    config[dedicatedRepositoryData.ownerConfigKey] ||
    config[dedicatedRepositoryData.organizationConfigKey];
  const repositoryName = config[dedicatedRepositoryData.nameConfigKey];
  const missingValues = Object.entries({
    GITHUB_OWNER_or_GITHUB_ORG: repositoryOwner,
    GITHUB_TEST_REPO_DEMO: repositoryName,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missingValues.length > 0) {
    throw new Error(`Missing required .env values: ${missingValues.join(', ')}`);
  }

  const baseURL = `${config.GITHUB_UI_BASE_URL.replace(/\/+$/, '')}/`;
  await page.waitForLoadState('domcontentloaded');
  const currentURL = page.url();
  if (/two-factor|captcha|sso/i.test(currentURL)) {
    throw new Error(
      'GitHub requires an additional authentication step (MFA, CAPTCHA, or SSO). ' +
      'Complete the approved authentication process and rerun the test.'
    );
  }

  const userMenu = page.getByRole('button', { name: /user navigation menu/i });
  await expect(userMenu).toBeVisible({ timeout: 15000 });
  console.log(`Login successful, user navigation menu is visible.`);

  const repository = new RepositoryPage(page);
  await page.goto(new URL(`${repositoryOwner}/${repositoryName}`, baseURL).toString());
  await repository.validateRepositoryDetails(repositoryOwner, repositoryName);
  console.log('Navigated to the configured repository');
});

test('UI Scenario 4 - Dedicated Repository Validation @dedicated-repository @UItest4 @capstoneRepositoryTest', async ({ authenticatedPage: page }) => {
  const repositoryOwner =
    config[dedicatedRepositoryData.ownerConfigKey] ||
    config[dedicatedRepositoryData.organizationConfigKey];
  const repositoryName = config[dedicatedRepositoryData.nameConfigKey];
  const missingValues = Object.entries({
    GITHUB_OWNER_or_GITHUB_ORG: repositoryOwner,
    GITHUB_TEST_REPO_DEMO: repositoryName,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missingValues.length > 0) {
    throw new Error(`Missing required .env values: ${missingValues.join(', ')}`);
  }

  const baseURL = `${config.GITHUB_UI_BASE_URL.replace(/\/+$/, '')}/`;
  await page.waitForLoadState('domcontentloaded');

  if (/two-factor|captcha|sso/i.test(page.url())) {
    throw new Error(
      'GitHub requires an additional authentication step (MFA, CAPTCHA, or SSO). ' +
      'Complete the approved authentication process and rerun the test.'
    );
  }

  await expect(page.getByRole('button', { name: /user navigation menu/i })).toBeVisible({
    timeout: 15000,
  });

  const repository = new RepositoryPage(page);
  await page.goto(new URL(`${repositoryOwner}/${repositoryName}`, baseURL).toString());
  await repository.validateRepositoryDetails(repositoryOwner, repositoryName);
  await repository.validateRepositoryVisibility(dedicatedRepositoryData.visibility);
  await repository.validateRepositoryDescription(dedicatedRepositoryData.description);
  await repository.validateReadmeFile();
  await repository.validateDefaultBranch(dedicatedRepositoryData.defaultBranch);
});

test('UI Scenario 5 - Negative Repository Search @negative-repository-search @UItest5', async ({ page }) => {
  const baseURL = `${config.GITHUB_UI_BASE_URL.replace(/\/+$/, '')}/`;
  // Use a unique repository name that should not exist.
  const searchTerm = `${uiData.negativeRepositorySearch.prefix}${Date.now()}`;
  const searchURL = new URL('search', baseURL);
  searchURL.searchParams.set('q', searchTerm);
  searchURL.searchParams.set('type', 'repositories');

  // Open GitHub's repository search results for the nonexistent name.
  await page.goto(searchURL.toString());

  const main = page.getByRole('main');
  // Verify the browser is showing repository search results.
  await expect(page).toHaveURL(/\/search\?.*type=repositories/);
  // Verify GitHub reports zero repository matches for this query.
  await expect(main.getByRole('heading', { name: '0 results', exact: true })).toBeVisible();
  await expect(
    main.getByRole('heading', { name: /your search did not match any repositories/i })
  ).toBeVisible();
  // Verify that no repository links are shown as unrelated search results.
  await expect(
    main.getByRole('link', { name: /^[^/\s]+\/[^/\s]+$/ })
  ).toHaveCount(0);
});

test('UI Scenario 6 - Repository Navigation and Workflow History @repository-navigation @UItest6', async ({ page }) => {
  const { owner, name } = uiData.publicRepository;
  const baseURL = `${config.GITHUB_UI_BASE_URL.replace(/\/+$/, '')}/`;
  const repository = new RepositoryPage(page);

  // Navigate directly to a known public repository and verify its identity.
  await page.goto(new URL(`${owner}/${name}`, baseURL).toString());
  await repository.validateRepositoryDetails(owner, name);

  // Verify the README, default branch, and populated file listing.
  await repository.validateReadmeFile();
  await repository.validateDefaultBranch();
  await expect(repository.fileRows.first()).toBeVisible();
  expect(await repository.fileRows.count()).toBeGreaterThan(0);

  // Locate the repository navigation landmark so tab actions are scoped to this repository.
  const repositoryNavigation = page.getByRole('navigation', { name: 'Repository' });

  // Verify that Issues and Pull requests tabs navigate to their repository sections.
  await repositoryNavigation.getByRole('link', { name: /^Issues\b/ }).click();
  await expect(page).toHaveURL(new RegExp(`/${owner}/${name}/issues`));

  await page.goto(new URL(`${owner}/${name}`, baseURL).toString());
  await repositoryNavigation.getByRole('link', { name: /^Pull requests\b/ }).click();
  await expect(page).toHaveURL(new RegExp(`/${owner}/${name}/pulls`));

  // Verify Actions navigation and that workflow history is displayed.
  await page.goto(new URL(`${owner}/${name}`, baseURL).toString());
  await repositoryNavigation.getByRole('link', { name: /^Actions\b/ }).click();
  await expect(page).toHaveURL(new RegExp(`/${owner}/${name}/actions`));

  // Match workflow-run links for the repository being tested, then verify one is visible.
  await expect(page.locator(`a[href*="/${owner}/${name}/actions/runs/"]`).first()).toBeVisible();

  //verify logout
  const gitHubHome = new GitHubHomePage(page);
  await gitHubHome.logout();
});
