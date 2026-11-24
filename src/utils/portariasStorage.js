// Gerenciador de armazenamento das Portarias do D.I. e integração com solicitações de prefeituras
import { carregarPedidosDI, salvarPedidosDI } from './pedidosEscolasDIStorage.js';

function obterPedidosEscolasBase() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('../data/pedidosEscolasDI.json');
  } catch {
    return [];
  }
}

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN || 'desenvolvimento-local';

function cabecalhos(extra = {}) {
  return {
    Authorization: `Bearer ${API_TOKEN}`,
    ...extra,
  };
}

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
];

// Retorna a data atual no formato ISO, formato brasileiro e por extenso
export function obterDataAtualAutomatica() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mesNumero = hoje.getMonth() + 1;
  const dia = hoje.getDate();

  const mesDoisDigitos = String(mesNumero).padStart(2, '0');
  const diaDoisDigitos = String(dia).padStart(2, '0');

  return {
    iso: `${ano}-${mesDoisDigitos}-${diaDoisDigitos}`,
    brasileira: `${diaDoisDigitos}/${mesDoisDigitos}/${ano}`,
    extenso: `${dia} de ${MESES[hoje.getMonth()]} de ${ano}`,
    ano: String(ano),
  };
}

// Carrega as portarias salvas do servidor com fallback local
export async function carregarPortarias() {
  try {
    const resposta = await fetch(`${API_URL}/portarias`, {
      headers: cabecalhos(),
    });

    if (!resposta.ok) {
      throw new Error(`Servidor retornou status ${resposta.status}`);
    }

    const texto = await resposta.text();
    if (!texto || texto.trim() === '') return [];

    const dados = JSON.parse(texto);
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    console.warn('[portariasStorage] Falha no GET /portarias — usando fallback local:', erro.message);
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const local = require('../data/portarias.json');
      return Array.isArray(local) ? local : [];
    } catch {
      return [];
    }
  }
}

