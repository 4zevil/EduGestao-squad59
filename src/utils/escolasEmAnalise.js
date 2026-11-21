export const STATUS_ANALISE_OPCOES = [
  { id: 'todos', rotulo: 'Todas', cor: '#2457C5', fundo: '#E8EFFD' },
  { id: 'analise', rotulo: 'Em Análise', cor: '#0284C7', fundo: '#E0F2FE' },
  { id: 'documentacao', rotulo: 'Aguardando Docs', cor: '#D97706', fundo: '#FEF3C7' },
  { id: 'vistoria', rotulo: 'Em Vistoria', cor: '#7C3AED', fundo: '#EDE9FE' },
  { id: 'homologado', rotulo: 'Homologado', cor: '#16A34A', fundo: '#DCFCE7' },
];

/**
 * Normaliza o texto removendo acentos e convertendo para minúsculas.
 */
export function normalizarTexto(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Filtra a lista de escolas em análise por termo de pesquisa e status.
 */
export function filtrarEscolasEmAnalise(listaEscolas, termoBusca = '', statusFiltro = 'todos') {
  if (!Array.isArray(listaEscolas)) return [];

  const termoNormalizado = normalizarTexto(termoBusca);

  return listaEscolas.filter((escola) => {
    // Filtro por categoria de status
    if (statusFiltro !== 'todos' && escola.statusCode !== statusFiltro) {
      return false;
    }

    // Se não houver termo digitado, retorna verdadeiro
    if (!termoNormalizado) return true;

    // Concatena todos os campos pesquisáveis
    const textoCompleto = [
      escola.nome,
      escola.id,
      escola.tipo,
      escola.municipio,
      escola.uf,
      escola.bairro,
      escola.criadoPorGue,
      escola.codigoGue,
      escola.status,
      escola.descricao,
    ]
      .map(normalizarTexto)
      .join(' ');

    return textoCompleto.includes(termoNormalizado);
  });
}

/**
 * Formata data ISO (AAAA-MM-DD) para formato brasileiro (DD/MM/AAAA).
 */
export function formatarDataBR(dataIso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataIso ?? '')) return 'Não informada';
  const [ano, mes, dia] = dataIso.split('-');
  return `${dia}/${mes}/${ano}`;
}

/**
 * Calcula os contadores para os cards de estatísticas.
 */
export function calcularEstatisticasEscolas(listaEscolas) {
  if (!Array.isArray(listaEscolas)) {
    return { total: 0, emAnalise: 0, aguardandoDocs: 0, prontos: 0 };
  }

  return {
    total: listaEscolas.length,
    emAnalise: listaEscolas.filter((e) => e.statusCode === 'analise').length,
    aguardandoDocs: listaEscolas.filter((e) => e.statusCode === 'documentacao').length,
    prontos: listaEscolas.filter((e) => e.statusCode === 'vistoria' || e.statusCode === 'homologado').length,
  };
}
