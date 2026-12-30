import { InventoryPage } from '../../support/pages/InventoryPage';
import { CartPage } from '../../support/pages/CartPage';

describe('DEV | Carrinho — SauceDemo', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
  });

  it('deve adicionar um produto ao carrinho e atualizar o badge', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.addProduct(produtos.mochila.slug);
      InventoryPage.assertCartBadge(1);

      InventoryPage.openCart();
      CartPage.assertLoaded();
      CartPage.assertItemCount(1);
      CartPage.assertProductPresent(produtos.mochila.nome);
    });
  });

  it('deve adicionar mais de um produto ao carrinho', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.addProduct(produtos.mochila.slug);
      InventoryPage.addProduct(produtos.lanterna.slug);
      InventoryPage.assertCartBadge(2);

      InventoryPage.openCart();
      CartPage.assertItemCount(2);
      CartPage.assertProductPresent(produtos.mochila.nome);
      CartPage.assertProductPresent(produtos.lanterna.nome);
    });
  });

  it('deve remover um produto do carrinho pela página de inventário', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.addProduct(produtos.mochila.slug);
      InventoryPage.assertCartBadge(1);

      InventoryPage.removeProduct(produtos.mochila.slug);
      InventoryPage.assertCartBadge(0);
    });
  });

  it('deve remover um produto diretamente na página do carrinho', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.addProduct(produtos.mochila.slug);
      InventoryPage.addProduct(produtos.camiseta.slug);
      InventoryPage.openCart();
      CartPage.assertLoaded();

      CartPage.removeProduct(produtos.mochila.slug);
      CartPage.assertItemCount(1);
      CartPage.assertProductAbsent(produtos.mochila.nome);
      CartPage.assertProductPresent(produtos.camiseta.nome);
    });
  });
});
