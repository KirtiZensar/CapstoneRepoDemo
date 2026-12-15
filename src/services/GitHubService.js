const config = require('../../config/env');

class GitHubService {
  constructor(request) {
    if (!config.GITHUB_TOKEN) {
      throw new Error('Missing required .env value: GITHUB_TOKEN');
    }

    this.request = request;
    this.baseURL = config.GITHUB_API_BASE_URL.replace(/\/+$/, '');
    this.headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${config.GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  async sendRequest(method, path, requestOptions = {}) {
    const startedAt = Date.now();
    console.info(`[GitHub API] ${method} ${path} started`);

    try {
      const response = await this.request[method.toLowerCase()](
        `${this.baseURL}${path}`,
        { headers: this.headers, ...requestOptions }
      );
      console.info(
        `[GitHub API] ${method} ${path} completed with status ${response.status()} in ${Date.now() - startedAt}ms`
      );
      return response;
    } catch (error) {
      console.error(
        `[GitHub API] ${method} ${path} failed after ${Date.now() - startedAt}ms (${error.name})`
      );
      throw error;
    }
  }

  async getAuthenticatedUser() {
    return this.sendRequest('GET', '/user');
  }

  async getRepository(owner, repository) {
    return this.sendRequest(
      'GET',
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`
    );
  }

  async listRepositories() {
    return this.sendRequest('GET', '/user/repos?per_page=100&sort=updated');
  }

  async createRepository(repositoryName, { isPrivate = true } = {}) {
    return this.sendRequest('POST', '/user/repos', {
      data: {
        name: repositoryName,
        description: 'Temporary repository created by the GitHub API automation test',
        private: isPrivate,
        auto_init: true,
      },
    });
  }

  async deleteRepository(owner, repository) {
    return this.sendRequest(
      'DELETE',
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`
    );
  }
}

module.exports = { GitHubService };
