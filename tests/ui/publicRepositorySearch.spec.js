// tests/ui/publicRepositorySearch.spec.js
// npx playwright test tests/ui/publicRepositorySearch.spec.js

// Run all tests in this file (PowerShell):
// npx.cmd playwright test tests/ui/publicRepositorySearch.spec.js --headed --reporter=list
// Run UI Scenario 1:
// npx.cmd playwright test tests/ui/publicRepositorySearch.spec.js --grep "@UItest1" --headed --reporter=list
// Run UI Scenario 2:
// npx.cmd playwright test tests/ui/publicRepositorySearch.spec.js --grep "@UItest2" --headed --reporter=list


const { test, expect } = require('../../src/fixtures/customFixtures');

test('UI Scenario 1 - Public Repository Search @public-repository-search @publicRepoTest @UItest1', async ({ pageObjects, testData }) => {
  const { home, searchResults: results, repository: repo } = pageObjects;
  const { owner, name } = testData.ui.publicRepository;

  // Open GitHub
  await home.openHomePage();
  await home.searchRepository(testData.ui.repositorySearch.query);
  await results.openRepository(owner, name);

  // Validate repository details url, name, and owner
  await repo.validateRepositoryDetails(owner, name);

  // Validate visible repository elements like code tab, issues tab, pull requests tab, actions tab, readme, and file listing 
  await repo.validateVisibleElements();

  // Validate file listing
  await repo.validateFileListing();

  console.log(`Public repository search and validation completed for ${owner}/${name}`);

});

test('UI Scenario 2 - Public User Profile Validation @public-user-profile @publicProfileTest @UItest2', async ({ pageObjects, testData }) => {
  const { profile } = pageObjects;
  const username = testData.ui.publicProfile.username;

  await profile.openProfile(username);
  await profile.validateUsername(username);
  await profile.validateProfileURL(username);
  await profile.validateRepositoriesTab();
  await profile.validateRepositoryCount();
  await profile.validateProfileElement();
  await profile.validatePublicRepository();
});
