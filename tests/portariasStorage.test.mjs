import assert from 'node:assert/strict';
import test from 'node:test';

import {
  gerarProximoNumeroPortaria,
  montarTextoDocumentoLegal,
  emitirPortariaDI,
  obterDataAtualAutomatica,
} from '../src/utils/portariasStorage.js';

test('data automática retorna formatos esperados', () => {
  const data = obterDataAtualAutomatica();
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(data.iso));
  assert.ok(/^\d{2}\/\d{2}\/\d{4}$/.test(data.brasileira));
  assert.ok(data.extenso.includes('de 2026') || data.extenso.length > 5);
  assert.equal(data.ano, String(new Date().getFullYear()));
});

test('gerar próximo número considera portarias já existentes', async (t) => {
  const anoAtual = String(new Date().getFullYear());
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify([{ numero: `DI-207/${anoAtual}` }]), { status: 200 }));
  const proximo = await gerarProximoNumeroPortaria();
  assert.equal(proximo, `DI-208/${anoAtual}`);
});

test('falha ao encaminhar portaria não é reportada como sucesso', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opcoes = {}) => {
    const rota = String(url).split('/').pop();
    if (opcoes.method === 'PUT' && rota === 'pedidosEscolasDI') return new Response('{}', { status: 503 });
    return new Response('[]', { status: 200 });
  });
  await assert.rejects(emitirPortariaDI({ pedidoPrefeituraId: 'PREF-QA', numero: 'DI-102/2026', nomeEscola: 'Escola de teste', artigos: ['Art. 1º'] }), /salvar os pedidos/);
});

test('montarTextoDocumentoLegal une os campos separados em um documento oficial único', () => {
  const doc = montarTextoDocumentoLegal({
    numero: 'DI-102/2026',
    dataFormatada: '22/11/2026',
    dataExtenso: '22 de novembro de 2026',
    ementa: 'Dispõe sobre a criação de escola.',
    preambulo: 'A DIRETORIA DE INSPEÇÃO, no uso de suas competências:',
    artigos: [
      'Art. 1º Autorizar a criação.',
      'Art. 2º Determinar ao GUE o projeto.',
      'Art. 3º Esta portaria entra em vigor.',
    ],
    localidade: 'Aracaju/SE',
    signatario: 'DIRETORIA DE INSPEÇÃO ESCOLAR (D.I.)',
  });

  assert.ok(doc.includes('PORTARIA Nº DI-102/2026'));
  assert.ok(doc.includes('EMENTA: Dispõe sobre a criação de escola.'));
  assert.ok(doc.includes('RESOLVE:'));
  assert.ok(doc.includes('Art. 1º Autorizar a criação.'));
  assert.ok(doc.includes('Art. 2º Determinar ao GUE o projeto.'));
  assert.ok(doc.includes('Art. 3º Esta portaria entra em vigor.'));
  assert.ok(doc.includes('Aracaju/SE, 22 de novembro de 2026.'));
  assert.ok(doc.includes('DIRETORIA DE INSPEÇÃO ESCOLAR (D.I.)'));
});

test('salvar a mesma portaria de novo não duplica a portaria nem o pedido do G.U.E.', async () => {
  const banco = { portarias: [], pedidosPrefeitura: [], pedidosEscolasDI: [] };
  const fetchOriginal = globalThis.fetch;

  globalThis.fetch = async (url, opcoes = {}) => {
    const rota = String(url).split('/').pop();
    if (opcoes.method === 'PUT') banco[rota] = JSON.parse(opcoes.body);
    return new Response(JSON.stringify(banco[rota]), { status: 200 });
  };

  try {
    const dados = {
      pedidoPrefeituraId: 'PREF-003',
      numero: 'DI-102/2026',
      data: '2026-11-24',
      dataFormatada: '24/11/2026',
      dataExtenso: '24 de novembro de 2026',
      nomeEscola: 'Escola Municipal Futuro Brilhante',
      municipio: 'São Cristóvão',
      ementa: 'Dispõe sobre a criação de escola.',
      preambulo: 'A DIRETORIA DE INSPEÇÃO:',
      artigos: ['Art. 1º Autorizar a criação.'],
      localidade: 'São Cristóvão/SE',
      signatario: 'D.I.',
    };

    const primeira = await emitirPortariaDI(dados);
    const segunda = await emitirPortariaDI({ ...dados, ementa: 'Ementa corrigida.' });

    assert.equal(segunda.id, primeira.id);
    assert.equal(banco.portarias.length, 1);
    assert.ok(banco.portarias[0].documento.includes('Ementa corrigida.'));
    const pedidosGUE = banco.pedidosEscolasDI.filter((p) => p.pedidoPrefeituraId === 'PREF-003');
    assert.equal(pedidosGUE.length, 1);
    assert.ok(pedidosGUE[0].portaria.documento.includes('Ementa corrigida.'));
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});
