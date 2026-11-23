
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

As credenciais de demonstração estão em `src/data/administradores.json`.

| Área | Código de teste | CPF de teste |
| --- | --- | --- |
| D.I | `ADM-DI-001` | `11144477735` |
| G.U.E | `ADM-GUE-001` | `52998224725` |

Na tela inicial do Expo, toque em **Entrar como administrador**, use a conta do D.I. e abra **Pedidos de escolas**. A tela apresenta uma lista compacta, pesquisa por escola, município, portaria ou INEP e filtros **Todas**, **Novas**, **Pendentes**, **Aprovadas** e **Negadas**.

Ao tocar em um card, a tela **DetalhePedidoEscolaDI** abre o pedido em três abas: **Resumo** (dados da escola, situação, projeto e parecer), **Portaria** (número, data, texto integral e anexos quando houver) e **Histórico** (linha do tempo derivada do JSON). O layout é inspirado nas páginas 12 e 13 do protótipo Figma, adaptado para aproveitar melhor a tela do celular. Sem anexos reais, a interface informa que não existem arquivos disponíveis e não oferece links fictícios.

As oito escolas exibidas na tela são instituições reais de Sergipe. Seus nomes, municípios, bairros, códigos INEP/MEC e códigos SIGA foram consultados no [cadastro público da SEDUC/SE](https://site.seduc.se.gov.br/redeEstadual/), e cada registro de `src/data/escolas.json` possui o link da ficha consultada no campo `fonte`.

O registro original `ESC001` ("Escola Estadual Modelo") foi mantido no JSON por compatibilidade com `src/data/professores.json`, mas **não aparece nos pedidos do D.I.**.

**Atenção:** os pedidos, as portarias, os projetos, as datas de movimentação, as aprovações e as negativas em `src/data/pedidosEscolasDI.json` são **simulações para teste de interface**, não documentos oficiais nem decisões reais sobre essas escolas. Cada solicitação traz `simulado: true`. A tela consulta os dados simulados dos arquivos JSON e permite registrar decisões de aprovação ou negação no armazenamento local do aplicativo, sem modificar os arquivos JSON originais nem enviar dados ao servidor.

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


## Criação de novas escolas pelo D.I.

Foram adicionadas duas telas ao painel da Diretoria de Inspeção:

- `NovaEscolaDI`: formulário para abertura de solicitação de criação de uma escola.
- `SolicitacaoNegadaDI`: formulário equivalente, com o parecer de negativa em destaque e opção de reenviar após correções.
- `FormularioEscolaDI`: componente compartilhado pelas duas telas, com identificação, endereço, rede de ensino, diretoria regional, turnos, capacidade, séries, disciplinas, professores e observações.

A tela de pedidos existente permite abrir o detalhe de uma solicitação negada e usar **Corrigir dados e reenviar**. O painel do D.I. também oferece atalhos para iniciar uma nova solicitação ou abrir o formulário de revisão.

As novas solicitações são salvas no armazenamento local do dispositivo (`AsyncStorage`, chave `@edugestao/solicitacoes-novas-escolas`). Isso permite demonstrar o fluxo sem alterar os JSONs de pedidos existentes. **O envio ainda não chega a um serviço oficial**: a integração com a API/backend do D.I. deverá ser conectada quando o endpoint estiver disponível. Os registros de demonstração existentes continuam sendo tratados como simulações.

### Branches sugeridas

O ZIP recebido não contém a pasta `.git`, portanto não foi possível preservar o histórico nem criar branches Git reais dentro do repositório original. Depois de extrair o projeto e inicializar/recuperar o repositório Git, use:

```bash
git switch -c feature/nova-escola-di
# Desenvolver/validar a tela NovaEscolaDI

git switch main
git switch -c feature/solicitacao-negada-di
# Desenvolver/validar a tela SolicitacaoNegadaDI
```

Os dois componentes já estão implementados e integrados no código entregue; os comandos acima criam branches locais para organizar revisão e commits separados.
