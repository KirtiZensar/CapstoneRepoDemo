const fs = require('node:fs');
const path = require('node:path');

const testDataDirectory = path.resolve(__dirname, '../../testdata');

function getTimestampSuffix() {
  return new Date().toISOString().replace(/[-:.]/g, '');
}

function sanitizeTestName(testName) {
  if (typeof testName !== 'string' || !testName.trim()) {
    throw new Error('Test name must be a non-empty string');
  }

  return testName
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function generateUniqueRepositoryName(prefix) {
  const sanitizedPrefix = sanitizeTestName(prefix);
  return `${sanitizedPrefix}-${getTimestampSuffix()}`;
}

function loadTestData(fileName) {
  if (
    typeof fileName !== 'string' ||
    path.basename(fileName) !== fileName ||
    path.extname(fileName).toLowerCase() !== '.json'
  ) {
    throw new Error('Test data must be loaded from a JSON file in the testdata directory');
  }

  const filePath = path.join(testDataDirectory, fileName);
  const contents = fs.readFileSync(filePath, 'utf8');

  try {
    return JSON.parse(contents);
  } catch (error) {
    throw new Error(`Invalid JSON in test data file "${fileName}": ${error.message}`, {
      cause: error,
    });
  }
}

module.exports = {
  loadTestData,
  getTimestampSuffix,
  sanitizeTestName,
  generateUniqueRepositoryName,
};