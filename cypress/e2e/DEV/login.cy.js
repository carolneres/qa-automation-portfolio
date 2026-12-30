import { LoginPage } from '../../support/pages/LoginPage';
import { InventoryPage } from '../../support/pages/InventoryPage';
import { buildCredentials } from '../../support/helpers/dataBuilder';

describe('DEV | Login — SauceDemo', () => {
  beforeEach(() => {
    LoginPage.visit();
  });

  it('deve autenticar o usuário padrão e exibir o catálogo', () => {
    cy.fixture('usuarios').then((usuarios) => {
      const credenciais = buildCredentials({
        username: usuarios.valido.username,
        password: usuarios.valido.password,
      });

      LoginPage.login(credenciais.username, credenciais.password);
      InventoryPage.assertLoaded();
    });
  });

  it('deve exibir erro ao informar credenciais inválidas', () => {
    cy.fixture('usuarios').then((usuarios) => {
      LoginPage.login(usuarios.invalido.username, usuarios.invalido.password);
      LoginPage.assertErrorContains(usuarios.mensagens.credenciaisInvalidas);
      LoginPage.assertOnLoginPage();
    });
  });

  it('deve bloquear o acesso de usuário locked out', () => {
    cy.fixture('usuarios').then((usuarios) => {
      LoginPage.login(usuarios.bloqueado.username, usuarios.bloqueado.password);
      LoginPage.assertErrorContains(usuarios.mensagens.usuarioBloqueado);
      LoginPage.assertOnLoginPage();
    });
  });

  it('deve exigir o preenchimento do usuário', () => {
    cy.fixture('usuarios').then((usuarios) => {
      LoginPage.login('', usuarios.valido.password);
      LoginPage.assertErrorContains(usuarios.mensagens.usuarioObrigatorio);
    });
  });

  it('deve exigir o preenchimento da senha', () => {
    cy.fixture('usuarios').then((usuarios) => {
      LoginPage.login(usuarios.valido.username, '');
      LoginPage.assertErrorContains(usuarios.mensagens.senhaObrigatoria);
    });
  });

  it('deve exigir usuário e senha quando ambos os campos estão vazios', () => {
    cy.fixture('usuarios').then((usuarios) => {
      LoginPage.login('', '');
      LoginPage.assertErrorContains(usuarios.mensagens.usuarioObrigatorio);
    });
  });
});
