const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_API = process.env.EXPO_PUBLIC_API_TOKEN;

// Centraliza as requisições de turmas ao servidor local.
async function requisitarTurmas(metodo, turmas) {
  if (!API_URL || !TOKEN_API) {
    throw new Error('Configuração do servidor não encontrada.');
  }

  const resposta = await fetch(`${API_URL}/turmas`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN_API}`,
    },
    ...(turmas !== undefined ? { body: JSON.stringify(turmas) } : {}),
  });

  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({}));
    throw new Error(erro.erro || 'Falha na comunicação com o servidor.');
  }

  return resposta.json();
}

// Busca as turmas salvas no computador que está executando o servidor.
export async function carregarTurmas() {
  return requisitarTurmas('GET');
}

// Envia a lista atualizada de turmas para o servidor.
export async function salvarTurmas(turmas) {
  await requisitarTurmas('PUT', turmas);
}

// Adiciona uma turma sem substituir registros existentes.
export async function adicionarTurma(novaTurma) {
  const turmas = await carregarTurmas();

  if (turmas.some(turma => turma.id === novaTurma.id)) {
    throw new Error('Já existe uma turma com esse ID.');
  }

  turmas.push(novaTurma);
  await salvarTurmas(turmas);
}
