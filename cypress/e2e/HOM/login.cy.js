import { LoginPage } from '../../support/pages/LoginPage';
import { InventoryPage } from '../../support/pages/InventoryPage';
import { buildCredentials } from '../../support/helpers/dataBuilder';

describe('HOM | Login — caminho feliz', () => {
  it('deve autenticar o usuário padrão e carregar o catálogo', () => {
    const credenciais = buildCredentials();

    LoginPage.visit();
    LoginPage.login(credenciais.username, credenciais.password);
    InventoryPage.assertLoaded();
    cy.get('[data-test="inventory-item"]').should('have.length.at.least', 1);
  });
});
