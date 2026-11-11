
// Importa o AsyncStorage para recuperar dados de versões anteriores.
import AsyncStorage from '@react-native-async-storage/async-storage';

// Importa as ferramentas para trabalhar com arquivos.
import { File, Paths } from 'expo-file-system';

// Importa os registros iniciais do projeto.
import diariosIniciais from '../data/diarios.json';

// Identifica a chave utilizada pelo armazenamento antigo.
const CHAVE_DIARIOS = '@edugestao:diarios';

// Define o arquivo JSON no armazenamento interno do aplicativo.
const arquivoDiarios = new File(Paths.document, 'diarios.json');

// Salva os diários no armazenamento interno do dispositivo.
async function salvarCopiaLocal(diarios) {
  if (!arquivoDiarios.exists) {
    arquivoDiarios.create();
  }

  await arquivoDiarios.write(JSON.stringify(diarios, null, 2));
}

// Carrega os diários salvos no dispositivo.
export async function carregarDiarios() {
  // Verifica se já existe um arquivo de diários.
  if (arquivoDiarios.exists) {
    const conteudo = await arquivoDiarios.text();
    return JSON.parse(conteudo);
  }

  // Recupera os dados do armazenamento antigo, se existirem.
  const dadosAntigos = await AsyncStorage.getItem(CHAVE_DIARIOS);

  // Utiliza os registros iniciais somente se não houver dados antigos.
  const diarios = dadosAntigos === null
    ? diariosIniciais
    : JSON.parse(dadosAntigos);

  await salvarCopiaLocal(diarios);

  return diarios;
}

// Salva a lista de diários no dispositivo.
export async function salvarDiarios(diarios) {
  await salvarCopiaLocal(diarios);
}

// Adiciona um novo diário sem apagar os registros existentes.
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

// Restaura os registros iniciais no armazenamento.
export async function restaurarDiariosIniciais() {
  await salvarDiarios(diariosIniciais);

  return diariosIniciais;
}
