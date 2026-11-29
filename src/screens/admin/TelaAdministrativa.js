import { useVisual } from '../../components/common/Preferencias';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import pedidosEscolasIniciais from '../../data/pedidosEscolasDI.json';
import { carregarSolicitacoes } from '../../utils/solicitacoesStorage';
import { carregarPedidosEdicao } from '../../utils/pedidosEdicaoStorage';
import { carregarPedidosDI } from '../../utils/pedidosEscolasDIStorage';
import {
  CORES,
  CartaoDestaque,
  GradeAtalhos,
  Saudacao,
  TituloSecao,
} from '../../components/common/Painel';

export default function TelaAdministrativa({ route, navigation }) {
  const { visual } = useVisual();
  const nome = route.params?.nome ?? 'Administrador';
  const [contagem, setContagem] = useState({ solicitacoes: 0, respostasDI: 0, portarias: 0 });

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function atualizar() {
        const [solicitacoes, pedidosEdicao, pedidosEscolas] = await Promise.all([
          carregarSolicitacoes().catch(() => []),
          carregarPedidosEdicao().catch(() => []),
          carregarPedidosDI(pedidosEscolasIniciais).catch(() => pedidosEscolasIniciais),
        ]);
        if (!ativo) return;
        setContagem({
          solicitacoes: solicitacoes.filter((item) => item.status === 'pendente').length,
          respostasDI: pedidosEdicao.filter((item) => item.status === 'pendente').length,
          portarias: pedidosEscolas.filter((item) => item.status === 'nova' || item.status === 'negado').length,
        });
      }

      atualizar();
      return () => {
        ativo = false;
      };
    }, [])
  );

  const atalhos = [
    {
      titulo: 'Escolas',
      descricao: 'Dados, turmas e matriz curricular',
      icone: 'school-outline',
      onPress: () => navigation.navigate('Escolas'),
    },
    {
      titulo: 'Turmas',
      descricao: 'Todas as turmas da rede',
      icone: 'people-outline',
      onPress: () => navigation.navigate('TurmasAdministrativas'),
    },
    {
      titulo: 'Solicitações',
      descricao: 'Reposição e antecipação de aulas',
      icone: 'calendar-outline',
      contador: contagem.solicitacoes,
      onPress: () => navigation.navigate('SolicitacoesAdministrativas'),
    },
    {
      titulo: 'Pedidos ao D.I.',
      descricao: 'Alterações aguardando o D.I.',
      icone: 'git-compare-outline',
      contador: contagem.respostasDI,
      onPress: () => navigation.navigate('AcompanharSolicitacoesGUE'),
    },
    {
      titulo: 'Novas escolas',
      descricao: 'Portarias para elaborar projeto',
      icone: 'business-outline',
      contador: contagem.portarias,
      onPress: () => navigation.navigate('NovasEscolasPortarias'),
    },
  ];

  return (
    <ScrollView style={visual(styles.tela)} contentContainerStyle={visual(styles.conteudo)}>
      <Saudacao nome={nome} perfil="Gestão de Unidades Escolares" />

      <CartaoDestaque
        titulo="Solicitações dos professores"
        descricao={
          contagem.solicitacoes === 1
            ? '1 pedido aguardando sua análise'
            : `${contagem.solicitacoes} pedidos aguardando sua análise`
        }
        valor={contagem.solicitacoes}
        acao="Analisar agora"
        onPress={() => navigation.navigate('SolicitacoesAdministrativas')}
      />

      <TituloSecao>Acesso rápido</TituloSecao>
      <GradeAtalhos itens={atalhos} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: 16,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
