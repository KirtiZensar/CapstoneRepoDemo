const fs = require('node:fs');
const path = require('node:path');
const config = require('../../config/env');

function redactCredentialsFromDirectory(directory) {
  if (!fs.existsSync(directory)) {
    return;
  }

  const sensitiveValues = [
    config.GITHUB_PASSWORD,
    config.GITHUB_TOKEN,
    config.GITHUB_USER_ID,
  ].filter(Boolean);

  const visit = currentPath => {
    for (const entry of fs.readdirSync(currentPath, { withFileTypes: true })) {
      const entryPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        visit(entryPath);
      } else if (/\.(json|txt|md|log)$/i.test(entry.name)) {
        let content = fs.readFileSync(entryPath, 'utf8');

        for (const sensitiveValue of sensitiveValues) {
          content = content.split(sensitiveValue).join('[REDACTED]');
        }

        fs.writeFileSync(entryPath, content, 'utf8');
      }
    }
  };

  visit(directory);
}

async function globalTeardown() {
  redactCredentialsFromDirectory('allure-results');
  redactCredentialsFromDirectory('test-results');
}

module.exports = globalTeardown;
module.exports.redactCredentialsFromDirectory = redactCredentialsFromDirectory;
module.exports.globalTeardown = globalTeardown;
