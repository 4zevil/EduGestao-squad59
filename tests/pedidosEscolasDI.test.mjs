import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  aplicarProjetoAprovadoDI,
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

test('todos os pedidos possuem status válido, portaria e escola com o nome do projeto', () => {
  assert.equal(associados.length, pedidos.length);
  assert.equal(new Set(pedidos.map((pedido) => pedido.id)).size, pedidos.length);

  for (const pedido of associados) {
    assert.ok(CATEGORIAS_DI.some((categoria) => categoria.id === pedido.status));
    assert.ok(pedido.portaria.texto);
    assert.equal(pedido.escola.nome, pedido.escolaNome);
  }
});

test('o escolaId de um pedido só aponta para a escola com o mesmo nome', () => {
  for (const pedido of pedidos.filter((item) => item.escolaId)) {
    const escola = escolas.find((item) => item.id === pedido.escolaId);
    assert.ok(escola, `${pedido.id} aponta para uma escola inexistente`);
    assert.equal(escola.nome, pedido.escolaNome);
  }
});

test('escolas.json não possui escolas duplicadas além do vínculo legado ESC001', () => {
  const nomes = escolas.filter((escola) => escola.id !== 'ESC001').map((escola) => escola.nome);
  assert.equal(new Set(nomes).size, nomes.length);
});

test('aprovar projeto de escola já cadastrada não duplica a escola nem as turmas', () => {
  const pedido = pedidos.find((item) => item.id === 'PED-DI-001');
  const primeira = aplicarProjetoAprovadoDI(escolas, [], pedido, 1);
  const segunda = aplicarProjetoAprovadoDI(primeira.escolas, primeira.turmas, pedido, 2);

  assert.equal(primeira.escolaId, 'SE-28017838');
  assert.equal(primeira.escolas.length, escolas.length);
  assert.equal(primeira.turmas.length, pedido.projeto.detalhes.turmas.length);
  assert.equal(segunda.turmas.length, primeira.turmas.length);
});

test('aprovar projeto de escola nova cria a escola uma única vez', () => {
  const pedido = pedidos.find((item) => item.id === 'PED-DI-002');
  const primeira = aplicarProjetoAprovadoDI(escolas, [], pedido, 1);
  const segunda = aplicarProjetoAprovadoDI(primeira.escolas, primeira.turmas, pedido, 2);

  assert.equal(primeira.escolas.length, escolas.length + 1);
  assert.equal(primeira.escolas.at(-1).nome, pedido.escolaNome);
  assert.equal(segunda.escolas.length, primeira.escolas.length);
  assert.equal(segunda.escolaId, primeira.escolaId);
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
  assert.ok(filtrarPedidosEscolasDI(associados, 'joao alves').length);
  assert.ok(filtrarPedidosEscolasDI(associados, 'aracaju').length);
  assert.ok(filtrarPedidosEscolasDI(associados, '28017838').length);
  assert.ok(filtrarPedidosEscolasDI(associados, 'DI-101/2026').length);
  assert.ok(filtrarPedidosEscolasDI(associados, 'homologacao').length);
});

test('filtros exibem apenas a categoria selecionada e respeitam a pesquisa', () => {
  for (const categoria of CATEGORIAS_DI) {
    const filtrados = filtrarPedidosEscolasDI(associados, '', categoria.id);
    assert.equal(filtrados.length, pedidos.filter((pedido) => pedido.status === categoria.id).length);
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
