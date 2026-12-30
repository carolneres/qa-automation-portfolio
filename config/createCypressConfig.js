const { defineConfig } = require('cypress');
const fs = require('fs');
const path = require('path');

/**
 * Monta a configuração do Cypress a partir do arquivo de variáveis do ambiente.
 * Cada ambiente (DEV/HOM) possui o próprio config e o próprio JSON de massa/variáveis.
 */
function createCypressConfig({ ambiente, specPattern, envFile, reportsDir }) {
  const envPath = path.resolve(__dirname, envFile);
  const envFromFile = JSON.parse(fs.readFileSync(envPath, 'utf8'));

  return defineConfig({
    allowCypressEnv: false,
    reporter: 'cypress-mochawesome-reporter',
    reporterOptions: {
      reportDir: reportsDir,
      charts: true,
      reportPageTitle: `Relatório Cypress — ${ambiente}`,
      embeddedScreenshots: true,
      inlineAssets: true,
      saveAllAttempts: false,
      videoOnFailOnly: true,
      overwrite: true,
      html: true,
      json: true,
    },
    e2e: {
      baseUrl: envFromFile.baseUrl,
      specPattern,
      supportFile: 'cypress/support/e2e.js',
      fixturesFolder: 'cypress/fixtures',
      videosFolder: `cypress/videos/${ambiente.toLowerCase()}`,
      screenshotsFolder: `cypress/screenshots/${ambiente.toLowerCase()}`,
      video: true,
      screenshotOnRunFailure: true,
      trashAssetsBeforeRuns: true,
      viewportWidth: 1280,
      viewportHeight: 800,
      defaultCommandTimeout: envFromFile.defaultCommandTimeout || 10000,
      pageLoadTimeout: 30000,
      requestTimeout: 15000,
      retries: {
        runMode: 2,
        openMode: 0,
      },
      expose: {
        ambiente,
        ...envFromFile,
      },
      setupNodeEvents(on, config) {
        require('cypress-mochawesome-reporter/plugin')(on);
        return config;
      },
    },
  });
}

module.exports = { createCypressConfig };
