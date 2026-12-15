// src/pages/RepositoryPage.js
const { expect } = require('@playwright/test');

class RepositoryPage {
  constructor(page) {
    this.page = page;
    this.repoName = page.getByTestId('repo-name-link');
    this.repoOwner = page.getByTestId('top-nav-center').getByRole('link');
    this.readme = page.getByRole('link', { name: 'README.md, (File)' });
    this.codeTab = page.locator('nav[aria-label="Repository"] >> text=Code');
    this.issuesTab = page.locator('nav[aria-label="Repository"] >> text=Issues');
    this.pullRequestsTab = page.locator('nav[aria-label="Repository"] >> text=Pull requests');
    this.actionsTab = page.locator('nav[aria-label="Repository"] >> text=Actions');
    this.fileListing = page.getByRole('table', { name: 'Folders and files' });
    this.fileRows = this.fileListing.getByRole('rowgroup').nth(1).getByRole('row');
    this.aboutHeading = page.getByRole('heading', { name: /^About\b/ });
    this.repositoryDescription = this.aboutHeading.locator('xpath=following-sibling::*[1]');
    this.defaultBranchButton = page.getByRole('button', { name: /^[\w.-]+ branch$/i });
  }


  async validateRepositoryDetails(expectedOwner, expectedName) {
    await expect(this.repoName).toHaveText(expectedName);
    await expect(
      this.page.getByTestId('top-nav-center').getByRole('link', { name: expectedOwner, exact: true })
    ).toHaveText(expectedOwner);
    await expect(this.page).toHaveURL(new RegExp(`${expectedOwner}/${expectedName}`));
  }

  async validateRepositoryName(expectedName) {
    await expect(this.repoName).toHaveText(expectedName);
  }

  async validateRepositoryOwner(expectedOwner) {
    await expect(
      this.page.getByTestId('top-nav-center').getByRole('link', { name: expectedOwner, exact: true })
    ).toHaveText(expectedOwner);
  }

  async validateRepositoryVisibility(expectedVisibility) {
    if (expectedVisibility) {
      await expect(this.page.getByText(expectedVisibility, { exact: true })).toBeVisible();
      return;
    }

    const publicBadge = this.page.getByText('Public', { exact: true });
    const privateBadge = this.page.getByText('Private', { exact: true });
    await expect(publicBadge.or(privateBadge)).toBeVisible();
  }

  async validateRepositoryDescription(expectedDescription) {
    await expect(this.aboutHeading).toBeVisible();
    await expect(this.repositoryDescription).toHaveText(expectedDescription);
  }

  async validateReadmeFile() {
    await expect(this.readme).toBeVisible();
  }

  async validateDefaultBranch(expectedBranch) {
    await expect(this.defaultBranchButton).toBeVisible();
    if (expectedBranch) {
      await expect(this.defaultBranchButton).toHaveAccessibleName(`${expectedBranch} branch`);
      return;
    }

    await expect(this.defaultBranchButton).not.toHaveText('');
  }


  async validateVisibleElements() {
    await expect(this.codeTab).toBeVisible();
    await expect(this.issuesTab).toBeVisible();
    await expect(this.pullRequestsTab).toBeVisible();
    await expect(this.actionsTab).toBeVisible();
    await expect(this.readme).toBeVisible();
    await expect(this.fileListing).toBeVisible();
  }

  async validateFileListing() {
    await expect(this.fileRows.first()).toBeVisible();

    const expectedEntries = [
      { name: '.azure-pipelines', type: 'Directory' },
      { name: '.claude/skills', type: 'Directory' },
      { name: '.github', type: 'Directory' },
      { name: 'browser_patches', type: 'Directory' },
      { name: 'docs/src', type: 'Directory' },
      { name: 'examples', type: 'Directory' },
      { name: 'packages', type: 'Directory' },
      { name: 'tests', type: 'Directory' },
      { name: 'utils', type: 'Directory' },
      { name: '.editorconfig', type: 'File' },
      { name: '.gitattributes', type: 'File' },
      { name: '.gitignore', type: 'File' },
      { name: 'AGENTS.md', type: 'File' },
      { name: 'CODE_OF_CONDUCT.md', type: 'File' },
      { name: 'CONTRIBUTING.md', type: 'File' },
      { name: 'FILING_ISSUES.md', type: 'File' },
      { name: 'LICENSE', type: 'File' },
      { name: 'NOTICE', type: 'File' },
      { name: 'README.md', type: 'File' },
      { name: 'SECURITY.md', type: 'File' },
      { name: 'SUPPORT.md', type: 'File' },
      { name: 'eslint.config.mjs', type: 'File' },
      { name: 'package-lock.json', type: 'File' },
      { name: 'package.json', type: 'File' },
      { name: 'tsconfig.json', type: 'File' },
    ];

    for (const { name, type } of expectedEntries) {
      await expect(
        this.fileListing.getByRole('link', { name: `${name}, (${type})`, exact: true })
      ).toBeVisible();
    }

    const count = await this.fileRows.count();
    const names = [];
    for (let i = 0; i < count; i++) {
      names.push(await this.fileRows.nth(i).getByRole('link').first().innerText());
      await expect(this.fileRows.nth(i)).toBeVisible();
    }
    console.log(`Found ${count} files/folders:\n${names.join('\n')}`);
  }
}

module.exports = { RepositoryPage };
