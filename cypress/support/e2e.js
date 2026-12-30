import 'cypress-mochawesome-reporter/register';
import './commands';

Cypress.on('uncaught:exception', (err) => {
  // SauceDemo pode disparar ruído de terceiros; não deve mascarar falhas reais de asserção.
  if (err.message && err.message.includes('ResizeObserver')) {
    return false;
  }
  return true;
});
