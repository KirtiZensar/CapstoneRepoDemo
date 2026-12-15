// src/pages/GitHubHomePage.js
const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class GitHubHomePage extends BasePage {
  constructor(page) {
    super(page);
    this.searchButton = page.locator('button:has-text("Search")'); 
    this.searchBox = page.locator('input[aria-label="Search or jump to"]');
  }

  async openHomePage() {
    await this.navigateToGitHub();
  }

  async searchRepository(repoName) {
    // Click the search button
    await this.searchButton.click();

    // Wait for the search box
    await this.searchBox.waitFor({ state: 'visible' });

    // Fill and submit
    await this.searchBox.fill(repoName);
    await this.page.keyboard.press('Enter');
  }

  async logout() {
    await this.page.getByRole('button', { name: /user navigation menu/i }).click();
    const signOut = this.page.getByText('Sign out', { exact: true });
    await expect(signOut).toBeVisible();
    await signOut.click();

    const accountSignOut = this.page.getByRole('button', { name: /^Sign out of / });
    await expect(accountSignOut).toBeVisible();
    await accountSignOut.click();

    await expect(this.page.getByRole('link', { name: 'Sign in' }).last()).toBeVisible();
  }
}

module.exports = { GitHubHomePage };
