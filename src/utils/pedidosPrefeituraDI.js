// Remove acentos e padroniza o texto para a pesquisa.
function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

// Ordena os pedidos da prefeitura do mais recente para o mais antigo.
export function ordenarPedidosPrefeituraDI(pedidos) {
  return [...pedidos].sort((a, b) =>
    b.dataSolicitacao.localeCompare(a.dataSolicitacao)
  );
}

// Filtra os pedidos pelo código, município, escola proposta ou texto.
export function filtrarPedidosPrefeituraDI(pedidos, pesquisa) {
  const termo = normalizar(pesquisa).trim();

  if (!termo) return pedidos;

  return pedidos.filter((pedido) => {
    const conteudo = [
      pedido.id,
      pedido.municipio,
      pedido.uf,
      pedido.assunto,
      pedido.nomeEscolaProposta,
      pedido.textoPrefeitura,
    ]
      .map(normalizar)
      .join(' ');

    return conteudo.includes(termo);
  });
}

// Converte datas no formato AAAA-MM-DD para DD/MM/AAAA.
export function formatarDataPrefeituraDI(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data ?? '')) return 'Não informada';

  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}
