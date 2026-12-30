class CartPage {
  assertLoaded() {
    cy.url().should('include', '/cart.html');
    cy.get('[data-test="cart-contents-container"]').should('be.visible');
    cy.get('[data-test="title"]').should('have.text', 'Your Cart');
  }

  assertProductPresent(productName) {
    cy.contains('[data-test="inventory-item-name"]', productName).should('be.visible');
  }

  assertProductAbsent(productName) {
    cy.contains('[data-test="inventory-item-name"]', productName).should('not.exist');
  }

  assertItemCount(count) {
    if (count === 0) {
      cy.get('[data-test="inventory-item"]').should('not.exist');
      return;
    }
    cy.get('[data-test="inventory-item"]').should('have.length', count);
  }

  removeProduct(productSlug) {
    cy.get(`[data-test="remove-${productSlug}"]`).click();
  }

  continueShopping() {
    cy.get('[data-test="continue-shopping"]').click();
  }

  checkout() {
    cy.get('[data-test="checkout"]').click();
  }
}

const cartPage = new CartPage();
export { cartPage as CartPage };
export default cartPage;
