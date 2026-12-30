const { createCypressConfig } = require('./createCypressConfig');

/**
 * Ambiente HOM — apenas happy path (login + compra) para smoke/regressão rápida.
 */
module.exports = createCypressConfig({
  ambiente: 'HOM',
  specPattern: 'cypress/e2e/HOM/**/*.cy.js',
  envFile: 'env/hom.json',
  reportsDir: 'reports/cypress/hom',
});
