import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';

/**
 * Login reutilizável. Mantém o teste focado no fluxo sob validação.
 */
Cypress.Commands.add('login', (username, password) => {
  LoginPage.visit();
  LoginPage.fillUsername(username);
  LoginPage.fillPassword(password);
  LoginPage.submit();
});

/**
 * Autentica com o usuário padrão do ambiente (DEV ou HOM).
 */
Cypress.Commands.add('loginAsStandardUser', () => {
  cy.login(Cypress.expose('usuarioPadrao'), Cypress.expose('senha'));
  InventoryPage.assertLoaded();
});

/**
 * Adiciona um produto ao carrinho a partir do slug usado no data-test da SauceDemo.
 * Ex.: sauce-labs-backpack
 */
Cypress.Commands.add('addProductToCart', (productSlug) => {
  InventoryPage.addProduct(productSlug);
});
