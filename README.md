# Portfólio de Automação de Testes

<p align="center">
  <img alt="CI" src="https://github.com/carolneres/qa-automation-portfolio/actions/workflows/ci.yml/badge.svg" />
  <img alt="Cypress" src="https://img.shields.io/badge/Cypress-15.21.2-17202C?logo=cypress&logoColor=white" />
  <img alt="Postman" src="https://img.shields.io/badge/Postman-Newman-FF6C37?logo=postman&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-blue.svg" />
</p>

Projeto público de **QA / automação de testes** com cobertura E2E em Cypress, testes de API em Postman/Newman e pipeline de CI no GitHub Actions.

Todos os alvos são **ambientes públicos de prática**:

- UI: [SauceDemo](https://www.saucedemo.com) — loja demo
- API: [ServeRest](https://serverest.dev) — API REST gratuita para estudo

Não há dados reais de negócio, URLs internas ou dependência de sistemas proprietários.

---

## Objetivo

Demonstrar, de ponta a ponta, uma estrutura próxima da usada em times de qualidade:

- organização por **ambiente** (DEV e HOM)
- Page Objects, custom commands e fixtures
- massa de dados com *data builder*
- cenários felizes **e** negativos
- contrato + regras de negócio na API
- evidências (HTML, screenshots e vídeos)
- execução automatizada em CI

---

## Stack

| Camada | Tecnologia |
| --- | --- |
| E2E / UI | Cypress 15 + JavaScript |
| Relatório E2E | cypress-mochawesome-reporter |
| API | Postman Collection v2.1 + Newman |
| Relatório API | newman-reporter-htmlextra |
| CI/CD | GitHub Actions |
| Runtime | Node.js 22+ |

---

## Estrutura do projeto

```text
qa-automation-portfolio/
├── .github/workflows/ci.yml          # Pipeline: Cypress HOM, Cypress DEV e Newman
├── config/
│   ├── cypress.dev.config.js         # Config exclusiva do ambiente DEV
│   ├── cypress.hom.config.js         # Config exclusiva do ambiente HOM
│   ├── createCypressConfig.js        # Fábrica compartilhada de configuração
│   └── env/
│       ├── dev.json                  # Variáveis e massa do DEV
│       └── hom.json                  # Variáveis e massa do HOM
├── cypress/
│   ├── e2e/
│   │   ├── DEV/                      # Suíte completa (feliz + negativo)
│   │   │   ├── login.cy.js
│   │   │   ├── inventario.cy.js
│   │   │   ├── carrinho.cy.js
│   │   │   └── checkout.cy.js
│   │   └── HOM/                      # Smoke do caminho feliz
│   │       ├── login.cy.js
│   │       └── compra.cy.js
│   ├── fixtures/                     # Massa estática (usuários, produtos, checkout)
│   └── support/
│       ├── commands.js               # Custom commands (login, carrinho)
│       ├── helpers/dataBuilder.js    # Construtor de massa de dados
│       └── pages/                    # Page Objects
├── postman/
│   ├── collections/ServeRest.postman_collection.json
│   └── environments/ServeRest.postman_environment.json
├── reports/                          # Gerado em tempo de execução (não versionado)
├── LICENSE
└── package.json
```

---

## Estratégia de testes

### UI — SauceDemo

| Ambiente | Intenção | Cobertura |
| --- | --- | --- |
| **DEV** | Qualidade do incremento | Login válido e inválido, usuário bloqueado, campos vazios, ordenação, inclusão/remoção no carrinho, validação do checkout e compra completa |
| **HOM** | Smoke de homologação | Apenas caminho feliz: login + compra |

A suíte DEV protege regras e mensagens de erro. A suíte HOM responde rápido se o fluxo crítico de compra continua de pé.

Padrões aplicados:

- **Page Objects** para isolar seletores e ações de tela
- **Custom commands** (`cy.login`, `cy.loginAsStandardUser`)
- **Fixtures** para massa estável
- **Data builder** (`buildCheckoutCustomer`, `buildCredentials`) para montar cenários sem espalhar literais
- `data-test` como seletor principal, reduzindo fragilidade

### API — ServeRest

A coleção Postman cobre:

- **Usuários**: cadastro, consulta, edição, exclusão, e-mail duplicado e payload inválido
- **Login**: sucesso com encadeamento de token (`Bearer`) e falhas de autenticação
- **Produtos**: CRUD administrativo, autorização (401/403), nome duplicado e contrato
- **Carrinhos**: um carrinho por usuário, baixa/reposição de estoque, cancelamento vs. conclusão da compra

Cada request relevante valida:

1. **status HTTP**
2. **schema/contrato** da resposta
3. **regra de negócio** (estoque, unicidade, permissão)

A massa é gerada em tempo de execução (`runId`) para não colidir com outros estudos na API pública. Ao final, a pasta de limpeza remove produto e usuários criados.

---

## Como executar localmente

### Pré-requisitos

- Node.js 22 ou superior
- Google Chrome (execução headless)
- npm

### Instalação

```bash
git clone https://github.com/carolneres/qa-automation-portfolio.git
cd qa-automation-portfolio
npm install
```

### Cypress

```bash
# Homologação — caminho feliz
npm run test:hom

# Desenvolvimento — suíte E2E completa
npm run test:dev

# Modo interativo
npm run cy:open:dev
npm run cy:open:hom
```

### API com Newman

```bash
npm run test:api
```

A coleção também pode ser importada no Postman:

- Collection: `postman/collections/ServeRest.postman_collection.json`
- Environment: `postman/environments/ServeRest.postman_environment.json`

O environment guarda só a `baseUrl`. Tokens, IDs e e-mails da execução ficam em variáveis de coleção, geradas no pré-request, para não serem sobrescritos por valores vazios.

### Tudo

```bash
npm run test:all
```

---

## Relatórios

Após a execução, os HTMLs ficam em:

| Suíte | Caminho |
| --- | --- |
| Cypress DEV | `reports/cypress/dev/index.html` |
| Cypress HOM | `reports/cypress/hom/index.html` |
| Newman | `reports/newman/index.html` |

Em caso de falha, o Cypress grava:

- screenshots em `cypress/screenshots/<ambiente>/`
- vídeos em `cypress/videos/<ambiente>/`

Abra o HTML no navegador para revisar o resultado com evidências.

---

## CI — GitHub Actions

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) dispara em:

- `push`
- `pull_request`
- `workflow_dispatch` (execução manual)

Três jobs em paralelo:

1. **Cypress HOM** — smoke do caminho feliz
2. **Cypress DEV** — regressão E2E completa
3. **Newman** — suíte de API do ServeRest

Os relatórios são publicados como *artifacts* da execução, mesmo quando algum teste falha (`if: always()`).

O badge no topo deste README aponta para o status atual do pipeline.

---

## Boas práticas evidenciadas

- Separação clara de ambientes, configs e variáveis
- Independência dos testes de UI (login no `beforeEach` quando necessário)
- Massa dinâmica na API pública, com limpeza ao final
- Asserções de contrato além do status code
- Cenários negativos tratados como cidadãos de primeira classe
- Pipeline reproduzível com `npm ci`

---

## Autora

**Carol Neres**  
Analista de Qualidade / QA

- LinkedIn: [adicione aqui o link do perfil](https://www.linkedin.com/in/seu-perfil)
- GitHub: [carolneres](https://github.com/carolneres)

Este repositório é um portfólio pessoal de estudos e demonstração técnica.

---

## Licença

Distribuído sob a licença [MIT](LICENSE).
