# GitHub Playwright Automation

This project uses Playwright Test to exercise GitHub through its web UI, REST API, and combined API/UI workflows. It is a CommonJS JavaScript project.

## Project layout

```text
config/
  env.js                         Loads environment-specific settings from .env
src/
  pages/                         Page objects and reusable UI operations
  services/
    GitHubService.js             GitHub REST API requests
  utils/
    ApiUtil.js                   Shared API test helpers
    DataUtil.js                  JSON loading and reusable test-data generation
    ScreenshotUtil.js            Screenshot naming, paths, and capture
tests/
  ui/                            Browser-based UI scenarios
  api/                           REST API scenarios
  integrated/                    API and UI workflows
testdata/
  apiData.json                   API fixture data (currently empty)
  negativeApiData.json           Invalid API inputs and expected errors
  repositoryData.json            Dedicated repository expectations
  uiData.json                    Public profile, repository, and search data
playwright.config.js             Playwright Test configuration
```

## Prerequisites

- Node.js and npm
- Dependencies installed with `npm install`
- A GitHub account and token for authenticated API tests
- A GitHub account with the test repository configured for authenticated UI and integrated tests

Install the browser binaries if Playwright reports that a browser is missing:

```bash
npx playwright install
```

## Environment configuration

Copy `.env.example` to `.env` in the project root. Do not commit it or put credentials in JSON fixtures.

```dotenv
GITHUB_UI_BASE_URL=https://github.com
GITHUB_API_BASE_URL=https://api.github.com
GITHUB_USER_ID=your_github_username
GITHUB_PASSWORD=your_github_password
GITHUB_TOKEN=your_github_personal_access_token
GITHUB_OWNER=your_repository_owner
GITHUB_ORG=your_organization_if_applicable
GITHUB_TEST_REPO=your_repository_name
GITHUB_TEST_REPO_DEMO=your_demo_repository_name
GITHUB_STORAGE_STATE_PATH=playwright/.auth/user.json
```

Only provide settings needed by the tests you intend to run:

| Test scope | Environment values used |
|---|---|
| Public UI scenarios | `GITHUB_UI_BASE_URL` is optional; the application defaults to `https://github.com` |
| Authenticated UI scenarios | `GITHUB_USER_ID`, `GITHUB_PASSWORD`, `GITHUB_OWNER` or `GITHUB_ORG`, and `GITHUB_TEST_REPO_DEMO` |
| API scenarios | `GITHUB_TOKEN`; repository scenarios also need an owner and repository name |
| Integrated scenarios | `GITHUB_TOKEN`; the UI-to-API repository-creation scenario also needs `GITHUB_USER_ID` and `GITHUB_PASSWORD` |

`GITHUB_OWNER` is preferred over `GITHUB_ORG` where either can identify the repository owner. The configuration module is `config/env.js`; it reads `.env` through `dotenv` and exports the values for reuse.

## Test organization

### UI tests

- `tests/ui/publicRepositorySearch.spec.js`
  - Searches for and validates the public `microsoft/playwright` repository, including its visible elements and file listing.
  - Validates the public `torvalds` profile.
- `tests/ui/repositorySearch.spec.js`
  - Authenticates and navigates to the configured demo repository.
  - Validates repository details, visibility, description, README, and default branch.
  - Searches for a uniquely named nonexistent repository.
  - Exercises navigation to Issues, Pull requests, and Actions for the public repository.

UI page objects in `src/pages/` hold reusable page locators and actions. Test files retain scenario setup and assertions.

Custom fixtures are defined in `src/fixtures/customFixtures.js`. They provide reusable `githubConfig`, JSON `testData`, `pageObjects`, `githubService`, `configuredRepository`, `uniqueRepositoryName`, `authenticatedPage`, and `expectJsonResponse` resources. Specs should import `test` and `expect` from this module instead of `@playwright/test`:

```javascript
const { test, expect } = require('../../src/fixtures/customFixtures');

test('example', async ({ pageObjects, testData }) => {
  const repository = pageObjects.repository;
  const uiData = testData.ui;
});
```

### API tests

`tests/api/githubApi.spec.js` exercises authenticated-user details, repository details, repository listing, repository creation with cleanup, and a negative repository request. The API tests use `GitHubService` for HTTP requests and keep their assertions in the test.

### Integrated tests

`tests/integrated/repositoryApiUi.spec.js` compares API data with the UI, validates an API-created repository in the browser, and validates a UI-created repository through the API. Created test repositories are checked and cleaned up by the tests.

## Test data and utilities

