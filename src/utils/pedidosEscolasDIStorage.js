import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_PEDIDOS_DI = '@edugestao/pedidos-escolas-di-v1';

// O JSON incluído no aplicativo serve como base inicial. As decisões feitas
// pelo administrador são salvas como JSON no armazenamento local do aparelho.
export async function carregarPedidosDI(pedidosIniciais = []) {
  try {
    const salvo = await AsyncStorage.getItem(CHAVE_PEDIDOS_DI);
    if (!salvo) return pedidosIniciais;

    const pedidosSalvos = JSON.parse(salvo);
    if (!Array.isArray(pedidosSalvos)) return pedidosIniciais;

    const alteracoes = new Map(pedidosSalvos.map((pedido) => [pedido.id, pedido]));
    return pedidosIniciais.map((pedido) => alteracoes.get(pedido.id) ?? pedido);
  } catch (erro) {
    console.warn('Não foi possível carregar os pedidos do D.I.:', erro);
    return pedidosIniciais;
  }
}

export async function registrarDecisaoPedidoDI(pedidosIniciais, pedidoId, decisao, motivo = '') {
  if (!['aprovado', 'negado'].includes(decisao)) {
    throw new Error('Decisão inválida.');
  }

  const motivoLimpo = String(motivo).trim();
  if (decisao === 'negado' && !motivoLimpo) {
    throw new Error('Informe o motivo da negação.');
  }

  const pedidosAtuais = await carregarPedidosDI(pedidosIniciais);
  const existe = pedidosAtuais.some((pedido) => pedido.id === pedidoId);
  if (!existe) throw new Error('Pedido não encontrado.');

  const hoje = new Date();
  const data = [hoje.getFullYear(), String(hoje.getMonth() + 1).padStart(2, '0'), String(hoje.getDate()).padStart(2, '0')].join('-');
  const atualizados = pedidosAtuais.map((pedido) => {
    if (pedido.id !== pedidoId) return pedido;
    return {
      ...pedido,
      status: decisao,
      atualizadoEm: data,
      parecer: {
        data,
        texto: decisao === 'aprovado'
          ? (motivoLimpo || 'Projeto aprovado pelo D.I.')
          : motivoLimpo,
      },
    };
  });

  await AsyncStorage.setItem(CHAVE_PEDIDOS_DI, JSON.stringify(atualizados));
  return atualizados.find((pedido) => pedido.id === pedidoId);
}
