
# EduGestao-squad59

Sistema de gestão acadêmica com acesso para administradores e professores.

## Executar o projeto

Instale as dependências:

```bash
npm install
```

Inicie o aplicativo:

```bash
npm start
```

## Login administrativo

Na tela inicial, selecione **Entrar como administrador**.

Informe o código, o CPF e a área de acesso.

As credenciais de demonstração estão em `data/administradores.json`.

| Área | Código de teste | CPF de teste |
| --- | --- | --- |
| D.I | `ADM-DI-001` | `11144477735` |
| G.U.E | `ADM-GUE-001` | `52998224725` |

## Login do professor

Na tela inicial, selecione **Entrar como professor**.

Informe o código do professor e o CPF.

A autenticação utiliza `utils/autenticacaoProf.js` e `data/professores.json`.

| Professor | Código de teste | CPF de teste |
| --- | --- | --- |
| Carlos Silva | `PROF123` | `12345678901` |
| Ana Maria | `PROF456` | `98765432100` |

Após a autenticação, o professor poderá acessar sua área e sair da sessão.

## Estrutura do projeto

- `App.js` — navegação principal.
- `LoginAdm.js` — login administrativo.
- `LoginProfessor.js` — login do professor.
- `TelaAdministrativa.js` — área administrativa.
- `TelaProfessor.js` — área do professor.
- `data/` — dados de demonstração.
- `utils/` — funções de autenticação.
