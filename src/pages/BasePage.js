// src/pages/BasePage.js
const config = require('../../config/env');
const { captureScreenshot } = require('../utils/ScreenshotUtil');

class BasePage {
  constructor(page) {
    this.page = page;
  }

  async navigateToGitHub() {
    await this.page.goto(config.GITHUB_UI_BASE_URL );
  }

  async getPageTitle() {
    return this.page.title();
  }

  async getCurrentURL() {
    return this.page.url();
  }

  async takeScreenshot(fileName) {
    return captureScreenshot(this.page, fileName);
  }
}

module.exports = { BasePage };
