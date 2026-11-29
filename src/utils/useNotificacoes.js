import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { requisitarDadosAcademicos } from './mudancasAcademicas';
import { montarNotificacoes } from './notificacoes';

export default function useNotificacoes(perfil, codigo) {
  const [itens, setItens] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [tentativa, setTentativa] = useState(0);
  useFocusEffect(useCallback(() => {
    let ativo = true;
    setCarregando(true); setErro('');
    const rotas = perfil === 'professor' ? ['solicitacoes', 'diarios'] : perfil === 'DI'
      ? ['pedidosEscolasDI', 'pedidosEdicao', 'pedidosPrefeitura'] : ['solicitacoes', 'pedidosEscolasDI', 'pedidosEdicao'];
    Promise.all(rotas.map(rota => requisitarDadosAcademicos(rota))).then(valores => {
      if (ativo) setItens(montarNotificacoes(perfil, Object.fromEntries(rotas.map((r, i) => [r, valores[i]])), codigo));
    }).catch(() => { if (ativo) { setItens([]); setErro('Não foi possível atualizar as notificações. Verifique a conexão e tente novamente.'); } })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, [perfil, codigo, tentativa]));
  return { itens, erro, carregando, atualizar: () => setTentativa(v => v + 1) };
}
