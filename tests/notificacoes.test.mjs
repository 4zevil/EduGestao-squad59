import test from 'node:test';
import assert from 'node:assert/strict';
import { montarNotificacoes } from '../src/utils/notificacoes.js';

test('parecer estruturado do DI aparece como texto legível', () => {
  const itens = montarNotificacoes('GUE', { pedidosEscolasDI: [{
    id: 'E1', status: 'negado', escolaNome: 'Escola de teste',
    parecer: { texto: 'Ajustar a capacidade.', data: '2026-12-01' },
  }] });
  assert.equal(itens[0].detalhe, 'Escola de teste · Ajustar a capacidade.');
});

test('notificações do professor preservam o escopo e direcionam para solicitações e diários', () => {
  const itens = montarNotificacoes('professor', {
    solicitacoes: [{id:'1', professorId:'P1', status:'aprovada'}, {id:'2', professorId:'P2', status:'negada'}, {id:'3', professorId:'P1', status:'pendente'}],
    diarios: [{id:'D1', professorId:'P1', status:'pendente'}, {id:'D2', professorId:'P2', status:'pendente'}],
  }, 'P1');
  assert.deepEqual(itens.map(i => i.rota), ['Solicitacoes', 'Diario']);
  assert.equal(montarNotificacoes('professor', {}, undefined).length, 0);
});
test('DI recebe só tarefas aguardando decisão; GUE recebe demandas e respostas', () => {
  const dados = { pedidosEscolasDI: [{id:'E1',status:'pendente'}, {id:'E2',status:'nova'}, {id:'E3',status:'negado'}],
    pedidosEdicao: [{id:'M1',status:'pendente'}, {id:'M2',status:'aprovada'}],
    pedidosPrefeitura: [{id:'P1',status:'aguardando_portaria'}, {id:'P2',status:'portaria_emitida'}],
    solicitacoes: [{id:'S1',status:'pendente'}, {id:'S2',status:'aprovada'}] };
  assert.deepEqual(montarNotificacoes('DI', dados).map(i => i.rota), ['PedidosEscolasDI','MudancasAcademicasDI','PortariasDI']);
  assert.deepEqual(montarNotificacoes('GUE', dados).map(i => i.rota), ['SolicitacoesAdministrativas','NovasEscolasPortarias','NovasEscolasPortarias','AcompanharSolicitacoesGUE']);
  const antes = montarNotificacoes('GUE', dados).at(-1).id;
  dados.pedidosEdicao[1].status = 'negada';
  assert.notEqual(montarNotificacoes('GUE', dados).at(-1).id, antes);
});
