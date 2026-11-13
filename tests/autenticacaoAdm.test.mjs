import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { autenticarAdministrador } from '../src/utils/autenticacaoAdm.js';

const arquivo = fileURLToPath(new URL('../src/data/administradores.json', import.meta.url));
const { administradores } = JSON.parse(readFileSync(arquivo, 'utf8'));

test('permite acesso com código, CPF e setor correspondentes', () => {
  const usuario = autenticarAdministrador(
    { codigo: 'ADM-DI-001', cpf: '11144477735', setor: 'DI' },
    administradores,
  );

  assert.equal(usuario?.nome, 'Administrador de Teste D.I');
});

test('encaminha o acesso válido para G.U.E', () => {
  const usuario = autenticarAdministrador(
    { codigo: 'ADM-GUE-001', cpf: '529.982.247-25', setor: 'GUE' },
    administradores,
  );

  assert.equal(usuario?.setor, 'GUE');
});

test('rejeita setor incompatível com as credenciais', () => {
  const usuario = autenticarAdministrador(
    { codigo: 'ADM-DI-001', cpf: '11144477735', setor: 'GUE' },
    administradores,
  );

  assert.equal(usuario, null);
});

test('rejeita código ou CPF incorretos', () => {
  assert.equal(
    autenticarAdministrador(
      { codigo: 'ADM-DI-002', cpf: '11144477735', setor: 'DI' },
      administradores,
    ),
    null,
  );
  assert.equal(
    autenticarAdministrador(
      { codigo: 'ADM-DI-001', cpf: '00000000000', setor: 'DI' },
      administradores,
    ),
    null,
  );
});

test('rejeita campos vazios e opções inválidas', () => {
  for (const dados of [
    { codigo: '', cpf: '11144477735', setor: 'DI' },
    { codigo: 'ADM-DI-001', cpf: '', setor: 'DI' },
    { codigo: 'ADM-DI-001', cpf: '11144477735', setor: '' },
    { codigo: 'ADM-DI-001', cpf: '11144477735', setor: 'OUTRO' },
  ]) {
    assert.equal(autenticarAdministrador(dados, administradores), null);
  }
});
