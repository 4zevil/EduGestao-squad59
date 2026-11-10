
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

Na tela inicial do Expo, toque em **Entrar como administrador**, use a conta do D.I. e abra **Pedidos de escolas**. A tela apresenta uma lista compacta, pesquisa por escola, município, portaria ou INEP e filtros **Todas**, **Novas**, **Pendentes**, **Aprovadas** e **Negadas**.

Ao tocar em um card, a tela **DetalhePedidoEscolaDI** abre o pedido em três abas: **Resumo** (dados da escola, situação, projeto e parecer), **Portaria** (número, data, texto integral e anexos quando houver) e **Histórico** (linha do tempo derivada do JSON). O layout é inspirado nas páginas 12 e 13 do protótipo Figma, adaptado para aproveitar melhor a tela do celular. Sem anexos reais, a interface informa que não existem arquivos disponíveis e não oferece links fictícios.

As oito escolas exibidas na tela são instituições reais de Sergipe. Seus nomes, municípios, bairros, códigos INEP/MEC e códigos SIGA foram consultados no [cadastro público da SEDUC/SE](https://site.seduc.se.gov.br/redeEstadual/), e cada registro de `data/escolas.json` possui o link da ficha consultada no campo `fonte`.

O registro original `ESC001` ("Escola Estadual Modelo") foi mantido no JSON por compatibilidade com `data/professores.json`, mas **não aparece nos pedidos do D.I.**.

**Atenção:** os pedidos, as portarias, os projetos, as datas de movimentação, as aprovações e as negativas em `data/pedidosEscolasDI.json` são **simulações para teste de interface**, não documentos oficiais nem decisões reais sobre essas escolas. Cada solicitação traz `simulado: true`. A tela apenas consulta os arquivos JSON; não envia projetos nem altera seus status.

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
