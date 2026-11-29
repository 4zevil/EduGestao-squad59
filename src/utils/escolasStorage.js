// Storage helper for escolas (schools)
// Reutiliza a mesma lógica de solicitacoesStorage.js

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_API = process.env.EXPO_PUBLIC_API_TOKEN;

async function requisitarEscolas(metodo, payload) {
  if (!API_URL || !TOKEN_API) {
    throw new Error('Configuração do servidor não encontrada.');
  }
  const resposta = await fetch(`${API_URL}/escolas`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN_API}`,
    },
    ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
  });
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({}));
    throw new Error(erro.erro || 'Falha na comunicação com o servidor.');
  }
  return resposta.json();
}

// Carrega as escolas salvas (com fallback para escolas.json se API offline)
export async function carregarEscolas() {
  try {
    return await requisitarEscolas('GET');
  } catch (erro) {
    console.warn('Usando escolas.json local:', erro.message);
    const escolasLocal = require('../data/escolas.json');
    return Array.isArray(escolasLocal) ? escolasLocal : [];
  }
}

// Salva a lista de escolas no servidor
export async function salvarEscolas(escolas) {
  try {
    await requisitarEscolas('PUT', escolas);
  } catch (erro) {
    throw new Error(`Não foi possível salvar as escolas. Verifique se o servidor (npm run server) está ligado. (${erro.message})`);
  }
}

export async function adicionarEscola(novaEscola) {
  const escolas = await carregarEscolas();
  if (escolas.some(e => e.id === novaEscola.id)) {
    throw new Error('Já existe uma escola com esse ID.');
  }
  escolas.push(novaEscola);
  await salvarEscolas(escolas);
}
