// Recupera o endereço e o token do servidor.
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN;

// Consulta os pedidos armazenados no servidor (com fallback para pedidosJSON local se API offline).
export async function carregarPedidosDI(pedidosIniciais = []) {
  try {
    const resposta = await fetch(`${API_URL}/pedidosEscolasDI`, {
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
      },
    });

    if (!resposta.ok) {
      throw new Error('Não foi possível carregar os pedidos do D.I.');
    }

    const pedidosSalvos = await resposta.json();

    if (!Array.isArray(pedidosSalvos) || pedidosSalvos.length === 0) {
      return pedidosIniciais;
    }

    const idsSalvos = new Set(pedidosSalvos.map((p) => p.id));
    const faltantes = (pedidosIniciais || []).filter((p) => !idsSalvos.has(p.id));
    return [...pedidosSalvos, ...faltantes];
  } catch (erro) {
    console.warn('Erro ao carregar pedidos do D.I.:', erro);
    try {
      return pedidosIniciais && pedidosIniciais.length > 0
        ? pedidosIniciais
        : require('../data/pedidosEscolasDI.json');
    } catch {
      return pedidosIniciais;
    }
  }
}

// Salva a lista de pedidos no servidor
export async function salvarPedidosDI(pedidosNovos) {
  try {
    const resposta = await fetch(`${API_URL}/pedidosEscolasDI`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify(pedidosNovos),
    });
    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status}`);
    }
  } catch (erro) {
    throw new Error(`Não foi possível salvar os pedidos de escolas. Verifique se o servidor (npm run server) está ligado. (${erro.message})`);
  }
}

// Registra a aprovação ou negação e envia os pedidos ao servidor.
export async function registrarDecisaoPedidoDI(
  pedidosIniciais,
  pedidoId,
  decisao,
  motivo = ''
) {
  if (!['aprovado', 'negado'].includes(decisao)) {
    throw new Error('Decisão inválida.');
  }

  const motivoLimpo = String(motivo).trim();

  if (decisao === 'negado' && !motivoLimpo) {
    throw new Error('Informe o motivo da negação.');
  }

  const pedidosAtuais = await carregarPedidosDI(pedidosIniciais);

    const pedidoEncontrado = pedidosAtuais.find(
    (pedido) => pedido.id === pedidoId
  );

  if (!pedidoEncontrado) {
    throw new Error('Pedido não encontrado.');
  }

  if (pedidoEncontrado.status === 'nova') {
    throw new Error('Este pedido ainda aguarda análise do GUE e não pode ser respondido pelo D.I.');
  }



  const hoje = new Date();

  const data = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, '0'),
    String(hoje.getDate()).padStart(2, '0')
  ].join('-');

  const atualizados = pedidosAtuais.map((pedido) => {
    if (pedido.id !== pedidoId) {
      return pedido;
    }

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

  const resposta = await fetch(`${API_URL}/pedidosEscolasDI`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_TOKEN}`,
    },
    body: JSON.stringify(atualizados),
  });

  if (!resposta.ok) {
    throw new Error('Não foi possível salvar a decisão no servidor.');
  }

  return atualizados.find((pedido) => pedido.id === pedidoId);
}