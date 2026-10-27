import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { autenticarProfessor } from '../utils/autenticacaoProf.js';
import { aulasAgendadasDoProfessor } from '../utils/calendarioProf.js';
const ler = (nome) => JSON.parse(readFileSync(new URL(`../data/${nome}.json`, import.meta.url), 'utf8'));
const aulas = ler('aulas');
const professores = ler('professores');

test('cada login recebe apenas suas aulas, inclusive no mesmo dia', () => {
  for (const cadastro of professores) {
    const professor = autenticarProfessor(cadastro, professores);
    const resultado = aulasAgendadasDoProfessor(aulas, professor.codigo);
    assert.equal(resultado.length, 2);
    assert.ok(resultado.every((aula) => aula.professorId === professor.codigo));
    assert.equal(resultado.filter((aula) => aula.data === '2026-10-21').length,
      professor.codigo === 'PROF123' ? 2 : 1);
  }
});

test('sem sessão ou com código desconhecido não retorna aulas', () => {
  for (const codigo of [undefined, null, '', 'INEXISTENTE']) {
    assert.deepEqual(aulasAgendadasDoProfessor(aulas, codigo), []);
  }
});

test('não inclui aulas canceladas nem permite localizar aula de outro professor', () => {
  const dados = [...aulas, { ...aulas[0], id: 'CANCELADA', status: 'cancelada' }];
  const resultado = aulasAgendadasDoProfessor(dados, 'PROF456');
  assert.equal(resultado.find((aula) => aula.id === 'AUL001'), undefined);
  assert.equal(aulasAgendadasDoProfessor(dados, 'PROF123').length, 2);
});