// Salva a lista de portarias no servidor
export async function salvarPortarias(portarias) {
  if (!Array.isArray(portarias)) {
    throw new Error('A lista de portarias deve ser um array.');
  }

  const resposta = await fetch(`${API_URL}/portarias`, {
    method: 'PUT',
    headers: cabecalhos({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(portarias),
  });

  if (!resposta.ok) {
    const corpo = await resposta.text().catch(() => '');
    throw new Error(`Falha ao salvar portarias (HTTP ${resposta.status}): ${corpo}`);
  }
}

// Carrega pedidos de prefeituras do servidor ou do arquivo local
export async function carregarPedidosPrefeitura() {
  try {
    const resposta = await fetch(`${API_URL}/pedidosPrefeitura`, {
      headers: cabecalhos(),
    });

    if (!resposta.ok) {
      throw new Error(`Servidor retornou status ${resposta.status}`);
    }

    const dados = await resposta.json();
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      return require('../data/pedidosPrefeituraDI.json');
    } catch {
      return [];
    }
  }
}

// Salva lista de pedidos da prefeitura
export async function salvarPedidosPrefeitura(pedidos) {
  try {
    const resposta = await fetch(`${API_URL}/pedidosPrefeitura`, {
      method: 'PUT',
      headers: cabecalhos({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(pedidos),
    });

    if (!resposta.ok) {
      console.warn('Não foi possível sincronizar pedidos de prefeitura com a API.');
    }
  } catch (erro) {
    console.warn('Erro ao salvar pedidosPrefeitura:', erro.message);
  }
}

// Gera automaticamente o próximo número de portaria no padrão DI-XXX/ANO
export async function gerarProximoNumeroPortaria() {
  const { ano } = obterDataAtualAutomatica();
  let maiorNumero = 101; // Base inicial conhecida (ex.: DI-101/2026 já existe em pedidosEscolasDI)

  try {
    // 1. Verifica nas portarias salvas
    const portarias = await carregarPortarias();
    for (const p of portarias) {
      const numStr = p.numero || p.numeroPortaria || '';
      const match = numStr.match(/DI-(\d+)\/(\d{4})/i);
      if (match && match[2] === ano) {
        const val = parseInt(match[1], 10);
        if (val > maiorNumero) maiorNumero = val;
      }
    }

    // 2. Verifica também nos pedidos de novas escolas DI existentes
    const pedidosDI = await carregarPedidosDI(obterPedidosEscolasBase());
    for (const p of pedidosDI) {
      const numStr = p.numeroPortaria || p.portaria?.numero || '';
      const match = numStr.match(/DI-(\d+)\/(\d{4})/i);
      if (match && match[2] === ano) {
        const val = parseInt(match[1], 10);
        if (val > maiorNumero) maiorNumero = val;
      }
    }
  } catch (e) {
    console.warn('Erro ao calcular próximo número de portaria:', e.message);
  }

  const proximo = maiorNumero + 1;
  const proximoFormatado = String(proximo).padStart(3, '0');
  return `DI-${proximoFormatado}/${ano}`;
}

// Junta os campos separados em um único texto oficial simulando um documento legal real
export function montarTextoDocumentoLegal({
  numero,
  dataFormatada,
  dataExtenso,
  ementa,
  preambulo,
  artigos,
  localidade,
  signatario,
}) {
  const partes = [];

  // Cabeçalho institucional
  partes.push('GOVERNO DO ESTADO DE SERGIPE');
  partes.push('SECRETARIA DE ESTADO DA EDUCAÇÃO');
  partes.push('DIRETORIA DE INSPEÇÃO ESCOLAR — D.I.');
  partes.push('');

  // Identificação da Portaria
  const dataHeader = dataExtenso ? `DE ${dataExtenso.toUpperCase()}` : `DE ${dataFormatada}`;
  partes.push(`PORTARIA Nº ${numero || 'DI-____/2026'}, ${dataHeader}`);
  partes.push('');

  // Ementa
  if (ementa && ementa.trim()) {
    partes.push(`EMENTA: ${ementa.trim()}`);
    partes.push('');
  }

  // Preâmbulo / Considerandos
  if (preambulo && preambulo.trim()) {
    partes.push(preambulo.trim());
    partes.push('');
  }

  // Ordem de resolução
  partes.push('RESOLVE:');
  partes.push('');

  // Disposições normativas (Artigos)
  if (Array.isArray(artigos) && artigos.length > 0) {
    artigos.forEach((artigo, idx) => {
      const textoArtigo = String(artigo || '').trim();
      if (textoArtigo) {
        // Se já começa com "Art.", mantém; senão adiciona numeração
        if (/^Art\./i.test(textoArtigo)) {
          partes.push(textoArtigo);
        } else {
          partes.push(`Art. ${idx + 1}º ${textoArtigo}`);
        }
        partes.push('');
      }
    });
  } else if (typeof artigos === 'string' && artigos.trim()) {
    partes.push(artigos.trim());
    partes.push('');
  }

  // Fecho com local e data
  const local = localidade || 'Aracaju/SE';
  const dataFinal = dataExtenso || dataFormatada;
  partes.push(`${local}, ${dataFinal}.`);
  partes.push('');
  partes.push('__________________________________________________');
  partes.push(signatario || 'DIRETORIA DE INSPEÇÃO ESCOLAR (D.I.)\nSecretaria de Estado da Educação');

  return partes.join('\n');
}

// Emite e salva uma nova portaria no JSON e sincroniza o ecossistema
export async function emitirPortariaDI({
  pedidoPrefeituraId,
  numero,
  data,
  dataFormatada,
  dataExtenso,
  nomeEscola,
  municipio,
  uf = 'SE',
  ementa,
  preambulo,
  artigos,
  localidade,
  signatario,
}) {
  const textoUnicoDocumento = montarTextoDocumentoLegal({
    numero,
    dataFormatada,
    dataExtenso,
    ementa,
    preambulo,
    artigos,
    localidade,
    signatario,
  });

  const listaPortarias = await carregarPortarias();
  const portariaExistente = listaPortarias.find(
    (p) => p.pedidoPrefeituraId === pedidoPrefeituraId
  );

  const novaPortaria = {
    id: portariaExistente?.id || `POR-${Date.now()}`,
    pedidoPrefeituraId,
    numero,
    data,
    dataFormatada,
    dataExtenso,
    nomeEscola,
    municipio,
    uf,
    ementa,
    preambulo,
    artigos: Array.isArray(artigos) ? artigos : [artigos],
    localidade,
    signatario,
    documento: textoUnicoDocumento,
    texto: textoUnicoDocumento, // compatibilidade
    criadoEm: new Date().toISOString(),
  };

  // 1. Salva em portarias.json (substitui a portaria anterior do mesmo pedido)
  const listaAtualizada = [
    novaPortaria,
    ...listaPortarias.filter(
      (p) => p.numero !== numero && p.pedidoPrefeituraId !== pedidoPrefeituraId
    ),
  ];
  await salvarPortarias(listaAtualizada);

  // 2. Atualiza pedidosPrefeituraDI.json para indicar que a portaria foi emitida
  try {
    const pedidosPref = await carregarPedidosPrefeitura();
    const prefAtualizados = pedidosPref.map((p) => {
      if (p.id === pedidoPrefeituraId) {
        return {
          ...p,
          status: 'portaria_emitida',
          portariaEmitida: {
            numero,
            data,
            dataFormatada,
            portariaId: novaPortaria.id,
          },
        };
      }
      return p;
    });
    await salvarPedidosPrefeitura(prefAtualizados);
  } catch (e) {
    console.warn('Erro ao atualizar status do pedido da prefeitura:', e.message);
  }

  // 3. Registra a portaria como um pedido de nova escola em pedidosEscolasDI.json
  // Assim o G.U.E. vê imediatamente na aba "Novas Escolas" para desenhar o projeto!
  try {
    const pedidosDI = await carregarPedidosDI(obterPedidosEscolasBase());
    const dadosPortaria = {
      numero,
      data,
      dataFormatada,
      documento: textoUnicoDocumento,
      texto: textoUnicoDocumento,
    };

    // Se a portaria já foi enviada ao G.U.E., atualiza o mesmo pedido em vez de criar outro
    const pedidoExistente = pedidosDI.find(
      (p) =>
        p.pedidoPrefeituraId === pedidoPrefeituraId ||
        (p.tipo === 'projeto_nova_escola' &&
          p.escolaNome === nomeEscola &&
          (p.numeroPortaria === numero || p.numeroPortaria === portariaExistente?.numero))
    );

    if (pedidoExistente) {
      const pedidosAtualizados = pedidosDI.map((p) =>
        p.id === pedidoExistente.id
          ? {
            ...p,
            pedidoPrefeituraId,
            numeroPortaria: numero,
            portaria: { ...p.portaria, ...dadosPortaria },
          }
          : p
      );
      await salvarPedidosDI(pedidosAtualizados);
      return novaPortaria;
    }

    const idPedidoNovo = `PED-DI-${Date.now()}`;
    const novoPedidoEscola = {
      id: idPedidoNovo,
      tipo: 'projeto_nova_escola',
      pedidoPrefeituraId,
      portariaId: novaPortaria.id,
      numeroPortaria: numero,
      escolaNome: nomeEscola,
      dados: {
        titulo: `Projeto de Criação de Escola - Portaria ${numero}`,
        escolaNome: nomeEscola,
        municipio,
        uf,
        bairro: 'Centro',
        series: 'Ensino Fundamental e Médio',
        turmas: [],
        totalTurmas: 0,
        totalAlunos: 0,
        disciplinas: 'Base Nacional Comum Curricular (BNCC)',
      },
      motivo: textoUnicoDocumento,
      status: 'nova',
      dataCriacao: dataFormatada,
      atualizadoEm: data,
      portaria: dadosPortaria,
      projeto: null,
      parecer: null,
    };

    const pedidosAtualizados = [novoPedidoEscola, ...pedidosDI];
    await salvarPedidosDI(pedidosAtualizados);
  } catch (e) {
    console.warn('Erro ao criar pedido de nova escola para o GUE:', e.message);
  }

  return novaPortaria;
}
