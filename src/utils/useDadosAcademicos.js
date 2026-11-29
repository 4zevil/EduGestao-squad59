import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import escolas from '../data/escolas.json';
import turmas from '../data/turmas.json';
import alunos from '../data/alunos.json';
import professorTurmas from '../data/professorTurmas.json';
import { requisitarDadosAcademicos } from './mudancasAcademicas';

export default function useDadosAcademicos() {
  const [dados, setDados] = useState({ escolas, turmas, alunos, professorTurmas });
  useFocusEffect(useCallback(() => {
    let ativo = true;
    const rotas = ['escolas', 'turmas', 'alunos', 'professorTurmas'];
    Promise.all(rotas.map((rota) => requisitarDadosAcademicos(rota)))
      .then((listas) => { if (ativo) setDados(Object.fromEntries(rotas.map((rota, i) => [rota, listas[i]]))); })
      .catch(() => {});
    return () => { ativo = false; };
  }, []));
  return dados;
}
