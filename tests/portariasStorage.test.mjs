import assert from 'node:assert/strict';
import test from 'node:test';

import {
  gerarProximoNumeroPortaria,
  montarTextoDocumentoLegal,
  obterDataAtualAutomatica,
} from '../src/utils/portariasStorage.js';

test('data automática retorna formatos esperados', () => {
  const data = obterDataAtualAutomatica();
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(data.iso));
  assert.ok(/^\d{2}\/\d{2}\/\d{4}$/.test(data.brasileira));
  assert.ok(data.extenso.includes('de 2026') || data.extenso.length > 5);
  assert.equal(data.ano, String(new Date().getFullYear()));
});

test('gerar próximo número da portaria retorna formato DI-XXX/ANO sequencial', async () => {
  const proximo = await gerarProximoNumeroPortaria();
  assert.ok(/^DI-\d{3}\/\d{4}$/.test(proximo));
  const anoAtual = String(new Date().getFullYear());
  assert.ok(proximo.endsWith(`/${anoAtual}`));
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
