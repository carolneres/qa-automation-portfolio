class InventoryPage {
  assertLoaded() {
    cy.url().should('include', '/inventory.html');
    cy.get('[data-test="inventory-container"]').should('be.visible');
    cy.get('[data-test="title"]').should('have.text', 'Products');
  }

  addProduct(productSlug) {
    cy.get(`[data-test="add-to-cart-${productSlug}"]`).click();
  }

  removeProduct(productSlug) {
    cy.get(`[data-test="remove-${productSlug}"]`).click();
  }

  openCart() {
    cy.get('[data-test="shopping-cart-link"]').click();
  }

  assertCartBadge(quantity) {
    if (quantity === 0) {
      cy.get('[data-test="shopping-cart-badge"]').should('not.exist');
      return;
    }
    cy.get('[data-test="shopping-cart-badge"]').should('have.text', String(quantity));
  }

  sortBy(optionValue) {
    cy.get('[data-test="product-sort-container"]').select(optionValue);
  }

  getProductNames() {
    return cy.get('[data-test="inventory-item-name"]').then(($els) =>
      [...$els].map((el) => el.innerText.trim())
    );
  }

  getProductPrices() {
    return cy.get('[data-test="inventory-item-price"]').then(($els) =>
      [...$els].map((el) => Number(el.innerText.replace('$', '')))
    );
  }
}

const inventoryPage = new InventoryPage();
export { inventoryPage as InventoryPage };
export default inventoryPage;
