const { expect } = require('@playwright/test');
const config = require('../../config/env');

class ProfilePage {
  constructor(page) {
    this.page = page;
    this.username = page.locator('.p-nickname');
    this.repositoriesTab = page.getByRole('link', { name: /^Repositories\b/i });
    this.followersLink = page.getByRole('link', { name: /followers/i });
    this.publicRepositoryLinks = page.locator('a[itemprop="name codeRepository"]');
  }

  async openProfile(username) {
    const baseURL = `${config.GITHUB_UI_BASE_URL.replace(/\/+$/, '')}/`;
    await this.page.goto(new URL(username, baseURL).toString());
    await expect(this.page).toHaveURL(new RegExp(`/${username}/?$`));
console.log(`Navigated to profile page: ${this.page.url()}`);
  }

  async validateUsername(username) {
    await expect(this.username).toHaveText(username);
console.log(`Validated username: ${username}`);
  }

  async validateProfileURL(username) {
    await expect(this.page).toHaveURL(new RegExp(`/${username}/?$`));
console.log(`Validated profile URL: ${this.page.url()}`);
  }

  async validateRepositoriesTab() {
    await expect(this.repositoriesTab).toBeVisible();
  }

  async validateRepositoryCount() {
    await expect(this.repositoriesTab).toHaveAccessibleName(
      /Repositories\s*\(?[\d,.]+[kKmM]?\)?/i
    );
    console.log(`Validated repository count: ${await this.repositoriesTab.getAttribute('aria-label') || await this.repositoriesTab.innerText()}`);
  }

  async validateProfileElement() {
    await expect(this.followersLink).toBeVisible();
    const followersText = (await this.followersLink.innerText()).replace(/\s+/g, ' ').trim();
    console.log(`Validated profile element: ${followersText}`);
  }

  async validatePublicRepository() {
    await this.repositoriesTab.click();
    await expect(this.publicRepositoryLinks.first()).toBeVisible();
    await expect(this.publicRepositoryLinks.first()).toHaveAttribute(
      'href',
      /^\/[^/]+\/[^/]+$/
    );
    console.log(`Validated public repository link: ${await this.publicRepositoryLinks.first().getAttribute('href')}`);
  }
}

module.exports = { ProfilePage };