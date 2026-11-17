import * as FileSystem from 'expo-file-system/legacy';

const NOME_ARQUIVO = 'pedidosEscolasDI.json';

const CAMINHO_ARQUIVO = `${FileSystem.documentDirectory}${NOME_ARQUIVO}`;

// Cria o arquivo JSON caso ele ainda não exista.
async function garantirArquivo(pedidosIniciais = []) {
  const arquivo = await FileSystem.getInfoAsync(CAMINHO_ARQUIVO);

  if (!arquivo.exists) {
    await FileSystem.writeAsStringAsync(
      CAMINHO_ARQUIVO,
      JSON.stringify(pedidosIniciais, null, 2),
      { encoding: FileSystem.EncodingType.UTF8 }
    );
  }
}

// Carrega os pedidos salvos no arquivo JSON.
export async function carregarPedidosDI(pedidosIniciais = []) {
  try {
    await garantirArquivo(pedidosIniciais);

    const conteudo = await FileSystem.readAsStringAsync(
      CAMINHO_ARQUIVO,
      { encoding: FileSystem.EncodingType.UTF8 }
    );

    const pedidosSalvos = JSON.parse(conteudo);

    if (!Array.isArray(pedidosSalvos)) {
      return pedidosIniciais;
    }

    const alteracoes = new Map(
      pedidosSalvos.map((pedido) => [pedido.id, pedido])
    );

    return pedidosIniciais.map(
      (pedido) => alteracoes.get(pedido.id) ?? pedido
    );
  } catch (erro) {
    console.warn('Erro ao carregar pedidos do D.I.:', erro);
    return pedidosIniciais;
  }
}

// Registra a aprovação ou negação no arquivo JSON.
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

  const existe = pedidosAtuais.some(
    (pedido) => pedido.id === pedidoId
  );

  if (!existe) {
    throw new Error('Pedido não encontrado.');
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

  await FileSystem.writeAsStringAsync(
    CAMINHO_ARQUIVO,
    JSON.stringify(atualizados, null, 2),
    { encoding: FileSystem.EncodingType.UTF8 }
  );

  return atualizados.find((pedido) => pedido.id === pedidoId);
}
