export const CATEGORIAS_DI = [
  { id: 'nova', titulo: 'Novas', singular: 'Nova', descricao: 'Portaria enviada pelo D.I.', cor: '#2457C5', fundo: '#E8EFFD' },
  { id: 'pendente', titulo: 'Pendentes', singular: 'Pendente', descricao: 'Projeto encaminhado ao D.I., aguardando resposta.', cor: '#946200', fundo: '#FFF3CE' },
  { id: 'aprovado', titulo: 'Aprovadas', singular: 'Aprovado', descricao: 'Projeto aceito pelo D.I.', cor: '#19734C', fundo: '#DDF4E8' },
  { id: 'negado', titulo: 'Negadas', singular: 'Negado', descricao: 'Projeto não aceito; requer edição.', cor: '#B42318', fundo: '#FDE9E7' },
];

export function montarPedidosEscolasDI(escolas, pedidos) {
  const escolasPorId = new Map(escolas.map((escola) => [escola.id, escola]));

  return (Array.isArray(pedidos) ? pedidos : [])
    .filter((pedido) => CATEGORIAS_DI.some((categoria) => categoria.id === pedido.status))
    .map((pedido) => {
      const escolaEncontrada = escolasPorId.get(pedido.escolaId);
      const escolaFallback = {
        id: pedido.escolaId || pedido.id,
        nome: pedido.escolaNome || pedido.projeto?.detalhes?.nomeEscola || pedido.dados?.nomeEscola || 'Nova Unidade Escolar',
        municipio: pedido.dados?.municipio || pedido.projeto?.detalhes?.municipio || 'Aracaju',
        uf: 'SE',
        bairro: pedido.dados?.bairro || pedido.projeto?.detalhes?.bairro || 'Centro',
        codigoInep: escolaEncontrada?.codigoInep || 'Em análise',
        codigoSiga: escolaEncontrada?.codigoSiga || 'Em análise',
        rede: escolaEncontrada?.rede || 'Estadual',
        diretoriaRegional: escolaEncontrada?.diretoriaRegional || 'DRE 01',
      };
      return {
        ...pedido,
        escola: escolaEncontrada ? { ...escolaFallback, ...escolaEncontrada } : escolaFallback,
      };
    })
    .sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
}

const normalizar = (valor) => String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Aplica um projeto aprovado sem duplicar a escola nem as turmas j\u00e1 cadastradas.
export function aplicarProjetoAprovadoDI(escolas, turmas, pedido, sufixoId = Date.now()) {
  const detalhes = pedido?.projeto?.detalhes || pedido?.dados || {};
  const nome = detalhes.nomeEscola || detalhes.escolaNome || pedido?.escolaNome || 'Nova Escola Estadual';
  const listaEscolas = [...(Array.isArray(escolas) ? escolas : [])];
  const listaTurmas = [...(Array.isArray(turmas) ? turmas : [])];

  let escola = listaEscolas.find((item) => item.id === pedido?.escolaId)
    || listaEscolas.find((item) => normalizar(item.nome).trim() === normalizar(nome).trim());

  if (!escola) {
    const municipio = detalhes.municipio || 'Aracaju';
    const bairro = detalhes.bairro || 'Centro';
    escola = {
      id: `ESC${sufixoId}`,
      nome,
      codigo: String(sufixoId).slice(-6),
      cidade: municipio,
      municipio,
      estado: 'SE',
      uf: 'SE',
      bairro,
      endereco: `${bairro}, ${municipio}/SE`,
      seriesOfertadas: detalhes.series,
      materiasOfertadas: detalhes.disciplinas,
    };
    listaEscolas.push(escola);
  }

  (Array.isArray(detalhes.turmas) ? detalhes.turmas : []).forEach((turma, indice) => {
    const jaExiste = listaTurmas.some(
      (item) => item.escolaId === escola.id && normalizar(item.turma) === normalizar(turma.nome),
    );
    if (jaExiste) return;

    listaTurmas.push({
      id: `TUR${sufixoId}_${indice}`,
      escolaId: escola.id,
      turma: turma.nome,
      sala: turma.sala,
      alunos: parseInt(turma.alunos, 10) || 30,
      turno: turma.turno || 'Manh\u00e3',
    });
  });

  return { escolas: listaEscolas, turmas: listaTurmas, escolaId: escola.id };
}

export function filtrarPedidosEscolasDI(pedidos, pesquisa, categoria = 'todas') {
  const termo = normalizar(pesquisa).trim();

  return (Array.isArray(pedidos) ? pedidos : []).filter((pedido) => {
    if (categoria !== 'todas' && pedido.status !== categoria) return false;
    if (!termo) return true;

    const texto = [
      pedido.escola?.nome,
      pedido.escolaNome,
      pedido.escola?.id,
      pedido.escola?.codigoInep,
      pedido.escola?.codigoSiga,
      pedido.escola?.logradouro,
      pedido.escola?.municipio,
      pedido.escola?.bairro,
      pedido.numeroPortaria,
      pedido.portaria?.numero,
      pedido.portaria?.texto,
      pedido.motivo,
      pedido.dados?.titulo,
      pedido.projeto?.titulo,
      pedido.projeto?.resumo,
      pedido.parecer?.texto,
    ].map(normalizar).join(' ');

    return texto.includes(termo);
  });
}

export function formatarDataDI(data) {
  if (!data) return 'Não informada';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(data)) return data;
  if (/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }
  return data;
}

export function obterHistoricoPedidoDI(pedido) {
  const eventos = [
    {
      id: 'portaria',
      data: pedido.portaria?.data,
      titulo: 'Portaria encaminhada pelo D.I.',
      descricao: pedido.portaria?.numero,
    },
  ];

  if (pedido.projeto?.enviadoEm) {
    eventos.push({
      id: 'projeto',
      data: pedido.projeto.enviadoEm,
      titulo: 'Projeto enviado ao D.I.',
      descricao: pedido.projeto.titulo,
    });
  }

  if (pedido.parecer?.data) {
    eventos.push({
      id: 'parecer',
      data: pedido.parecer.data,
      titulo: pedido.status === 'aprovado' ? 'Projeto aprovado pelo D.I.' : 'Projeto negado pelo D.I.',
      descricao: pedido.parecer.texto,
    });
  }

  return eventos.filter((evento) => evento.data).sort((a, b) => a.data.localeCompare(b.data));
}
