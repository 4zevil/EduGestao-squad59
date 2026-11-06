import assert from 'node:assert/strict';
import test from 'node:test';
import { autenticarProfessor } from '../utils/autenticacaoProf.js';
import { aulasAgendadasDoProfessor } from '../utils/calendarioProf.js';

// Dados exclusivos dos testes, independentes da agenda do aplicativo.
const professores = [
  { codigo: 'PROF123', nome: 'Carlos', cpf: '12345678901' },
  { codigo: 'PROF456', nome: 'Ana', cpf: '98765432100' },
];

const aulas = [
  {
    id: 'AULA1',
    professorId: 'PROF123',
    data: '2026-10-21',
    status: 'agendada',
  },
  {
    id: 'AULA2',
    professorId: 'PROF123',
    data: '2026-10-21',
    status: 'agendada',
  },
  {
    id: 'AULA3',
    professorId: 'PROF456',
    data: '2026-10-21',
    status: 'agendada',
  },
];

test('cada login recebe apenas suas aulas, inclusive no mesmo dia', () => {
  const esperadas = {
    PROF123: ['AULA1', 'AULA2'],
    PROF456: ['AULA3'],
  };

  for (const cadastro of professores) {
    const professor = autenticarProfessor(cadastro, professores);
    assert.ok(professor);

    const resultado = aulasAgendadasDoProfessor(
      aulas,
      professor.codigo
    );

    assert.deepEqual(
      resultado.map((aula) => aula.id),
      esperadas[professor.codigo]
    );
  }
});

test('sem sessão ou com código desconhecido não retorna aulas', () => {
  for (const codigo of [undefined, null, '', 'INEXISTENTE']) {
    assert.deepEqual(
      aulasAgendadasDoProfessor(aulas, codigo),
      []
    );
  }
});

test('exclui aulas canceladas e aulas de outro professor', () => {
  const dados = [
    ...aulas,
    {
      id: 'CANCELADA',
      professorId: 'PROF123',
      data: '2026-10-21',
      status: 'cancelada',
    },
  ];

  assert.deepEqual(
    aulasAgendadasDoProfessor(dados, 'PROF123')
      .map((aula) => aula.id),
    ['AULA1', 'AULA2']
  );

  assert.deepEqual(
    aulasAgendadasDoProfessor(dados, 'PROF456')
      .map((aula) => aula.id),
    ['AULA3']
  );
});
