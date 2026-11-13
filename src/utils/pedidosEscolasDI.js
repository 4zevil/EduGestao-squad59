export const CATEGORIAS_DI = [
  { id: 'nova', titulo: 'Novas', singular: 'Nova', descricao: 'Portaria enviada pelo D.I.', cor: '#2457C5', fundo: '#E8EFFD' },
  { id: 'pendente', titulo: 'Pendentes', singular: 'Pendente', descricao: 'Projeto encaminhado ao D.I., aguardando resposta.', cor: '#946200', fundo: '#FFF3CE' },
  { id: 'aprovado', titulo: 'Aprovadas', singular: 'Aprovado', descricao: 'Projeto aceito pelo D.I.', cor: '#19734C', fundo: '#DDF4E8' },
  { id: 'negado', titulo: 'Negadas', singular: 'Negado', descricao: 'Projeto não aceito; requer edição.', cor: '#B42318', fundo: '#FDE9E7' },
];

export function montarPedidosEscolasDI(escolas, pedidos) {
  const escolasPorId = new Map(escolas.map((escola) => [escola.id, escola]));

  return pedidos
    .filter((pedido) => escolasPorId.has(pedido.escolaId) && CATEGORIAS_DI.some((categoria) => categoria.id === pedido.status))
    .map((pedido) => ({ ...pedido, escola: escolasPorId.get(pedido.escolaId) }))
    .sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
}

export function filtrarPedidosEscolasDI(pedidos, pesquisa, categoria = 'todas') {
  const normalizar = (valor) => String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const termo = normalizar(pesquisa).trim();

  return pedidos.filter((pedido) => {
    if (categoria !== 'todas' && pedido.status !== categoria) return false;
    if (!termo) return true;

    const texto = [
      pedido.escola.nome,
      pedido.escola.id,
      pedido.escola.codigoInep,
      pedido.escola.codigoSiga,
      pedido.escola.logradouro,
      pedido.escola.municipio,
      pedido.escola.bairro,
      pedido.portaria?.numero,
      pedido.portaria?.texto,
      pedido.projeto?.titulo,
      pedido.projeto?.resumo,
      pedido.parecer?.texto,
    ].map(normalizar).join(' ');

    return texto.includes(termo);
  });
}

export function formatarDataDI(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data ?? '')) return 'Não informada';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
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
