const fs = require('node:fs/promises');
const path = require('node:path');
const { getTimestampSuffix, sanitizeTestName } = require('./DataUtil');

const screenshotDirectory = path.resolve(process.cwd(), 'test-results', 'screenshots');

function generateTimestampedScreenshotName() {
  return `screenshot-${getTimestampSuffix()}.png`;
}

function generateTestNameScreenshotName(testName) {
  return `${sanitizeTestName(testName)}-${getTimestampSuffix()}.png`;
}

function buildScreenshotPath(fileName = generateTimestampedScreenshotName()) {
  if (
    typeof fileName !== 'string' ||
    !fileName.trim() ||
    fileName === '.' ||
    fileName === '..' ||
    path.basename(fileName) !== fileName
  ) {
    throw new Error('Screenshot file name must not contain a directory path');
  }

  return path.join(screenshotDirectory, fileName);
}

async function captureScreenshot(page, fileName) {
  const screenshotPath = buildScreenshotPath(fileName);
  await fs.mkdir(screenshotDirectory, { recursive: true });
  await page.screenshot({ path: screenshotPath, fullPage: true });
  return screenshotPath;
}

module.exports = {
  generateTimestampedScreenshotName,
  generateTestNameScreenshotName,
  buildScreenshotPath,
  captureScreenshot,
};