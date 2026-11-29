// A decisão só é publicada depois de os dados da alteração terem sido salvos.
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN = process.env.EXPO_PUBLIC_API_TOKEN;

export async function requisitarDadosAcademicos(rota, dados) {
  const resposta = await fetch(`${API_URL}/${rota}`, {
    method: dados === undefined ? 'GET' : 'PUT',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    ...(dados === undefined ? {} : { body: JSON.stringify(dados) }),
  });
  if (!resposta.ok) throw new Error(`Não foi possível ${dados === undefined ? 'consultar' : 'salvar'} ${rota}. Verifique a conexão com o servidor.`);
  return resposta.json();
}

export function aplicarMudancaAcademica(banco, pedido) {
  const escolas = banco.escolas.map((item) => ({ ...item }));
  const turmas = banco.turmas.map((item) => ({ ...item }));
  let alunos = banco.alunos.map((item) => ({ ...item }));
  let vinculos = banco.professorTurmas.map((item) => ({ ...item }));
  const escola = escolas.find((item) => item.id === pedido.escolaId);
  if (!escola) throw new Error('Escola não encontrada. Atualize a lista antes de analisar o pedido.');

  if (pedido.acao === 'editar_curriculo' || String(pedido.tipo).startsWith('alteracao_curricular')) {
    for (const [origem, destino] of [['series', 'seriesOfertadas'], ['materias', 'materiasOfertadas'], ['ementas', 'ementas']]) {
      if (pedido.dados?.[origem] !== undefined) escola[destino] = pedido.dados[origem];
    }
    return { escolas, turmas, alunos, professorTurmas: vinculos };
  }

  const id = pedido.turmaId || pedido.dadosTurma?.id;
  const indice = turmas.findIndex((turma) => turma.id === id);
  if (!id || !pedido.dadosTurma) throw new Error('Dados da turma não informados.');
  if ((pedido.acao === 'editar_turma' || pedido.tipo === 'edicao_turma') && indice === -1) throw new Error('Turma não encontrada.');
  const turma = { ...(turmas[indice] || {}), ...pedido.dadosTurma, id, escolaId: pedido.escolaId };
  if (indice === -1) turmas.push(turma);
  else turmas[indice] = turma;

  if (Array.isArray(pedido.alunosIds)) {
    const selecionados = new Set(pedido.alunosIds);
    if (pedido.alunosIds.some((alunoId) => !alunos.some((aluno) => aluno.id === alunoId))) throw new Error('Um aluno selecionado não está mais cadastrado.');
    alunos = alunos.map((aluno) => selecionados.has(aluno.id)
      ? { ...aluno, turmaId: id }
      : aluno.turmaId === id ? { ...aluno, turmaId: null } : aluno);
  }
  if (Array.isArray(pedido.vinculosProfessores)) {
    const pares = new Set();
    const novos = pedido.vinculosProfessores.map((vinculo) => {
      const chave = `${vinculo.professorId}-${vinculo.disciplinaId}`;
      if (pares.has(chave)) throw new Error('Professor e disciplina duplicados no pedido.');
      pares.add(chave);
      return { ...vinculo, id: `PT-${id}-${chave}`, turmaId: id, diasSemana: vinculo.diasSemana || [] };
    });
    vinculos = [...vinculos.filter((vinculo) => vinculo.turmaId !== id), ...novos];
  }
  return { escolas, turmas, alunos, professorTurmas: vinculos };
}

export async function decidirMudancaAcademica(id, decisao, parecer = '', requisitar = requisitarDadosAcademicos) {
  if (!['aprovada', 'negada'].includes(decisao)) throw new Error('Decisão inválida.');
  if (decisao === 'negada' && !parecer.trim()) throw new Error('Informe o motivo da negativa.');
  const pedidos = await requisitar('pedidosEdicao');
  const pedido = pedidos.find((item) => item.id === id);
  if (!pedido || pedido.status !== 'pendente') throw new Error('O pedido não está pendente de análise.');
  if (decisao === 'aprovada') {
    const rotas = ['escolas', 'turmas', 'alunos', 'professorTurmas'];
    const valores = await Promise.all(rotas.map((rota) => requisitar(rota)));
    const resultado = aplicarMudancaAcademica(Object.fromEntries(rotas.map((rota, i) => [rota, valores[i]])), pedido);
    for (const rota of rotas) await requisitar(rota, resultado[rota]);
  }
  const atualizado = { ...pedido, status: decisao, parecer: parecer.trim() || 'Aprovado pelo D.I.', dataResposta: new Date().toLocaleDateString('pt-BR') };
  await requisitar('pedidosEdicao', pedidos.map((item) => item.id === id ? atualizado : item));
  return atualizado;
}
