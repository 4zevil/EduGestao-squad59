import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  CATEGORIAS_DI,
  filtrarPedidosEscolasDI,
  formatarDataDI,
  montarPedidosEscolasDI,
  obterHistoricoPedidoDI,
} from '../src/utils/pedidosEscolasDI.js';

const lerJSON = (caminho) => JSON.parse(readFileSync(fileURLToPath(new URL(caminho, import.meta.url)), 'utf8'));
const escolas = lerJSON('../src/data/escolas.json');
const pedidos = lerJSON('../src/data/pedidosEscolasDI.json');
const associados = montarPedidosEscolasDI(escolas, pedidos);

test('todos os pedidos apontam para uma escola e possuem status válido', () => {
  assert.equal(associados.length, pedidos.length);
  assert.equal(new Set(pedidos.map((pedido) => pedido.id)).size, pedidos.length);

  for (const pedido of associados) {
    assert.ok(pedido.escola.nome);
    assert.match(pedido.escola.codigoInep, /^28\d{6}$/);
    assert.match(pedido.escola.codigoSiga, /^\d+$/);
    assert.match(pedido.escola.fonte, /^https:\/\/site\.seduc\.se\.gov\.br\/redeEstadual\//i);
    assert.equal(pedido.simulado, true);
    assert.ok(CATEGORIAS_DI.some((categoria) => categoria.id === pedido.status));
    assert.ok(pedido.portaria.texto);
  }
});

test('mostra escolas reais de Sergipe sem alterar o vínculo legado ESC001', () => {
  assert.ok(escolas.some((escola) => escola.id === 'ESC001'));
  assert.ok(associados.every((pedido) => pedido.escola.id !== 'ESC001'));
  assert.equal(new Set(associados.map((pedido) => pedido.escola.codigoInep)).size, associados.length);
  assert.deepEqual(
    [...new Set(associados.map((pedido) => pedido.escola.municipio))].sort(),
    ['Aracaju', 'Itabaiana', 'Lagarto', 'Nossa Senhora do Socorro', 'São Cristóvão'].sort(),
  );
});

test('cada status apresenta as informações correspondentes ao andamento', () => {
  for (const pedido of associados) {
    if (pedido.status === 'nova') {
      assert.equal(pedido.projeto, null);
      assert.equal(pedido.parecer, null);
    } else if (pedido.status === 'pendente') {
      assert.ok(pedido.projeto?.enviadoEm);
      assert.equal(pedido.parecer, null);
    } else {
      assert.ok(pedido.projeto?.titulo);
      assert.ok(pedido.parecer?.texto);
    }
  }
});

test('a pesquisa encontra nome sem acento, município, portaria e projeto', () => {
  assert.equal(filtrarPedidosEscolasDI(associados, 'ESTADUAL MODELO').length, 0);
  assert.ok(filtrarPedidosEscolasDI(associados, 'atheneu').length);
  assert.ok(filtrarPedidosEscolasDI(associados, 'sao cristovao').length);
  assert.ok(filtrarPedidosEscolasDI(associados, '28017838').length);
  assert.ok(filtrarPedidosEscolasDI(associados, '344').length);
  assert.ok(filtrarPedidosEscolasDI(associados, 'DI-101/2026').length);
  assert.ok(filtrarPedidosEscolasDI(associados, 'ampliacao').length);
});

test('filtros exibem apenas a categoria selecionada e respeitam a pesquisa', () => {
  for (const categoria of CATEGORIAS_DI) {
    const filtrados = filtrarPedidosEscolasDI(associados, '', categoria.id);
    assert.ok(filtrados.length > 0);
    assert.ok(filtrados.every((pedido) => pedido.status === categoria.id));
  }
  assert.equal(filtrarPedidosEscolasDI(associados, 'inexistente').length, 0);
  assert.equal(filtrarPedidosEscolasDI(associados, 'modelo', 'negado').length, 0);
});

test('formata datas de forma consistente nos cards e nos detalhes', () => {
  assert.equal(formatarDataDI('2026-11-09'), '09/11/2026');
  assert.equal(formatarDataDI(null), 'Não informada');
});

test('histórico representa as etapas conforme o status de cada pedido', () => {
  for (const pedido of associados) {
    const eventos = obterHistoricoPedidoDI(pedido);
    assert.equal(eventos[0].id, 'portaria');
    assert.equal(eventos.length, pedido.status === 'nova' ? 1 : pedido.status === 'pendente' ? 2 : 3);
    assert.deepEqual(eventos.map((evento) => evento.data), [...eventos.map((evento) => evento.data)].sort());
    if (pedido.status === 'aprovado') assert.match(eventos.at(-1).titulo, /aprovado/);
    if (pedido.status === 'negado') assert.match(eventos.at(-1).titulo, /negado/);
  }
});
