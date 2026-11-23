const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_API = process.env.EXPO_PUBLIC_API_TOKEN;

// Centraliza as requisições de aulas ao servidor local.
async function requisitarAulas(metodo, aulas) {
  if (!API_URL || !TOKEN_API) {
    throw new Error('Configuração do servidor não encontrada.');
  }

  const resposta = await fetch(`${API_URL}/aulas`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN_API}`,
    },
    ...(aulas !== undefined ? { body: JSON.stringify(aulas) } : {}),
  });

  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({}));
    throw new Error(erro.erro || 'Falha na comunicação com o servidor.');
  }

  return resposta.json();
}

// Busca as aulas salvas no servidor.
export async function carregarAulas() {
  return requisitarAulas('GET');
}

// Envia a lista atualizada de aulas para o servidor.
export async function salvarAulas(aulas) {
  await requisitarAulas('PUT', aulas);
}

// Adiciona uma nova aula.
export async function adicionarAula(novaAula) {
  const aulas = await carregarAulas();

  if (aulas.some((aula) => aula.id === novaAula.id)) {
    throw new Error('Já existe uma aula com esse ID.');
  }

  aulas.push(novaAula);
  await salvarAulas(aulas);
}
