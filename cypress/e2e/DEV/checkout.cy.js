import { InventoryPage } from '../../support/pages/InventoryPage';
import { CartPage } from '../../support/pages/CartPage';
import { CheckoutPage } from '../../support/pages/CheckoutPage';
import { buildCheckoutCustomer } from '../../support/helpers/dataBuilder';

describe('DEV | Checkout — SauceDemo', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.addProduct(produtos.mochila.slug);
      InventoryPage.openCart();
      CartPage.checkout();
      CheckoutPage.assertOnInformationStep();
    });
  });

  it('deve validar obrigatoriedade do nome no checkout', () => {
    cy.fixture('checkout').then((checkout) => {
      const cliente = buildCheckoutCustomer({ firstName: '' });
      CheckoutPage.fillInformation(cliente);
      CheckoutPage.continue();
      CheckoutPage.assertErrorContains(checkout.mensagens.nomeObrigatorio);
      CheckoutPage.assertOnInformationStep();
    });
  });

  it('deve validar obrigatoriedade do sobrenome no checkout', () => {
    cy.fixture('checkout').then((checkout) => {
      const cliente = buildCheckoutCustomer({ lastName: '' });
      CheckoutPage.fillInformation(cliente);
      CheckoutPage.continue();
      CheckoutPage.assertErrorContains(checkout.mensagens.sobrenomeObrigatorio);
    });
  });

  it('deve validar obrigatoriedade do CEP no checkout', () => {
    cy.fixture('checkout').then((checkout) => {
      const cliente = buildCheckoutCustomer({ postalCode: '' });
      CheckoutPage.fillInformation(cliente);
      CheckoutPage.continue();
      CheckoutPage.assertErrorContains(checkout.mensagens.cepObrigatorio);
    });
  });

  it('deve concluir a compra com dados válidos', () => {
    cy.fixture('checkout').then((checkout) => {
      const cliente = buildCheckoutCustomer(checkout.clienteValido);
      CheckoutPage.fillInformation(cliente);
      CheckoutPage.continue();
      CheckoutPage.assertOnOverviewStep();
      CheckoutPage.assertOverviewTotals();
      CheckoutPage.finish();
      CheckoutPage.assertOrderComplete();
    });
  });

  it('deve permitir cancelar o checkout e retornar ao carrinho', () => {
    CheckoutPage.cancel();
    CartPage.assertLoaded();
    CartPage.assertItemCount(1);
  });
});
