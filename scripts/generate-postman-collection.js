/**
 * Gera a coleção Postman v2.1 do ServeRest.
 * A coleção versionada é a fonte importável; este script só facilita manutenção.
 */
const fs = require('fs');
const path = require('path');

const test = (lines) => ({
  listen: 'test',
  script: { type: 'text/javascript', exec: lines },
});

const prerequest = (lines) => ({
  listen: 'prerequest',
  script: { type: 'text/javascript', exec: lines },
});

const jsonHeader = [{ key: 'Content-Type', value: 'application/json' }];
const authHeader = (tokenVar) => [
  { key: 'Content-Type', value: 'application/json' },
  { key: 'Authorization', value: `{{${tokenVar}}}` },
];

function request({ name, method, url, headers, body, events, description }) {
  const item = {
    name,
    request: {
      method,
      header: headers || [],
      url,
      description: description || '',
    },
  };
  if (body !== undefined) {
    item.request.body = {
      mode: 'raw',
      raw: typeof body === 'string' ? body : JSON.stringify(body, null, 2),
      options: { raw: { language: 'json' } },
    };
  }
  if (events) item.event = events;
  return item;
}

const collection = {
  info: {
    _postman_id: 'a3c8e2f1-7b64-4d91-9c0a-5e2f8b17d4c6',
    name: 'ServeRest — Portfólio QA (Carol Neres)',
    description:
      'Suíte de API contra o ServeRest público (https://serverest.dev).\n\n' +
      'Cobre usuários, login (encadeamento de token), produtos e carrinhos, ' +
      'com asserções de status, contrato e regras de negócio, incluindo cenários negativos.\n\n' +
      'A massa é gerada dinamicamente para evitar colisão com outros estudos na API pública.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  event: [
    prerequest([
      'if (!pm.collectionVariables.get("massaGerada")) {',
      '  const runId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;',
      '  pm.collectionVariables.set("runId", runId);',
      '  pm.collectionVariables.set("adminNome", `Admin Portfolio ${runId}`);',
      '  pm.collectionVariables.set("adminEmail", `carol.admin.${runId}@qa-portfolio.com`);',
      '  pm.collectionVariables.set("usuarioNome", `Cliente Portfolio ${runId}`);',
      '  pm.collectionVariables.set("usuarioEmail", `carol.cliente.${runId}@qa-portfolio.com`);',
      '  pm.collectionVariables.set("usuarioNomeEditado", `Cliente Editado ${runId}`);',
      '  pm.collectionVariables.set("produtoNome", `Produto Portfolio ${runId}`);',
      '  pm.collectionVariables.set("produtoNomeEditado", `Produto Editado ${runId}`);',
      '  pm.collectionVariables.set("senhaPadrao", "Teste@123");',
      '  pm.collectionVariables.set("massaGerada", "true");',
      '}',
    ]),
    test([
      'pm.test("Tempo de resposta abaixo de 5s", function () {',
      '  pm.expect(pm.response.responseTime).to.be.below(5000);',
      '});',
    ]),
  ],
  variable: [
    { key: 'massaGerada', value: '' },
    { key: 'runId', value: '' },
    { key: 'senhaPadrao', value: 'Teste@123' },
  ],
  item: [
    {
      name: '00 — Massa de dados e autenticação',
      item: [
        request({
          name: 'POST /usuarios — cadastrar administrador',
          method: 'POST',
          url: '{{baseUrl}}/usuarios',
          headers: jsonHeader,
          body: {
            nome: '{{adminNome}}',
            email: '{{adminEmail}}',
            password: '{{senhaPadrao}}',
            administrador: 'true',
          },
          events: [
            test([
              'pm.test("Status 201 — administrador cadastrado", function () {',
              '  pm.response.to.have.status(201);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de cadastro", function () {',
              '  pm.expect(json).to.have.property("message", "Cadastro realizado com sucesso");',
              '  pm.expect(json).to.have.property("_id").and.to.be.a("string").and.to.have.lengthOf(16);',
              '});',
              'pm.collectionVariables.set("adminId", json._id);',
            ]),
          ],
        }),
        request({
          name: 'POST /login — autenticar administrador e encadear token',
          method: 'POST',
          url: '{{baseUrl}}/login',
          headers: jsonHeader,
          body: {
            email: '{{adminEmail}}',
            password: '{{senhaPadrao}}',
          },
          events: [
            test([
              'pm.test("Status 200 — login do administrador", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de login com token Bearer", function () {',
              '  pm.expect(json.message).to.eql("Login realizado com sucesso");',
              '  pm.expect(json.authorization).to.be.a("string").and.to.match(/^Bearer\\s.+/);',
              '});',
              'pm.collectionVariables.set("tokenAdmin", json.authorization);',
            ]),
          ],
        }),
        request({
          name: 'POST /usuarios — cadastrar usuário comum',
          method: 'POST',
          url: '{{baseUrl}}/usuarios',
          headers: jsonHeader,
          body: {
            nome: '{{usuarioNome}}',
            email: '{{usuarioEmail}}',
            password: '{{senhaPadrao}}',
            administrador: 'false',
          },
          events: [
            test([
              'pm.test("Status 201 — usuário comum cadastrado", function () {',
              '  pm.response.to.have.status(201);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de cadastro", function () {',
              '  pm.expect(json.message).to.eql("Cadastro realizado com sucesso");',
              '  pm.expect(json._id).to.be.a("string").and.to.have.lengthOf(16);',
              '});',
              'pm.collectionVariables.set("usuarioId", json._id);',
            ]),
          ],
        }),
        request({
          name: 'POST /login — autenticar usuário comum e encadear token',
          method: 'POST',
          url: '{{baseUrl}}/login',
          headers: jsonHeader,
          body: {
            email: '{{usuarioEmail}}',
            password: '{{senhaPadrao}}',
          },
          events: [
            test([
              'pm.test("Status 200 — login do usuário comum", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Token do usuário comum disponível", function () {',
              '  pm.expect(json.authorization).to.match(/^Bearer\\s.+/);',
              '});',
              'pm.collectionVariables.set("tokenUsuario", json.authorization);',
            ]),
          ],
        }),
      ],
    },
    {
      name: '01 — Login',
      item: [
        request({
          name: 'POST /login — senha inválida (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/login',
          headers: jsonHeader,
          body: {
            email: '{{usuarioEmail}}',
            password: 'senha-errada',
          },
          events: [
            test([
              'pm.test("Status 401 — credenciais inválidas", function () {',
              '  pm.response.to.have.status(401);',
              '});',
              'pm.test("Mensagem de negócio", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Email e/ou senha inválidos");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /login — campos obrigatórios ausentes (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/login',
          headers: jsonHeader,
          body: {},
          events: [
            test([
              'pm.test("Status 400 — payload inválido", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de validação de login", function () {',
              '  pm.expect(json.email).to.eql("email é obrigatório");',
              '  pm.expect(json.password).to.eql("password é obrigatório");',
              '});',
            ]),
          ],
        }),
      ],
    },
    {
      name: '02 — Usuários',
      item: [
        request({
          name: 'GET /usuarios — listar e validar contrato',
          method: 'GET',
          url: '{{baseUrl}}/usuarios',
          events: [
            test([
              'pm.test("Status 200 — lista de usuários", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato da listagem", function () {',
              '  pm.expect(json).to.have.property("quantidade").and.to.be.a("number");',
              '  pm.expect(json.usuarios).to.be.an("array");',
              '  pm.expect(json.quantidade).to.eql(json.usuarios.length);',
              '});',
              'pm.test("Cada usuário possui o schema esperado", function () {',
              '  json.usuarios.slice(0, 5).forEach((usuario) => {',
              '    pm.expect(usuario).to.include.all.keys("nome", "email", "password", "administrador", "_id");',
              '    pm.expect(usuario.administrador).to.be.oneOf(["true", "false"]);',
              '  });',
              '});',
              'pm.test("Usuário comum da massa aparece na listagem", function () {',
              '  const encontrado = json.usuarios.find((u) => u._id === pm.collectionVariables.get("usuarioId"));',
              '  pm.expect(encontrado, "usuário criado na massa").to.exist;',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /usuarios/{id} — buscar usuário comum',
          method: 'GET',
          url: '{{baseUrl}}/usuarios/{{usuarioId}}',
          events: [
            test([
              'pm.test("Status 200 — usuário encontrado", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato e dados do usuário criado", function () {',
              '  pm.expect(json).to.include.all.keys("nome", "email", "password", "administrador", "_id");',
              '  pm.expect(json._id).to.eql(pm.collectionVariables.get("usuarioId"));',
              '  pm.expect(json.email).to.eql(pm.collectionVariables.get("usuarioEmail"));',
              '  pm.expect(json.administrador).to.eql("false");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'PUT /usuarios/{id} — editar usuário comum',
          method: 'PUT',
          url: '{{baseUrl}}/usuarios/{{usuarioId}}',
          headers: jsonHeader,
          body: {
            nome: '{{usuarioNomeEditado}}',
            email: '{{usuarioEmail}}',
            password: '{{senhaPadrao}}',
            administrador: 'false',
          },
          events: [
            test([
              'pm.test("Status 200 — usuário alterado", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'pm.test("Mensagem de alteração", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Registro alterado com sucesso");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /usuarios/{id} — confirmar edição',
          method: 'GET',
          url: '{{baseUrl}}/usuarios/{{usuarioId}}',
          events: [
            test([
              'pm.test("Status 200", function () { pm.response.to.have.status(200); });',
              'pm.test("Nome atualizado persistiu", function () {',
              '  pm.expect(pm.response.json().nome).to.eql(pm.collectionVariables.get("usuarioNomeEditado"));',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /usuarios — e-mail duplicado (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/usuarios',
          headers: jsonHeader,
          body: {
            nome: 'Duplicado',
            email: '{{usuarioEmail}}',
            password: '{{senhaPadrao}}',
            administrador: 'false',
          },
          events: [
            test([
              'pm.test("Status 400 — e-mail já utilizado", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Regra de unicidade de e-mail", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Este email já está sendo usado");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /usuarios — campos obrigatórios ausentes (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/usuarios',
          headers: jsonHeader,
          body: {},
          events: [
            test([
              'pm.test("Status 400 — payload inválido", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de campos obrigatórios", function () {',
              '  pm.expect(json.nome).to.eql("nome é obrigatório");',
              '  pm.expect(json.email).to.eql("email é obrigatório");',
              '  pm.expect(json.password).to.eql("password é obrigatório");',
              '  pm.expect(json.administrador).to.eql("administrador é obrigatório");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /usuarios/{id} — ID inexistente (negativo)',
          method: 'GET',
          url: '{{baseUrl}}/usuarios/abcdefghijklmnop',
          events: [
            test([
              'pm.test("Status 400 — usuário não encontrado", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Mensagem de negócio", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Usuário não encontrado");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /usuarios — filtro de e-mail inválido (negativo)',
          method: 'GET',
          url: '{{baseUrl}}/usuarios?email=nao-e-email',
          events: [
            test([
              'pm.test("Status 400 — filtro inválido", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Mensagem de validação do filtro", function () {',
              '  pm.expect(pm.response.json().email).to.eql("email deve ser um email válido");',
              '});',
            ]),
          ],
        }),
      ],
    },
    {
      name: '03 — Produtos',
      item: [
        request({
          name: 'GET /produtos — listar e validar contrato',
          method: 'GET',
          url: '{{baseUrl}}/produtos',
          events: [
            test([
              'pm.test("Status 200 — lista de produtos", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato da listagem de produtos", function () {',
              '  pm.expect(json.quantidade).to.be.a("number");',
              '  pm.expect(json.produtos).to.be.an("array");',
              '  pm.expect(json.quantidade).to.eql(json.produtos.length);',
              '});',
              'if (json.produtos.length) {',
              '  pm.test("Schema do produto", function () {',
              '    const produto = json.produtos[0];',
              '    pm.expect(produto).to.include.all.keys("nome", "preco", "descricao", "quantidade", "_id");',
              '    pm.expect(produto.preco).to.be.a("number");',
              '    pm.expect(produto.quantidade).to.be.a("number");',
              '  });',
              '}',
            ]),
          ],
        }),
        request({
          name: 'POST /produtos — cadastrar como administrador',
          method: 'POST',
          url: '{{baseUrl}}/produtos',
          headers: authHeader('tokenAdmin'),
          body: {
            nome: '{{produtoNome}}',
            preco: 49,
            descricao: 'Produto criado pela suíte de portfólio',
            quantidade: 5,
          },
          events: [
            test([
              'pm.test("Status 201 — produto cadastrado", function () {',
              '  pm.response.to.have.status(201);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de cadastro de produto", function () {',
              '  pm.expect(json.message).to.eql("Cadastro realizado com sucesso");',
              '  pm.expect(json._id).to.be.a("string").and.to.have.lengthOf(16);',
              '});',
              'pm.collectionVariables.set("produtoId", json._id);',
              'pm.collectionVariables.set("estoqueInicial", "5");',
            ]),
          ],
        }),
        request({
          name: 'GET /produtos/{id} — buscar produto criado',
          method: 'GET',
          url: '{{baseUrl}}/produtos/{{produtoId}}',
          events: [
            test([
              'pm.test("Status 200 — produto encontrado", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato e dados do produto", function () {',
              '  pm.expect(json).to.include.all.keys("nome", "preco", "descricao", "quantidade", "_id");',
              '  pm.expect(json._id).to.eql(pm.collectionVariables.get("produtoId"));',
              '  pm.expect(json.nome).to.eql(pm.collectionVariables.get("produtoNome"));',
              '  pm.expect(json.preco).to.eql(49);',
              '  pm.expect(json.quantidade).to.eql(5);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'PUT /produtos/{id} — editar produto',
          method: 'PUT',
          url: '{{baseUrl}}/produtos/{{produtoId}}',
          headers: authHeader('tokenAdmin'),
          body: {
            nome: '{{produtoNomeEditado}}',
            preco: 59,
            descricao: 'Produto editado pela suíte de portfólio',
            quantidade: 5,
          },
          events: [
            test([
              'pm.test("Status 200 — produto alterado", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'pm.test("Mensagem de alteração", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Registro alterado com sucesso");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /produtos — sem token (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/produtos',
          headers: jsonHeader,
          body: {
            nome: 'Produto Sem Token',
            preco: 10,
            descricao: 'Nao deve cadastrar',
            quantidade: 1,
          },
          events: [
            test([
              'pm.test("Status 401 — token ausente", function () {',
              '  pm.response.to.have.status(401);',
              '});',
              'pm.test("Mensagem de autenticação", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Token de acesso ausente, inválido, expirado ou usuário do token não existe mais");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /produtos — usuário não administrador (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/produtos',
          headers: authHeader('tokenUsuario'),
          body: {
            nome: 'Produto Usuario Comum',
            preco: 10,
            descricao: 'Nao deve cadastrar',
            quantidade: 1,
          },
          events: [
            test([
              'pm.test("Status 403 — rota exclusiva de administrador", function () {',
              '  pm.response.to.have.status(403);',
              '});',
              'pm.test("Regra de autorização", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Rota exclusiva para administradores");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /produtos — nome duplicado (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/produtos',
          headers: authHeader('tokenAdmin'),
          body: {
            nome: '{{produtoNomeEditado}}',
            preco: 59,
            descricao: 'Duplicado',
            quantidade: 1,
          },
          events: [
            test([
              'pm.test("Status 400 — nome já utilizado", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Regra de unicidade do nome", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Já existe produto com esse nome");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /produtos — payload inválido (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/produtos',
          headers: authHeader('tokenAdmin'),
          body: { nome: '' },
          events: [
            test([
              'pm.test("Status 400 — payload inválido", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de validação de produto", function () {',
              '  pm.expect(json.nome).to.eql("nome não pode ficar em branco");',
              '  pm.expect(json.preco).to.eql("preco é obrigatório");',
              '  pm.expect(json.descricao).to.eql("descricao é obrigatório");',
              '  pm.expect(json.quantidade).to.eql("quantidade é obrigatório");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /produtos/{id} — ID inexistente (negativo)',
          method: 'GET',
          url: '{{baseUrl}}/produtos/abcdefghijklmnop',
          events: [
            test([
              'pm.test("Status 400 — produto não encontrado", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Mensagem de negócio", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Produto não encontrado");',
              '});',
            ]),
          ],
        }),
      ],
    },
    {
      name: '04 — Carrinhos',
      item: [
        request({
          name: 'POST /carrinhos — cadastrar carrinho do usuário comum',
          method: 'POST',
          url: '{{baseUrl}}/carrinhos',
          headers: authHeader('tokenUsuario'),
          body: {
            produtos: [{ idProduto: '{{produtoId}}', quantidade: 1 }],
          },
          events: [
            test([
              'pm.test("Status 201 — carrinho cadastrado", function () {',
              '  pm.response.to.have.status(201);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato de cadastro de carrinho", function () {',
              '  pm.expect(json.message).to.eql("Cadastro realizado com sucesso");',
              '  pm.expect(json._id).to.be.a("string").and.to.have.lengthOf(16);',
              '});',
              'pm.collectionVariables.set("carrinhoId", json._id);',
            ]),
          ],
        }),
        request({
          name: 'GET /carrinhos/{id} — validar totais e contrato',
          method: 'GET',
          url: '{{baseUrl}}/carrinhos/{{carrinhoId}}',
          events: [
            test([
              'pm.test("Status 200 — carrinho encontrado", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato do carrinho", function () {',
              '  pm.expect(json).to.include.all.keys("produtos", "precoTotal", "quantidadeTotal", "idUsuario", "_id");',
              '  pm.expect(json.produtos).to.be.an("array").and.to.have.lengthOf(1);',
              '  pm.expect(json.produtos[0]).to.include.all.keys("idProduto", "quantidade", "precoUnitario");',
              '});',
              'pm.test("Regra de negócio: totais do carrinho", function () {',
              '  pm.expect(json._id).to.eql(pm.collectionVariables.get("carrinhoId"));',
              '  pm.expect(json.idUsuario).to.eql(pm.collectionVariables.get("usuarioId"));',
              '  pm.expect(json.produtos[0].idProduto).to.eql(pm.collectionVariables.get("produtoId"));',
              '  pm.expect(json.produtos[0].quantidade).to.eql(1);',
              '  pm.expect(json.produtos[0].precoUnitario).to.eql(59);',
              '  pm.expect(json.quantidadeTotal).to.eql(1);',
              '  pm.expect(json.precoTotal).to.eql(59);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /produtos/{id} — estoque baixado após inclusão no carrinho',
          method: 'GET',
          url: '{{baseUrl}}/produtos/{{produtoId}}',
          events: [
            test([
              'pm.test("Status 200", function () { pm.response.to.have.status(200); });',
              'pm.test("Regra de negócio: estoque reduzido em 1", function () {',
              '  pm.expect(pm.response.json().quantidade).to.eql(4);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /carrinhos — listar e validar contrato',
          method: 'GET',
          url: '{{baseUrl}}/carrinhos',
          events: [
            test([
              'pm.test("Status 200 — lista de carrinhos", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Contrato da listagem de carrinhos", function () {',
              '  pm.expect(json.quantidade).to.be.a("number");',
              '  pm.expect(json.carrinhos).to.be.an("array");',
              '  pm.expect(json.quantidade).to.eql(json.carrinhos.length);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /carrinhos — segundo carrinho para o mesmo usuário (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/carrinhos',
          headers: authHeader('tokenUsuario'),
          body: {
            produtos: [{ idProduto: '{{produtoId}}', quantidade: 1 }],
          },
          events: [
            test([
              'pm.test("Status 400 — um carrinho por usuário", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Regra de negócio", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Não é permitido ter mais de 1 carrinho");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'DELETE /usuarios/{id} — usuário com carrinho (negativo)',
          method: 'DELETE',
          url: '{{baseUrl}}/usuarios/{{usuarioId}}',
          events: [
            test([
              'pm.test("Status 400 — exclusão bloqueada", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Regra: não excluir usuário com carrinho", function () {',
              '  pm.expect(json.message).to.eql("Não é permitido excluir usuário com carrinho cadastrado");',
              '  pm.expect(json.idCarrinho).to.eql(pm.collectionVariables.get("carrinhoId"));',
              '});',
            ]),
          ],
        }),
        request({
          name: 'DELETE /produtos/{id} — produto presente em carrinho (negativo)',
          method: 'DELETE',
          url: '{{baseUrl}}/produtos/{{produtoId}}',
          headers: authHeader('tokenAdmin'),
          events: [
            test([
              'pm.test("Status 400 — exclusão bloqueada", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Regra: não excluir produto de carrinho", function () {',
              '  pm.expect(json.message).to.eql("Não é permitido excluir produto que faz parte de carrinho");',
              '  pm.expect(json.idCarrinhos).to.include(pm.collectionVariables.get("carrinhoId"));',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /carrinhos — produto inexistente (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/carrinhos',
          headers: authHeader('tokenAdmin'),
          body: {
            produtos: [{ idProduto: 'abcdefghijklmnop', quantidade: 1 }],
          },
          events: [
            test([
              'pm.test("Status 400 — produto inexistente", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Mensagem de negócio", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Produto não encontrado");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /carrinhos — sem token (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/carrinhos',
          headers: jsonHeader,
          body: {
            produtos: [{ idProduto: '{{produtoId}}', quantidade: 1 }],
          },
          events: [
            test([
              'pm.test("Status 401 — token ausente", function () {',
              '  pm.response.to.have.status(401);',
              '});',
              'pm.test("Mensagem de autenticação", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Token de acesso ausente, inválido, expirado ou usuário do token não existe mais");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'DELETE /carrinhos/cancelar-compra — cancelar e reabastecer estoque',
          method: 'DELETE',
          url: '{{baseUrl}}/carrinhos/cancelar-compra',
          headers: [{ key: 'Authorization', value: '{{tokenUsuario}}' }],
          events: [
            test([
              'pm.test("Status 200 — compra cancelada", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'pm.test("Mensagem de cancelamento com reposição de estoque", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Registro excluído com sucesso. Estoque dos produtos reabastecido");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /produtos/{id} — estoque reabastecido após cancelamento',
          method: 'GET',
          url: '{{baseUrl}}/produtos/{{produtoId}}',
          events: [
            test([
              'pm.test("Status 200", function () { pm.response.to.have.status(200); });',
              'pm.test("Regra de negócio: cancelar compra devolve o estoque", function () {',
              '  pm.expect(pm.response.json().quantidade).to.eql(5);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /carrinhos — novo carrinho para concluir compra',
          method: 'POST',
          url: '{{baseUrl}}/carrinhos',
          headers: authHeader('tokenUsuario'),
          body: {
            produtos: [{ idProduto: '{{produtoId}}', quantidade: 1 }],
          },
          events: [
            test([
              'pm.test("Status 201 — carrinho recriado", function () {',
              '  pm.response.to.have.status(201);',
              '});',
              'pm.collectionVariables.set("carrinhoId", pm.response.json()._id);',
            ]),
          ],
        }),
        request({
          name: 'DELETE /carrinhos/concluir-compra — concluir compra',
          method: 'DELETE',
          url: '{{baseUrl}}/carrinhos/concluir-compra',
          headers: [{ key: 'Authorization', value: '{{tokenUsuario}}' }],
          events: [
            test([
              'pm.test("Status 200 — compra concluída", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'pm.test("Mensagem de conclusão", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Registro excluído com sucesso");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /produtos/{id} — estoque permanece baixado após concluir compra',
          method: 'GET',
          url: '{{baseUrl}}/produtos/{{produtoId}}',
          events: [
            test([
              'pm.test("Status 200", function () { pm.response.to.have.status(200); });',
              'pm.test("Regra de negócio: concluir compra não devolve estoque", function () {',
              '  pm.expect(pm.response.json().quantidade).to.eql(4);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'POST /carrinhos — quantidade acima do estoque (negativo)',
          method: 'POST',
          url: '{{baseUrl}}/carrinhos',
          headers: authHeader('tokenUsuario'),
          body: {
            produtos: [{ idProduto: '{{produtoId}}', quantidade: 99 }],
          },
          events: [
            test([
              'pm.test("Status 400 — estoque insuficiente", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'const json = pm.response.json();',
              'pm.test("Regra de estoque", function () {',
              '  pm.expect(json.message).to.eql("Produto não possui quantidade suficiente");',
              '  pm.expect(json.item.quantidadeEstoque).to.eql(4);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /carrinhos/{id} — ID inexistente (negativo)',
          method: 'GET',
          url: '{{baseUrl}}/carrinhos/abcdefghijklmnop',
          events: [
            test([
              'pm.test("Status 400 — carrinho não encontrado", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Mensagem de negócio", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Carrinho não encontrado");',
              '});',
            ]),
          ],
        }),
      ],
    },
    {
      name: '05 — Limpeza da massa',
      item: [
        request({
          name: 'DELETE /produtos/{id} — excluir produto da massa',
          method: 'DELETE',
          url: '{{baseUrl}}/produtos/{{produtoId}}',
          headers: authHeader('tokenAdmin'),
          events: [
            test([
              'pm.test("Status 200 — produto excluído", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'pm.test("Mensagem de exclusão", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Registro excluído com sucesso");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'DELETE /usuarios/{id} — excluir usuário comum',
          method: 'DELETE',
          url: '{{baseUrl}}/usuarios/{{usuarioId}}',
          events: [
            test([
              'pm.test("Status 200 — usuário comum excluído", function () {',
              '  pm.response.to.have.status(200);',
              '});',
              'pm.test("Mensagem de exclusão", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Registro excluído com sucesso");',
              '});',
            ]),
          ],
        }),
        request({
          name: 'DELETE /usuarios/{id} — excluir administrador',
          method: 'DELETE',
          url: '{{baseUrl}}/usuarios/{{adminId}}',
          events: [
            test([
              'pm.test("Status 200 — administrador excluído", function () {',
              '  pm.response.to.have.status(200);',
              '});',
            ]),
          ],
        }),
        request({
          name: 'GET /usuarios/{id} — usuário excluído não deve existir',
          method: 'GET',
          url: '{{baseUrl}}/usuarios/{{usuarioId}}',
          events: [
            test([
              'pm.test("Status 400 — usuário removido", function () {',
              '  pm.response.to.have.status(400);',
              '});',
              'pm.test("Mensagem de negócio", function () {',
              '  pm.expect(pm.response.json().message).to.eql("Usuário não encontrado");',
              '});',
            ]),
          ],
        }),
      ],
    },
  ],
};

const out = path.join(__dirname, '..', 'postman', 'collections', 'ServeRest.postman_collection.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(collection, null, 2) + '\n');
console.log(`Coleção gerada em ${out}`);
