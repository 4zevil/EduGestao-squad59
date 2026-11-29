import test from 'node:test';
import assert from 'node:assert/strict';
import { aplicarMudancaAcademica, decidirMudancaAcademica } from '../src/utils/mudancasAcademicas.js';

const banco = () => ({ escolas: [{ id: 'E1', ementas: 'Antiga' }], turmas: [{ id: 'T1', escolaId: 'E1', turma: '6º A' }], alunos: [{ id: 'A1', turmaId: 'T1' }, { id: 'A2', turmaId: 'T2' }], professorTurmas: [{ id: 'P1', turmaId: 'T1', professorId: 'PROF1', disciplinaId: 'D1' }] });
const pedido = { id: 'PED1', escolaId: 'E1', turmaId: 'T1', tipo: 'edicao_turma', status: 'pendente', dadosTurma: { turma: '6º B', sala: '12' }, alunosIds: ['A2'], vinculosProfessores: [{ professorId: 'PROF2', disciplinaId: 'D2' }] };

test('aprovação troca alunos e professores e não altera os dados de entrada', () => {
  const original = banco();
  const resultado = aplicarMudancaAcademica(original, pedido);
  assert.equal(resultado.alunos.find((a) => a.id === 'A1').turmaId, null);
  assert.equal(resultado.alunos.find((a) => a.id === 'A2').turmaId, 'T1');
  assert.equal(resultado.professorTurmas.length, 1);
  assert.equal(resultado.professorTurmas[0].professorId, 'PROF2');
  assert.equal(original.turmas[0].turma, '6º A');
});

test('tentativa repetida não duplica turma nem vínculos', () => {
  const novo = { ...pedido, tipo: 'criacao_turma', turmaId: 'T3' };
  const uma = aplicarMudancaAcademica(banco(), novo);
  const duas = aplicarMudancaAcademica(uma, novo);
  assert.deepEqual(uma, duas);
});

test('permite limpar a ementa e rejeita escola ou turma inexistentes', () => {
  const alteracao = { ...pedido, tipo: 'alteracao_curricular', dados: { ementas: '' } };
  assert.equal(aplicarMudancaAcademica(banco(), alteracao).escolas[0].ementas, '');
  assert.throws(() => aplicarMudancaAcademica(banco(), { ...pedido, escolaId: 'X' }), /Escola não encontrada/);
  assert.throws(() => aplicarMudancaAcademica(banco(), { ...pedido, turmaId: 'X' }), /Turma não encontrada/);
});

test('falha de gravação mantém pedido pendente e permite repetir a aprovação', async () => {
  const dados = { ...banco(), pedidosEdicao: [structuredClone(pedido)] };
  let falhar = true;
  const requisitar = async (rota, valor) => {
    if (valor === undefined) return structuredClone(dados[rota]);
    if (rota === 'alunos' && falhar) throw new Error('Servidor indisponível');
    dados[rota] = structuredClone(valor);
  };
  await assert.rejects(decidirMudancaAcademica('PED1', 'aprovada', '', requisitar), /indisponível/);
  assert.equal(dados.pedidosEdicao[0].status, 'pendente');
  falhar = false;
  await decidirMudancaAcademica('PED1', 'aprovada', '', requisitar);
  assert.equal(dados.pedidosEdicao[0].status, 'aprovada');
  assert.equal(dados.turmas.length, 1);
  await assert.rejects(decidirMudancaAcademica('PED1', 'aprovada', '', requisitar), /pendente/);
});

test('negar exige motivo e não grava dados acadêmicos', async () => {
  const dados = { ...banco(), pedidosEdicao: [structuredClone(pedido)] };
  const gravados = [];
  const requisitar = async (rota, valor) => {
    if (valor === undefined) return structuredClone(dados[rota]);
    gravados.push(rota);
    dados[rota] = valor;
  };
  await assert.rejects(decidirMudancaAcademica('PED1', 'negada', '', requisitar), /motivo/);
  await decidirMudancaAcademica('PED1', 'negada', 'Revisar a capacidade', requisitar);
  assert.deepEqual(gravados, ['pedidosEdicao']);
});
