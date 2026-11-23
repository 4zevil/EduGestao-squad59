import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Validação dos dados estáticos do JSON de solicitações
const lerJSON = (caminho) =>
  JSON.parse(
    readFileSync(fileURLToPath(new URL(caminho, import.meta.url)), 'utf8')
  );

test('src/data/solicitacoes.json possui JSON válido e campos estruturados', () => {
  const solicitacoes = lerJSON('../src/data/solicitacoes.json');

  assert.ok(Array.isArray(solicitacoes), 'O arquivo deve conter um array');
  assert.ok(solicitacoes.length > 0, 'Deve conter ao menos uma solicitação');

  for (const item of solicitacoes) {
    assert.ok(item.id, 'Deve conter ID');
    assert.match(item.id, /^SOL\d+$/, 'ID deve seguir formato SOL...');
    assert.ok(item.professorId, 'Deve conter professorId');
    assert.ok(item.tipo, 'Deve conter tipo');
    assert.ok(
      ['reposicao', 'antecipacao'].includes(item.tipo),
      'Tipo deve ser reposicao ou antecipacao'
    );
    assert.ok(item.aulaId, 'Deve conter aulaId');
    assert.ok(item.novaData, 'Deve conter novaData');
    assert.ok(item.novoHorario, 'Deve conter novoHorario');
    assert.ok(item.motivo, 'Deve conter motivo');
    assert.ok(item.status, 'Deve conter status');
    assert.ok(
      ['pendente', 'aprovada', 'negada'].includes(item.status),
      'Status deve ser pendente, aprovada ou negada'
    );
  }
});

test('lógica de resposta valida obrigatoriedade de justificativa para negação', () => {
  function validarDecisao(decisao, parecer) {
    if (!['aprovada', 'negada'].includes(decisao)) {
      throw new Error('Decisão inválida.');
    }
    const justificativa = parecer?.trim();
    if (decisao === 'negada' && !justificativa) {
      throw new Error('Informe o motivo da negação.');
    }
    return true;
  }

  // Aprovação sem parecer: permitido
  assert.equal(validarDecisao('aprovada', ''), true);
  assert.equal(validarDecisao('aprovada', '   '), true);
  assert.equal(validarDecisao('aprovada', 'Horário disponível'), true);

  // Negação sem parecer: rejeitado
  assert.throws(() => validarDecisao('negada', ''), /Informe o motivo/);
  assert.throws(() => validarDecisao('negada', '   '), /Informe o motivo/);
  assert.throws(() => validarDecisao('negada', null), /Informe o motivo/);

  // Negação com parecer: permitido
  assert.equal(validarDecisao('negada', 'Choque de horário com outra turma'), true);
});

test('não permite responder uma solicitação que já foi analisada', () => {
  const solicitacao = {
    id: 'SOL001',
    status: 'aprovada',
    parecer: 'Aprovada previamente',
    dataResposta: '20/11/2026',
  };

  function responder(item, decisao, parecer) {
    if (item.status !== 'pendente') {
      throw new Error('Esta solicitação já foi analisada.');
    }
    return { ...item, status: decisao, parecer };
  }

  assert.throws(
    () => responder(solicitacao, 'negada', 'Tentando negar de novo'),
    /Esta solicitação já foi analisada/
  );
});
