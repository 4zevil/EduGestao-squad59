
# EduGestao-squad59

Sistema de gestão acadêmica com acesso para administradores e professores.

## Executar o projeto

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env.local` na raiz do projeto (ele não vai para o Git):

```env
EXPO_PUBLIC_API_URL=http://localhost:3001
EXPO_PUBLIC_API_TOKEN=qualquer-token-local
```

Para testar no celular pelo Expo Go, troque `localhost` pelo IP do computador na rede Wi-Fi (por exemplo, `http://192.168.0.10:3001`). O celular e o computador precisam estar na mesma rede.

Antes de abrir o Expo, inicie o servidor que lê e grava os arquivos JSON de `src/data/` e deixe esse terminal aberto:

```bash
npm run server
```

Em outro terminal, inicie o aplicativo:

```bash
npm start
```

Sem o servidor, o aplicativo mostra os dados dos arquivos JSON, mas as alterações (aprovações, portarias, pedidos) não são salvas.

## Login administrativo

Na tela inicial, selecione **Entrar como administrador**.

Informe o código, o CPF e a área de acesso.

As credenciais de demonstração estão em `src/data/administradores.json`.

| Área | Código de teste | CPF de teste |
| --- | --- | --- |
| D.I | `ADMDI001` | `11111111111` |
| G.U.E | `ADMGUE001` | `22222222222` |

Na tela inicial do Expo, toque em **Entrar como administrador**, use a conta do D.I. e abra **Pedidos de escolas**. A tela apresenta uma lista compacta, pesquisa por escola, município, portaria ou INEP e filtros **Todas**, **Novas**, **Pendentes**, **Aprovadas** e **Negadas**.

Ao tocar em um card, a tela **DetalhePedidoEscolaDI** abre o pedido em três abas: **Resumo** (dados da escola, situação, projeto e parecer), **Portaria** (número, data, texto integral e anexos quando houver) e **Histórico** (linha do tempo derivada do JSON). O layout é inspirado nas páginas 12 e 13 do protótipo Figma, adaptado para aproveitar melhor a tela do celular. Sem anexos reais, a interface informa que não existem arquivos disponíveis e não oferece links fictícios.

As oito escolas exibidas na tela são instituições reais de Sergipe. Seus nomes, municípios, bairros, códigos INEP/MEC e códigos SIGA foram consultados no [cadastro público da SEDUC/SE](https://site.seduc.se.gov.br/redeEstadual/), e cada registro de `src/data/escolas.json` possui o link da ficha consultada no campo `fonte`.

O registro `ESC001` foi mantido no JSON por compatibilidade com `src/data/professores.json`.

**Atenção:** os pedidos, as portarias, os projetos, as datas de movimentação, as aprovações e as negativas em `src/data/pedidosEscolasDI.json` são **simulações para teste de interface**, não documentos oficiais nem decisões reais sobre essas escolas. As decisões de aprovação ou negação são gravadas nos arquivos JSON pelo servidor local (`npm run server`). Ao aprovar um projeto, a escola e as turmas são criadas em `escolas.json` e `turmas.json`; se a escola já estiver cadastrada, apenas as turmas que ainda não existem são adicionadas.

## Login do professor

Na tela inicial, selecione **Entrar como professor**.

Informe o código do professor e o CPF.

A autenticação utiliza `src/utils/autenticacaoProf.js` e `src/data/professores.json`.

| Professor | Código de teste | CPF de teste |
| --- | --- | --- |
| Carlos Silva | `PROF123` | `12345678901` |
| Ana Maria | `PROF456` | `98765432100` |

Após a autenticação, o professor poderá acessar sua área e sair da sessão.

## Estrutura do projeto

- `App.js` — inicialização e navegação principal.
- `index.js` — ponto de entrada do Expo.
- `src/navigation/` — configuração das rotas da aplicação.
- `src/screens/auth/` — telas de autenticação.
- `src/screens/admin/` — telas administrativas.
- `src/screens/professor/` — telas do professor.
- `src/screens/common/` — telas compartilhadas.
- `src/components/` — componentes reutilizáveis.
- `src/data/` — dados JSON de demonstração.
- `src/utils/` — funções auxiliares e regras de negócio.
- `src/styles/` — tema visual e estilos compartilhados.
- `tests/` — testes automatizados.
