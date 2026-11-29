import test from 'node:test';
import assert from 'node:assert/strict';
import { adaptarCor, validarPreferencias, PADRAO } from '../src/utils/preferencias.js';
test('preferências inválidas não ativam opções ou temas inesperados', () => {
  assert.deepEqual(validarPreferencias(), PADRAO);
  assert.deepEqual(validarPreferencias({tema:'outro', contraste:'sim'}), PADRAO);
  assert.equal(validarPreferencias({tema:'escuro',textoAmpliado:true}).textoAmpliado, true);
});
test('tema diferencia fundo, superfície, bordas e texto mantendo texto branco de botões', () => {
  assert.equal(adaptarCor('#FFFFFF','backgroundColor',true,false),'#182433');
  assert.equal(adaptarCor('#F4F7FC','backgroundColor',true,false),'#101923');
  assert.equal(adaptarCor('#FFFFFF','color',true,false),'#FFFFFF');
  assert.equal(adaptarCor('#172B4D','color',true,true),'#FFFFFF');
  assert.equal(adaptarCor('#CBD5E1','borderColor',false,true),'#475569');
  assert.equal(adaptarCor('#2457C5','backgroundColor',true,false),'#2457C5');
});
