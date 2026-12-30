import { InventoryPage } from '../../support/pages/InventoryPage';
import { CartPage } from '../../support/pages/CartPage';
import { CheckoutPage } from '../../support/pages/CheckoutPage';
import { buildCheckoutCustomer } from '../../support/helpers/dataBuilder';

describe('HOM | Compra — caminho feliz', () => {
  it('deve realizar uma compra completa com sucesso', () => {
    cy.loginAsStandardUser();

    cy.fixture('produtos').then((produtos) => {
      InventoryPage.addProduct(produtos.mochila.slug);
      InventoryPage.assertCartBadge(1);
      InventoryPage.openCart();
    });

    CartPage.assertLoaded();
    CartPage.checkout();

    cy.fixture('checkout').then((checkout) => {
      const cliente = buildCheckoutCustomer(checkout.clienteValido);
      CheckoutPage.assertOnInformationStep();
      CheckoutPage.fillInformation(cliente);
      CheckoutPage.continue();
      CheckoutPage.assertOnOverviewStep();
      CheckoutPage.finish();
      CheckoutPage.assertOrderComplete();
    });
  });
});
