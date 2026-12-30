class CheckoutPage {
  assertOnInformationStep() {
    cy.url().should('include', '/checkout-step-one.html');
    cy.get('[data-test="checkout-info-container"]').should('be.visible');
  }

  fillInformation({ firstName, lastName, postalCode }) {
    const first = cy.get('[data-test="firstName"]').clear();
    if (firstName) {
      first.type(firstName);
    }

    const last = cy.get('[data-test="lastName"]').clear();
    if (lastName) {
      last.type(lastName);
    }

    const postal = cy.get('[data-test="postalCode"]').clear();
    if (postalCode) {
      postal.type(postalCode);
    }
  }

  continue() {
    cy.get('[data-test="continue"]').click();
  }

  cancel() {
    cy.get('[data-test="cancel"]').click();
  }

  assertErrorContains(message) {
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain', message);
  }

  assertOnOverviewStep() {
    cy.url().should('include', '/checkout-step-two.html');
    cy.get('[data-test="checkout-summary-container"]').should('be.visible');
    cy.get('[data-test="title"]').should('have.text', 'Checkout: Overview');
  }

  assertOverviewTotals() {
    cy.get('[data-test="subtotal-label"]').should('be.visible');
    cy.get('[data-test="tax-label"]').should('be.visible');
    cy.get('[data-test="total-label"]').should('be.visible');
  }

  finish() {
    cy.get('[data-test="finish"]').click();
  }

  assertOrderComplete() {
    cy.url().should('include', '/checkout-complete.html');
    cy.get('[data-test="checkout-complete-container"]').should('be.visible');
    cy.get('[data-test="complete-header"]').should(
      'have.text',
      'Thank you for your order!'
    );
  }

  backToProducts() {
    cy.get('[data-test="back-to-products"]').click();
  }
}

const checkoutPage = new CheckoutPage();
export { checkoutPage as CheckoutPage };
export default checkoutPage;
