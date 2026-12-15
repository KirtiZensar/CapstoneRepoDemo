// src/pages/SearchResultsPage.js
const { expect } = require('@playwright/test');

class SearchResultsPage {
  constructor(page) {
    this.page = page;
  }

  async openRepository(owner, repo) {
    const repositoryLink = this.page.getByRole('link', {
      name: `${owner}/${repo}`,
      exact: true,
    });
    await expect(repositoryLink).toBeVisible();

    const href = await repositoryLink.getAttribute('href');
    if (!href) {
      throw new Error(`Search result for "${owner}/${repo}" does not have a destination URL`);
    }

    await this.page.goto(new URL(href, this.page.url()).toString());
  }
}

module.exports = { SearchResultsPage };
