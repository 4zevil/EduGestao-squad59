import assert from 'node:assert/strict';
import test from 'node:test';

import {
  dataParaISO,
  dataValida,
  formatarCPF,
  formatarData,
  formatarHorario,
  horarioValido,
  somenteNumeros,
} from '../src/utils/inputMask.js';

test('CPF é formatado enquanto digita e não passa de 11 dígitos', () => {
  assert.equal(formatarCPF('123'), '123');
  assert.equal(formatarCPF('1234'), '123.4');
  assert.equal(formatarCPF('1234567'), '123.456.7');
  assert.equal(formatarCPF('12345678901'), '123.456.789-01');
  assert.equal(formatarCPF('12345678901999'), '123.456.789-01');
  assert.equal(formatarCPF('abc123.456.789-01xyz'), '123.456.789-01');
});

test('data é formatada enquanto digita e aceita datas coladas', () => {
  assert.equal(formatarData('05'), '05');
  assert.equal(formatarData('0512'), '05/12');
  assert.equal(formatarData('05122026'), '05/12/2026');
  assert.equal(formatarData('051220269999'), '05/12/2026');
  assert.equal(formatarData('2026-12-05'), '05/12/2026');
  assert.equal(formatarData('2026/12/5'), '05/12/2026');
  assert.equal(formatarData('5/12/2026'), '05/12/2026');
  assert.equal(formatarData('05.12.2026'), '05/12/2026');
});

test('horário preserva os dígitos informados e rejeita limites inválidos', () => {
  assert.equal(formatarHorario('9'), '9');
  assert.equal(formatarHorario('1030'), '10:30');
  assert.equal(formatarHorario('10:30'), '10:30');
  assert.equal(formatarHorario('99'), '99');
  assert.equal(formatarHorario('2599'), '25:99');
  assert.equal(horarioValido(formatarHorario('2599')), false);
  assert.equal(formatarHorario('123456'), '12:34');
});

test('validações de data, horário e números', () => {
  assert.equal(dataValida('05/12/2026'), true);
  assert.equal(dataValida('31/02/2026'), false);
  assert.equal(dataValida('5/12/2026'), false);
  assert.equal(horarioValido('23:59'), true);
  assert.equal(horarioValido('24:00'), false);
  assert.equal(somenteNumeros('a1b2c3d4e5', 3), '123');
});

test('converte data DD/MM/AAAA para o formato dos JSON', () => {
  assert.equal(dataParaISO('05/12/2026'), '2026-12-05');
  assert.equal(dataParaISO(formatarData('2026-10-25')), '2026-10-25');
});
