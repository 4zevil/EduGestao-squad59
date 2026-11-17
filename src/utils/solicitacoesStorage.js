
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

// Carrega as solicitações do servidor.
export async function carregarSolicitacoes() {
  return requisitarSolicitacoes('GET');
}

// Salva a lista de solicitações no servidor.
export async function salvarSolicitacoes(solicitacoes) {
  await requisitarSolicitacoes('PUT', solicitacoes);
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
