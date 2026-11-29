# Revisão da entrega final — 29/11/2026

Referência: histórias do código final do projeto Taiga jois-squad-59, recuperadas do histórico autenticado da revisão. As sprints de protótipo foram excluídas. O estado “concluído” no quadro não foi usado como prova de funcionamento.

## Cobertura das sprints

| Sprint | Histórias | Verificação e resultado |
| --- | --- | --- |
| Tela inicial: primeiros passos em código | 88, 110, 111, 113 | Entrada por perfil, login e navegação compartilhada. |
| Algumas telas de professor | 114–124 | Painel, calendário, turmas, detalhes e ementas; cabeçalho e campos consistentes. |
| Nova parte do código | 125–136 | Diários e solicitações; listas compactas e dados acadêmicos atualizados. |
| Começo do ADM | 140–151 | Gestão de escolas e turmas, seleção de professores/disciplinas/alunos, filtros e projetos para análise do DI. |
| Umas coisas do DI | 152–163 | Portarias, projetos, aprovação/negação e persistência dos resultados em JSON. |
| Terminar a aplicação | 165–175 | Revisão conjunta professor/GUE/DI e tratamento de falhas de gravação. |
| Fechatorio do projeto | 176–179, 181–182 | Refinamento do código e evidências de testes. Relatório acadêmico, slides, estudo e avaliação 360 são entregas externas ao código. |

## Ajustes realizados

- Cabeçalho único, voltar à esquerda e sair/fechar em posições previsíveis; campos e buscas compartilhados, áreas de toque ampliadas e modais com rolagem própria.
- CPF com limite de 11 dígitos e pontuação; datas e horários com máscara, colagem e validação. Horários inválidos são rejeitados sem transformar silenciosamente o valor digitado.
- Painéis e diários mais compactos; documentos longos e detalhes secundários recolhíveis.
- Criação/edição de turma pelo GUE gera solicitação ao DI, incluindo vínculos com professores, disciplinas e alunos. A aprovação aplica os dados e depois conclui o pedido.
- Rejeição de projeto conserva os dados para reformulação. Escolas e turmas são gravadas antes da confirmação da aprovação.
- Falhas ao encaminhar portaria aparecem como erro. Reenvios e novas tentativas preservam a prevenção de duplicação.
- Dados acadêmicos são recarregados ao retornar às telas, incluindo a escola selecionada.

## Evidências executadas

- 47 testes automatizados aprovados: autenticação, máscaras, datas, horários, portarias, decisões, alterações acadêmicas e repetição após falha de gravação.
- Exportação web e bundle Android/Hermes compilados com sucesso.
- Validação interativa web em 375 × 812; conferência adicional de detalhe de escola em 320 px sem transbordamento horizontal e área rolável no desktop em 1280 × 720.
- Professor: criação de diário com frequência; solicitação de reposição; aprovação pelo GUE e criação da aula correspondente.
- GUE → DI: alteração de sala, professor e alunos; aprovação; conferência dos vínculos persistidos ao reabrir a turma.
- DI → GUE → DI: emissão de portaria, criação de projeto com três turmas e aprovação da escola.
- Testes interativos usaram servidor e cópias de JSON isolados. Os arquivos de dados do repositório não foram alterados.

## Limites da validação

### Organização dos painéis e preferências

Os três painéis usam sino de notificações e engrenagem de configurações no cabeçalho. A saída fica no fim das configurações e limpa o histórico de navegação. O perfil exibe nome, setor e código, sem expor CPF ou oferecer edição cadastral sem fluxo administrativo.

Tema claro, escuro ou do dispositivo, texto ampliado, contraste reforçado e indicador de notificações são persistidos localmente. A adaptação visual cobre telas, campos, modais e componentes compartilhados. Leitura de notificações é separada por perfil e código; mudanças de estado geram novos itens. Falhas de consulta são exibidas com opção de atualizar.

Validação adicional: 51 testes aprovados; notificações dos três perfis, abertura do destino, marcação de leitura, saída, persistência após recarga e configurações a 320 px. Notificações são consultadas no aplicativo, sem serviço de push.

O preview responsivo não substitui o aplicativo nativo: falta conferência em aparelho físico, especialmente teclado, áreas seguras e gesto de voltar. Não havia dispositivo Android ou emulador disponível. A compilação Hermes verifica o bundle, sem comprovar essas interações.

A persistência continua baseada em múltiplos arquivos JSON. As operações foram ordenadas para permitir nova tentativa e evitar falso sucesso, mas não constituem uma transação atômica de banco de dados.

O projeto inicial de escola descreve o planejamento; os vínculos cadastrais de alunos e professores são geridos no formulário de turma. As opções dependem dos cadastros existentes.
