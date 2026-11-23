// Gerenciador de armazenamento das Solicitações de Edição (matriz curricular, turmas de escolas existentes)
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN;

function cabecalhos(extra = {}) {
  return {
    Authorization: `Bearer ${API_TOKEN}`,
    ...extra,
  };
}

export async function carregarPedidosEdicao() {
  try {
    const resposta = await fetch(`${API_URL}/pedidosEdicao`, {
      headers: cabecalhos(),
    });

    if (!resposta.ok) {
      throw new Error(`Servidor retornou ${resposta.status}`);
    }

    const texto = await resposta.text();

    // Servidor pode retornar string vazia ou '[]' se o arquivo ainda não existia
    if (!texto || texto.trim() === '') return [];

    const dados = JSON.parse(texto);
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    console.warn('[pedidosEdicaoStorage] Falha no GET — usando fallback local:', erro.message);
    // O fallback local usa require(), cujo cache nunca reflete edições feitas em runtime.
    // Só é usado quando o servidor está completamente offline.
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const local = require('../data/pedidosEdicao.json');
      return Array.isArray(local) ? local : [];
    } catch {
      return [];
    }
  }
}

export async function salvarPedidosEdicao(pedidos) {
  if (!Array.isArray(pedidos)) {
    console.warn('[pedidosEdicaoStorage] salvarPedidosEdicao: argumento não é array, ignorando.');
    return;
  }

  const resposta = await fetch(`${API_URL}/pedidosEdicao`, {
    method: 'PUT',
    headers: cabecalhos({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(pedidos),
  });

  if (!resposta.ok) {
    const corpo = await resposta.text().catch(() => '');
    throw new Error(`Falha ao salvar pedidos de edição (HTTP ${resposta.status}): ${corpo}`);
  }
}

export async function adicionarPedidoEdicao(novoPedido) {
  const lista = await carregarPedidosEdicao();
  const atualizada = [novoPedido, ...lista];
  await salvarPedidosEdicao(atualizada);
  return atualizada;
}

export async function responderPedidoEdicao(id, decisao, parecer = '') {
  const lista = await carregarPedidosEdicao();
  const dataHoje = new Date().toLocaleDateString('pt-BR');

  const atualizada = lista.map((item) => {
    if (item.id === id) {
      return {
        ...item,
        status: decisao,
        parecer: parecer.trim() || (decisao === 'aprovada' ? 'Aprovado pelo D.I.' : ''),
        dataResposta: dataHoje,
      };
    }
    return item;
  });

  // Lança erro se o servidor falhar — MudancasAcademicasDI.js mostrará o Alert de erro
  await salvarPedidosEdicao(atualizada);

  return atualizada.find((item) => item.id === id);
}