- `testdata/uiData.json`, `repositoryData.json`, and `negativeApiData.json` store reusable non-secret fixtures.
- Environment-dependent repository identity stays in `.env`; credentials and tokens must never be stored in JSON.
- `DataUtil.js` loads JSON from `testdata/`, sanitizes names, and generates unique timestamped repository names.
- `ApiUtil.js` provides a GitHub service factory, configured-repository lookup, and a JSON response assertion helper.
- `ScreenshotUtil.js` provides consistent screenshot names and captures screenshots under `test-results/screenshots/`. `BasePage.takeScreenshot()` delegates to it.

## Running tests

Run all tests:

```bash
npx playwright test
```

Run the credential-free public smoke tests:

```bash
npm run test:public
```

List discovered tests without running them:

```bash
npx playwright test --list
```

Run a specific test file:

```bash
npx playwright test tests/ui/publicRepositorySearch.spec.js
```

Filter by a scenario tag:

```bash
npx playwright test --grep "@APItest5"
npx playwright test --grep "@UItest4"
npx playwright test --grep "@APIUItest1"
```

Run with a visible browser window:

```bash
npx playwright test --headed
```

The configured browser mode is headed. The runner prints a list reporter and also creates an HTML report in `playwright-report/` without opening it automatically. Screenshots, videos, and traces are retained for failed tests; one retry is configured. Playwright raw test artifacts are written under `test-results/`.

Open the HTML report after a run with:

```bash
npx playwright show-report
```

Allure Reporting is enabled by `allure-playwright` in `playwright.config.js`. Playwright writes raw Allure result files to `allure-results/` after each run.

Generate and open the Allure report:

```bash
npm run allure:generate
npm run allure:open
```

The generated `allure-results/` and `allure-report/` directories are ignored by Git.

## CI/CD

The [Playwright CI workflow](.github/workflows/playwright.yml) runs on pushes and pull requests to `main`, and can also be started manually. It:

- installs dependencies from `package-lock.json`;
- installs Chromium and its Linux dependencies;
- runs the public browser smoke tests in headless mode; and
- uploads the HTML report and failure artifacts for seven days.

The workflow runs public tests automatically. Authenticated API/UI tests are available as an optional manual workflow:

1. Open **Actions** in GitHub.
2. Select **Playwright CI**.
3. Choose **Run workflow**.
4. Enable **Run authenticated API/UI tests**.

Configure these repository secrets before running the authenticated job:

| GitHub Actions secret | Environment variable |
|---|---|
| `GITHUB_USER_ID` | `GITHUB_USER_ID` |
| `GITHUB_PASSWORD` | `GITHUB_PASSWORD` |
| `GITHUB_PAT` | `GITHUB_TOKEN` |
| `GITHUB_OWNER` | `GITHUB_OWNER` |
| `GITHUB_ORG` | `GITHUB_ORG` |
| `GITHUB_TEST_REPO` | `GITHUB_TEST_REPO` |
| `GITHUB_TEST_REPO_DEMO` | `GITHUB_TEST_REPO_DEMO` |

Secrets are mapped to environment variables in the workflow and are never written to the repository. GitHub login may still require MFA, CAPTCHA, or SSO; the authenticated job will fail rather than bypass those checks.

## GitHub Storage State

Playwright uses [tests/auth.setup.spec.js](tests/auth.setup.spec.js) to authenticate once and save browser cookies and local storage to `playwright/.auth/user.json`. The Chromium project loads this state for subsequent tests through `storageState`.

Run authentication setup:

```bash
npx playwright test tests/auth.setup.spec.js --project=setup
```

Then run browser tests normally:

```bash
npx playwright test --project=chromium
```

Delete `playwright/.auth/user.json` when credentials change or when GitHub invalidates the session. MFA, CAPTCHA, and SSO cannot be bypassed; complete the approved authentication step and rerun setup. The auth state file is ignored by Git and must not be shared.

GitHub API operations log their HTTP method, endpoint path, result status, and elapsed time. Logs intentionally exclude request headers, tokens, and response bodies. The generated `test-results/` and `playwright-report/` directories are ignored by Git because reports, screenshots, traces, and videos can contain sensitive data. Review artifacts before sharing them.

## Notes

- The package currently does not define a useful `npm test` script; use `npx playwright test`.
- Tests that create repositories require an appropriately authorized token and clean up repositories they create. Use a test account/repository when possible.
- GitHub may require an additional authentication step such as MFA or CAPTCHA. Tests report this rather than attempting to bypass it.
- Never print, commit, or add tokens, passwords, cookies, or storage-state contents to logs, source files, or test-data JSON.
