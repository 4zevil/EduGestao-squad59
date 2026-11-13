import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { autenticarProfessor } from '../src/utils/autenticacaoProf.js';

const caminho = fileURLToPath(new URL('../src/data/professores.json', import.meta.url));
const professores = JSON.parse(readFileSync(caminho, 'utf8'));

test('aceita código e CPF de um professor cadastrado', () => {
  const professor = autenticarProfessor(
    { codigo: 'PROF123', cpf: '12345678901' },
    professores,
  );

  assert.equal(professor?.nome, 'Carlos Silva');
});

test('aceita código com diferenças de maiúsculas e CPF pontuado', () => {
  const professor = autenticarProfessor(
    { codigo: ' prof456 ', cpf: '987.654.321-00' },
    professores,
  );

  assert.equal(professor?.nome, 'Ana Maria');
});

test('rejeita código e CPF pertencentes a pessoas diferentes', () => {
  assert.equal(
    autenticarProfessor({ codigo: 'PROF123', cpf: '98765432100' }, professores),
    null,
  );
});

test('rejeita código ou CPF incorretos', () => {
  assert.equal(
    autenticarProfessor({ codigo: 'INVALIDO', cpf: '12345678901' }, professores),
    null,
  );
  assert.equal(
    autenticarProfessor({ codigo: 'PROF123', cpf: '00000000000' }, professores),
    null,
  );
});

test('rejeita campos vazios, CPF incompleto e valores inválidos', () => {
  for (const dados of [
    { codigo: '', cpf: '12345678901' },
    { codigo: 'PROF123', cpf: '' },
    { codigo: 'PROF123', cpf: '12345678' },
    { codigo: null, cpf: '12345678901' },
    { codigo: 'PROF123', cpf: 12345678901 },
  ]) {
    assert.equal(autenticarProfessor(dados, professores), null);
  }
});
