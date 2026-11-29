
// Recupera o endereço e o token configurados no ambiente local.
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_API = process.env.EXPO_PUBLIC_API_TOKEN;

// Envia requisições ao servidor de solicitações.
async function requisitarSolicitacoes(metodo, solicitacoes) {
  if (!API_URL || !TOKEN_API) {
    throw new Error('Configuração do servidor não encontrada.');
  }

  const resposta = await fetch(`${API_URL}/solicitacoes`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN_API}`,
    },
    ...(solicitacoes !== undefined
      ? { body: JSON.stringify(solicitacoes) }
      : {}),
  });

  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({}));
    throw new Error(erro.erro || 'Falha na comunicação com o servidor.');
  }

  return resposta.json();
}

// Carrega as solicitações do servidor (com fallback para o JSON local se offline/sem config).
export async function carregarSolicitacoes() {
  try {
    return await requisitarSolicitacoes('GET');
  } catch (erro) {
    console.warn('Usando solicitacoes.json local devido a erro na API:', erro.message);
    const solicitacoesLocal = require('../data/solicitacoes.json');
    return Array.isArray(solicitacoesLocal) ? solicitacoesLocal : [];
  }
}

// Salva a lista de solicitações no servidor.
export async function salvarSolicitacoes(solicitacoes) {
  try {
    await requisitarSolicitacoes('PUT', solicitacoes);
  } catch (erro) {
    throw new Error(`Não foi possível salvar as solicitações. Verifique se o servidor (npm run server) está ligado. (${erro.message})`);
  }
}

// Adiciona uma nova solicitação.
export async function adicionarSolicitacao(novaSolicitacao) {
  const solicitacoes = await carregarSolicitacoes();

  if (solicitacoes.some(item => item.id === novaSolicitacao.id)) {
    throw new Error('Já existe uma solicitação com esse ID.');
  }

  solicitacoes.push(novaSolicitacao);

  await salvarSolicitacoes(solicitacoes);
}

// Atualiza a decisão de uma solicitação existente (aprovar ou negar).
export async function responderSolicitacao(id, status, parecer) {
  if (!['aprovada', 'negada'].includes(status)) throw new Error('Decisão inválida.');
  if (status === 'negada' && !parecer?.trim()) throw new Error('Informe o motivo da negativa.');
  const solicitacoes = await carregarSolicitacoes();

  const indice = solicitacoes.findIndex((item) => item.id === id);
  if (indice === -1) {
    throw new Error('Solicitação não encontrada.');
  }

  if (solicitacoes[indice].status !== 'pendente') {
    throw new Error('Esta solicitação já foi analisada.');
  }

  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  const dataResposta = `${dia}/${mes}/${ano}`;

  solicitacoes[indice] = {
    ...solicitacoes[indice],
    status,
    parecer: parecer?.trim() || (status === 'aprovada' ? 'Solicitação aprovada.' : ''),
    dataResposta,
  };

  await salvarSolicitacoes(solicitacoes);
  return solicitacoes[indice];
}

