const { createCypressConfig } = require('./createCypressConfig');

/**
 * Ambiente DEV — cobertura E2E completa, incluindo cenários negativos.
 */
module.exports = createCypressConfig({
  ambiente: 'DEV',
  specPattern: 'cypress/e2e/DEV/**/*.cy.js',
  envFile: 'env/dev.json',
  reportsDir: 'reports/cypress/dev',
});
