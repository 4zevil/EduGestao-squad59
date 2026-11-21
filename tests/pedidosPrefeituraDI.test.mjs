import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  filtrarPedidosPrefeituraDI,
  formatarDataPrefeituraDI,
  ordenarPedidosPrefeituraDI,
} from '../src/utils/pedidosPrefeituraDI.js';

const pedidos = JSON.parse(
  readFileSync(fileURLToPath(new URL('../src/data/pedidosPrefeituraDI.json', import.meta.url)), 'utf8'),
);

test('pedidos da prefeitura possuem código único e texto', () => {
  assert.equal(new Set(pedidos.map((pedido) => pedido.id)).size, pedidos.length);
  for (const pedido of pedidos) {
    assert.ok(pedido.nomeEscolaProposta);
    assert.ok(pedido.textoPrefeitura);
  }
});

test('ordena do mais recente para o mais antigo', () => {
  const datas = ordenarPedidosPrefeituraDI(pedidos).map((pedido) => pedido.dataSolicitacao);
  assert.deepEqual(datas, [...datas].sort().reverse());
});

test('pesquisa ignora acentos e maiúsculas', () => {
  assert.deepEqual(filtrarPedidosPrefeituraDI(pedidos, 'sao cristovao').map((p) => p.id), ['PREF-003']);
  assert.deepEqual(filtrarPedidosPrefeituraDI(pedidos, 'NOVA ESPERANÇA').map((p) => p.id), ['PREF-001']);
  assert.equal(filtrarPedidosPrefeituraDI(pedidos, '   ').length, pedidos.length);
  assert.equal(filtrarPedidosPrefeituraDI(pedidos, 'inexistente').length, 0);
});

test('formata datas do pedido', () => {
  assert.equal(formatarDataPrefeituraDI('2026-11-10'), '10/11/2026');
  assert.equal(formatarDataPrefeituraDI(''), 'Não informada');
});
