class LoginPage {
  visit() {
    cy.visit('/');
    cy.get('[data-test="login-container"]').should('be.visible');
  }

  fillUsername(username) {
    const field = cy.get('[data-test="username"]').clear();
    if (username) {
      field.type(username);
    }
  }

  fillPassword(password) {
    const field = cy.get('[data-test="password"]').clear();
    if (password) {
      field.type(password, { log: false });
    }
  }

  submit() {
    cy.get('[data-test="login-button"]').click();
  }

  login(username, password) {
    this.fillUsername(username);
    this.fillPassword(password);
    this.submit();
  }

  assertErrorContains(message) {
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain', message);
  }

  assertOnLoginPage() {
    cy.url().should('eq', `${Cypress.config('baseUrl')}/`);
    cy.get('[data-test="login-button"]').should('be.visible');
  }
}

const loginPage = new LoginPage();
export { loginPage as LoginPage };
export default loginPage;
