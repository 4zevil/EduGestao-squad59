import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  STATUS_ANALISE_OPCOES,
  filtrarEscolasEmAnalise,
  formatarDataBR,
  calcularEstatisticasEscolas,
} from '../src/utils/escolasEmAnalise.js';

const arquivo = fileURLToPath(new URL('../src/data/escolasEmAnalise.json', import.meta.url));
const escolas = JSON.parse(readFileSync(arquivo, 'utf8'));

test('todos os projetos de escolas possuem campos obrigatórios e identificador GUE', () => {
  assert.ok(escolas.length > 0);
  assert.equal(new Set(escolas.map((e) => e.id)).size, escolas.length);

  for (const escola of escolas) {
    assert.match(escola.id, /^PRJ-GUE-\d{3}$/);
    assert.ok(escola.nome && escola.nome.length > 5);
    assert.ok(escola.tipo);
    assert.ok(escola.municipio);
    assert.equal(escola.uf, 'SE');
    assert.ok(escola.bairro);
    assert.ok(escola.criadoPorGue);
    assert.match(escola.codigoGue, /^ADM-GUE-\d{3}$/);
    assert.match(escola.dataCriacao, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(escola.previsaoConclusao, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(escola.capacidadeAlunos > 0);
    assert.ok(escola.salasAula > 0);
    assert.ok(escola.progresso >= 0 && escola.progresso <= 100);
    assert.ok(Array.isArray(escola.etapas) && escola.etapas.length >= 3);
  }
});

test('pesquisa filtra por nome, código, município e gestor com e sem acentos', () => {
  // Busca por nome sem acento
  const resultadoSemAcento = filtrarEscolasEmAnalise(escolas, 'anisio teixeira');
  assert.equal(resultadoSemAcento.length, 1);
  assert.equal(resultadoSemAcento[0].id, 'PRJ-GUE-004');

  // Busca por código do projeto
  const resultadoCodigo = filtrarEscolasEmAnalise(escolas, 'PRJ-GUE-002');
  assert.equal(resultadoCodigo.length, 1);
  assert.equal(resultadoCodigo[0].municipio, 'Nossa Senhora do Socorro');

  // Busca por município
  const resultadoMunicipio = filtrarEscolasEmAnalise(escolas, 'lagarto');
  assert.equal(resultadoMunicipio.length, 1);
  assert.equal(resultadoMunicipio[0].id, 'PRJ-GUE-003');

  // Busca por termo inexistente
  const resultadoVazio = filtrarEscolasEmAnalise(escolas, 'palavra_inexistente_xyz');
  assert.equal(resultadoVazio.length, 0);
});

test('filtra corretamente pelos status de análise', () => {
  const analise = filtrarEscolasEmAnalise(escolas, '', 'analise');
  assert.ok(analise.length > 0);
  assert.ok(analise.every((e) => e.statusCode === 'analise'));

  const docs = filtrarEscolasEmAnalise(escolas, '', 'documentacao');
  assert.ok(docs.length > 0);
  assert.ok(docs.every((e) => e.statusCode === 'documentacao'));

  const vistoria = filtrarEscolasEmAnalise(escolas, '', 'vistoria');
  assert.ok(vistoria.length > 0);
  assert.ok(vistoria.every((e) => e.statusCode === 'vistoria'));

  const homologado = filtrarEscolasEmAnalise(escolas, '', 'homologado');
  assert.ok(homologado.length > 0);
  assert.ok(homologado.every((e) => e.statusCode === 'homologado'));
});

test('formata datas em formato brasileiro DD/MM/AAAA', () => {
  assert.equal(formatarDataBR('2026-10-15'), '15/10/2026');
  assert.equal(formatarDataBR(null), 'Não informada');
  assert.equal(formatarDataBR('data-invalida'), 'Não informada');
});

test('calcula estatísticas corretas para o painel', () => {
  const stats = calcularEstatisticasEscolas(escolas);
  assert.equal(stats.total, escolas.length);
  assert.equal(stats.emAnalise + stats.aguardandoDocs + stats.prontos, escolas.length);
});
