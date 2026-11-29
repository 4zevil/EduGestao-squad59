import { useVisual } from '../../components/common/Preferencias';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import pedidosEscolasIniciais from '../../data/pedidosEscolasDI.json';
import { carregarPedidosDI } from '../../utils/pedidosEscolasDIStorage';
import { carregarPedidosEdicao } from '../../utils/pedidosEdicaoStorage';
import { carregarPedidosPrefeitura } from '../../utils/portariasStorage';
import {
  CORES,
  CartaoDestaque,
  GradeAtalhos,
  ItemLista,
  Saudacao,
  TituloSecao,
} from '../../components/common/Painel';

// Converte "AAAA-MM-DD" ou "DD/MM/AAAA" em texto comparável (AAAA-MM-DD).
function chaveData(data) {
  const texto = String(data ?? '');
  const br = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return br ? `${br[3]}-${br[2]}-${br[1]}` : texto.slice(0, 10);
}

function dataBR(chave) {
  const [ano, mes, dia] = chave.split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : '';
}

// Junta as solicitações das três áreas e devolve as mais recentes aguardando o D.I.
export function ultimasSolicitacoesDI({ pedidosEscolas, pedidosEdicao, pedidosPrefeitura }, limite = 3) {
  const itens = [
    ...(pedidosEscolas || [])
      .filter((p) => p.status === 'pendente')
      .map((p) => ({
        id: p.id,
        area: 'Projeto de escola',
        icone: 'business-outline',
        titulo: p.escolaNome || p.projeto?.detalhes?.nomeEscola || 'Nova escola',
        data: chaveData(p.atualizadoEm || p.projeto?.enviadoEm),
        rota: ['DetalhePedidoEscolaDI', { pedidoId: p.id }],
      })),
    ...(pedidosEdicao || [])
      .filter((p) => p.status === 'pendente')
      .map((p) => ({
        id: p.id,
        area: 'Mudança acadêmica',
        icone: 'git-compare-outline',
        titulo: p.escolaNome || 'Escola',
        data: chaveData(p.dataCriacao),
        rota: ['MudancasAcademicasDI'],
      })),
    ...(pedidosPrefeitura || [])
      .filter((p) => p.status === 'aguardando_portaria')
      .map((p) => ({
        id: p.id,
        area: 'Pedido da prefeitura',
        icone: 'document-text-outline',
        titulo: p.nomeEscolaProposta || 'Nova escola',
        data: chaveData(p.dataSolicitacao),
        rota: ['DetalhePortariaDI', { pedidoId: p.id }],
      })),
  ];

  return itens.sort((a, b) => b.data.localeCompare(a.data)).slice(0, limite);
}

export default function TelaDI({ route, navigation }) {
  const { visual } = useVisual();
  const nome = route.params?.nome ?? 'Administrador';
  const [dados, setDados] = useState({ pedidosEscolas: [], pedidosEdicao: [], pedidosPrefeitura: [] });

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      Promise.all([
        carregarPedidosDI(pedidosEscolasIniciais).catch(() => pedidosEscolasIniciais),
        carregarPedidosEdicao().catch(() => []),
        carregarPedidosPrefeitura().catch(() => []),
      ]).then(([pedidosEscolas, pedidosEdicao, pedidosPrefeitura]) => {
        if (ativo) setDados({ pedidosEscolas, pedidosEdicao, pedidosPrefeitura });
      });
      return () => {
        ativo = false;
      };
    }, [])
  );

  const pendentes = {
    escolas: dados.pedidosEscolas.filter((p) => p.status === 'pendente').length,
    mudancas: dados.pedidosEdicao.filter((p) => p.status === 'pendente').length,
    portarias: dados.pedidosPrefeitura.filter((p) => p.status === 'aguardando_portaria').length,
  };
  const total = pendentes.escolas + pendentes.mudancas + pendentes.portarias;
  const ultimas = ultimasSolicitacoesDI(dados);

  const atalhos = [
    {
      titulo: 'Escolas em análise',
      descricao: 'Projetos de novas escolas do G.U.E.',
      icone: 'business-outline',
      contador: pendentes.escolas,
      onPress: () => navigation.navigate('PedidosEscolasDI'),
    },
    {
      titulo: 'Mudanças acadêmicas',
      descricao: 'Edições de escolas e turmas',
      icone: 'git-compare-outline',
      contador: pendentes.mudancas,
      onPress: () => navigation.navigate('MudancasAcademicasDI'),
    },
    {
      titulo: 'Portarias',
      descricao: 'Pedidos da prefeitura',
      icone: 'document-text-outline',
      contador: pendentes.portarias,
      onPress: () => navigation.navigate('PortariasDI'),
    },
  ];

  return (
    <ScrollView style={visual(styles.tela)} contentContainerStyle={visual(styles.conteudo)}>
      <Saudacao nome={nome} perfil="Diretoria de Inspeção" />

      <CartaoDestaque
        titulo="Aguardando o D.I."
        descricao={total === 1 ? '1 solicitação para analisar' : `${total} solicitações para analisar`}
        valor={total}
      />

      <TituloSecao>Acesso rápido</TituloSecao>
      <GradeAtalhos itens={atalhos} colunas={3} />

      <TituloSecao>Últimas solicitações</TituloSecao>
      {ultimas.length === 0 ? (
        <Text style={visual(styles.vazio)}>Nenhuma solicitação aguardando o D.I.</Text>
      ) : (
        ultimas.map((item) => (
          <ItemLista
            key={`${item.area}-${item.id}`}
            icone={item.icone}
            titulo={item.titulo}
            detalhe={`${item.area}${item.data ? ` · ${dataBR(item.data)}` : ''}`}
            onPress={() => navigation.navigate(...item.rota)}
          />
        ))
      )}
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
  vazio: {
    color: CORES.textoSecundario,
    fontSize: 14,
  },
});
