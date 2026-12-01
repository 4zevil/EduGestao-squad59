export function montarNotificacoes(perfil, dados, codigo) {
  const itens = [];
  function incluir(lista, filtrar, rota, titulo) {
    (lista || []).filter(filtrar).forEach(p => itens.push({
      id: rota + ':' + p.id + ':' + p.status + ':' + (p.dataResposta || p.atualizadoEm || ''),
      titulo: titulo(p),
      detalhe: [p.escolaNome || p.nomeEscolaProposta,
        typeof p.parecer === 'string' ? p.parecer : p.parecer?.texto || p.motivoNegativa]
        .filter(Boolean).join(' · ') || 'Toque para consultar os detalhes.',
      rota,
    }));
  }
  if (perfil === 'professor') {
    incluir(dados.solicitacoes, p => p.professorId === codigo && p.status !== 'pendente', 'Solicitacoes', p => 'Solicitação ' + p.id + ': ' + p.status);
    incluir(dados.diarios, p => p.professorId === codigo && p.status === 'pendente', 'Diario', () => 'Diário aguardando preenchimento');
  } else if (perfil === 'DI') {
    incluir(dados.pedidosEscolasDI, p => p.status === 'pendente', 'PedidosEscolasDI', () => 'Projeto de escola para análise');
    incluir(dados.pedidosEdicao, p => p.status === 'pendente', 'MudancasAcademicasDI', () => 'Mudança acadêmica para análise');
    incluir(dados.pedidosPrefeitura, p => p.status === 'aguardando_portaria', 'PortariasDI', () => 'Pedido aguardando portaria');
  } else if (perfil === 'GUE') {
    incluir(dados.solicitacoes, p => p.status === 'pendente', 'SolicitacoesAdministrativas', p => 'Solicitação do professor: ' + p.id);
    incluir(dados.pedidosEscolasDI, p => ['nova', 'negado', 'aprovado'].includes(p.status), 'NovasEscolasPortarias', p => p.status === 'nova' ? 'Portaria recebida: elaborar projeto' : 'Projeto escolar: ' + p.status);
    incluir(dados.pedidosEdicao, p => ['aprovada', 'negada'].includes(p.status), 'AcompanharSolicitacoesGUE', p => 'Resposta do DI: alteração ' + p.status);
  }
  return itens;
}
