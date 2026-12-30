import { InventoryPage } from '../../support/pages/InventoryPage';

describe('DEV | Inventário e ordenação — SauceDemo', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
  });

  it('deve listar os produtos do catálogo após o login', () => {
    cy.get('[data-test="inventory-item"]').should('have.length.at.least', 6);
    cy.fixture('produtos').then((produtos) => {
      cy.contains('[data-test="inventory-item-name"]', produtos.mochila.nome).should(
        'be.visible'
      );
    });
  });

  it('deve ordenar os produtos por nome de A a Z', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.sortBy(produtos.ordenacao.nomeAz);
      InventoryPage.getProductNames().then((nomes) => {
        const esperado = [...nomes].sort((a, b) => a.localeCompare(b));
        expect(nomes, 'nomes em ordem crescente').to.deep.equal(esperado);
      });
    });
  });

  it('deve ordenar os produtos por nome de Z a A', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.sortBy(produtos.ordenacao.nomeZa);
      InventoryPage.getProductNames().then((nomes) => {
        const esperado = [...nomes].sort((a, b) => b.localeCompare(a));
        expect(nomes, 'nomes em ordem decrescente').to.deep.equal(esperado);
      });
    });
  });

  it('deve ordenar os produtos por preço do menor para o maior', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.sortBy(produtos.ordenacao.precoMenorMaior);
      InventoryPage.getProductPrices().then((precos) => {
        const esperado = [...precos].sort((a, b) => a - b);
        expect(precos, 'preços em ordem crescente').to.deep.equal(esperado);
      });
    });
  });

  it('deve ordenar os produtos por preço do maior para o menor', () => {
    cy.fixture('produtos').then((produtos) => {
      InventoryPage.sortBy(produtos.ordenacao.precoMaiorMenor);
      InventoryPage.getProductPrices().then((precos) => {
        const esperado = [...precos].sort((a, b) => b - a);
        expect(precos, 'preços em ordem decrescente').to.deep.equal(esperado);
      });
    });
  });
});
