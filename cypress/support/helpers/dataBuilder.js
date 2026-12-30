/**
 * Construtor de massa de dados (data builder).
 * Evita hardcode espalhado nos specs e deixa o cenário explícito.
 */

const DEFAULT_CUSTOMER = {
  firstName: 'Carol',
  lastName: 'Neres',
  postalCode: '01310-100',
};

/**
 * Monta os dados de checkout. Qualquer campo pode ser sobrescrito,
 * inclusive com string vazia para cenários negativos.
 */
export function buildCheckoutCustomer(overrides = {}) {
  return {
    ...DEFAULT_CUSTOMER,
    ...overrides,
  };
}

/**
 * Credenciais de login a partir das variáveis do ambiente,
 * com possibilidade de forçar usuário/senha inválidos.
 */
export function buildCredentials(overrides = {}) {
  return {
    username: Cypress.expose('usuarioPadrao'),
    password: Cypress.expose('senha'),
    ...overrides,
  };
}

/**
 * Converte o nome visível do produto no slug usado pelos data-test da SauceDemo.
 * Ex.: "Sauce Labs Backpack" -> "sauce-labs-backpack"
 */
export function toProductSlug(productName) {
  return productName.trim().toLowerCase().replace(/\s+/g, '-');
}
