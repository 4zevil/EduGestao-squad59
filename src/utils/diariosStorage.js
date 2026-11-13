// Importa os registros iniciais do projeto.
import diariosIniciais from '../data/diarios.json';

// Recupera o endereço e o token configurados no ambiente local.
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_API = process.env.EXPO_PUBLIC_API_TOKEN;

// Envia requisições ao servidor de diários.
async function requisitarDiarios(metodo, diarios) {
  if (!API_URL || !TOKEN_API) {
    throw new Error('Configuração do servidor não encontrada.');
  }

  const resposta = await fetch(`${API_URL}/diarios`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN_API}`,
    },
    ...(diarios !== undefined
      ? { body: JSON.stringify(diarios) }
      : {}),
  });

  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({}));
    throw new Error(erro.erro || 'Falha na comunicação com o servidor.');
  }

  return resposta.json();
}

// Carrega os diários diretamente do JSON do computador.
export async function carregarDiarios() {
  return requisitarDiarios('GET');
}

// Salva os diários no JSON do computador.
export async function salvarDiarios(diarios) {
  await requisitarDiarios('PUT', diarios);
}

// Adiciona um novo diário sem duplicar identificadores.
export async function adicionarDiario(novoDiario) {
  const diarios = await carregarDiarios();

  if (diarios.some(diario => diario.id === novoDiario.id)) {
    throw new Error('Já existe um diário com esse ID.');
  }

  diarios.push(novoDiario);

  await salvarDiarios(diarios);
}

// Atualiza um diário existente.
export async function atualizarDiario(diarioAtualizado) {
  const diarios = await carregarDiarios();

  const indice = diarios.findIndex(
    diario => diario.id === diarioAtualizado.id
  );

  if (indice === -1) {
    throw new Error('Diário não encontrado.');
  }

  diarios[indice] = diarioAtualizado;

  await salvarDiarios(diarios);
}

// Restaura os registros iniciais no JSON do computador.
export async function restaurarDiariosIniciais() {
  await salvarDiarios(diariosIniciais);

  return diariosIniciais;
}
