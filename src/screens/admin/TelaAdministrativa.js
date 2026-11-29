import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { carregarSolicitacoes } from '../../utils/solicitacoesStorage';

const atalhos = [
  { titulo: 'Escolas', descricao: 'Gerenciar escolas e turmas', rota: 'Escolas', icone: 'school-outline' },
  { titulo: 'Solicitações', descricao: 'Apenas aulas (solicitação dos professores)', rota: 'SolicitacoesAdministrativas', icone: 'calendar-outline' },
  { titulo: 'Pedidos', descricao: 'Apenas solicitações de edição', rota: 'AcompanharSolicitacoesGUE', icone: 'create-outline' },
  { titulo: 'Novas escolas', descricao: 'Portarias D.I. de novas escolas', rota: 'NovasEscolasPortarias', icone: 'business-outline' },
];

export default function TelaAdministrativa({ route, navigation }) {
  const nome = route.params?.nome ?? 'Administrador';
  const [quantidadePendentes, setQuantidadePendentes] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function atualizarPendentes() {
        try {
          const dados = await carregarSolicitacoes();
          if (ativo && Array.isArray(dados)) {
            const pendentes = dados.filter(
              (solicitacao) => solicitacao.status === 'pendente'
            ).length;
            setQuantidadePendentes(pendentes);
          }
        } catch (erro) {
          console.error('Erro ao atualizar contagem de pendências:', erro);
        }
      }

      atualizarPendentes();

      return () => {
        ativo = false;
      };
    }, [])
  );

  if (route.name !== 'GUE') {
    return (
      <View style={styles.telaSimples}>
        <Text style={styles.mensagem}>Bem-vindo(a), {nome}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
    >
      <Text style={styles.subtitulo}>PAINEL ADMINISTRATIVO · G.U.E</Text>
      <Text style={styles.titulo}>Olá, {nome}</Text>
      <Text style={styles.descricao}>Acompanhe as atividades da gestão escolar.</Text>

      <Pressable
        accessibilityRole="button"
        style={styles.cardPendencias}
        onPress={() => navigation.navigate('SolicitacoesAdministrativas')}
      >
        <View style={styles.linhaCard}>
          <View style={styles.textoCard}>
            <Text style={styles.rotuloCard}>Solicitações pendentes</Text>
            <Text style={styles.descricaoCard}>
              {quantidadePendentes === 1
                ? 'pedido aguardando análise'
                : 'pedidos aguardando análise'}
            </Text>
          </View>
          <Text style={styles.numero}>{quantidadePendentes}</Text>
        </View>
        <Text style={styles.linkCard}>Ver solicitações</Text>
      </Pressable>

      <Text style={styles.tituloSecao}>Acesso rápido</Text>
      <View style={styles.gradeAtalhos}>
        {atalhos.map((atalho) => (
          <Pressable
            key={atalho.rota}
            accessibilityRole="button"
            style={styles.cardAtalho}
            onPress={() => navigation.navigate(atalho.rota)}
          >
            <Ionicons name={atalho.icone} size={24} color="#2457C5" style={styles.iconeAtalho} />
            <Text style={styles.tituloAtalho}>{atalho.titulo}</Text>
            <Text style={styles.descricaoAtalho}>{atalho.descricao}</Text>
          </Pressable>
        ))}
      </View>
            {/* Acesso à pesquisa e seleção de escolas */}
      <Pressable
        accessibilityRole="button"
        style={styles.cardPrioridade}
        onPress={() => navigation.navigate('Escolas')}
      >
        <View style={[styles.indicadorPrioridade, styles.indicadorAzul]} />

        <View style={styles.textoPrioridade}>
          <Text style={styles.tituloPrioridade}>Escolas existentes</Text>
          <Text style={styles.descricaoAtalho}>
            Pesquisar escolas e visualizar seus dados
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
      </Pressable>

      <Text style={styles.tituloSecao}>Ações prioritárias</Text>
      <Pressable
        accessibilityRole="button"
        style={styles.cardPrioridade}
        onPress={() => navigation.navigate('SolicitacoesAdministrativas')}
      >
        <View style={styles.indicadorPrioridade} />
        <View style={styles.textoPrioridade}>
          <Text style={styles.tituloPrioridade}>Analisar solicitações</Text>
          <Text style={styles.descricaoAtalho}>
            {quantidadePendentes > 0
              ? `${quantidadePendentes} aguardando sua análise`
              : 'Confira se há novos pedidos'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        style={styles.cardPrioridade}
        onPress={() => navigation.navigate('NovasEscolasPortarias')}
      >
        <View style={[styles.indicadorPrioridade, styles.indicadorAzul]} />
        <View style={styles.textoPrioridade}>
          <Text style={styles.tituloPrioridade}>Novas escolas e portarias</Text>
          <Text style={styles.descricaoAtalho}>Consulte portarias e elabore projetos de novas escolas</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },
  conteudo: {
    padding: 22,
    paddingBottom: 36,
  },
  subtitulo: {
    color: '#2457C5',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 10,
  },
  titulo: {
    color: '#172B4D',
    fontSize: 28,
    fontWeight: '700',
    marginTop: 8,
  },
  descricao: {
    color: '#63728A',
    fontSize: 15,
    marginTop: 6,
    marginBottom: 22,
  },
  cardPendencias: {
    backgroundColor: '#2457C5',
    borderRadius: 16,
    padding: 20,
    marginBottom: 28,
  },
  linhaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textoCard: {
    flex: 1,
  },
  rotuloCard: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  descricaoCard: {
    color: '#DCE7FF',
    fontSize: 14,
    marginTop: 5,
  },
  numero: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '700',
    marginLeft: 12,
  },
  linkCard: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 16,
  },
  tituloSecao: {
    color: '#172B4D',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 14,
  },
  gradeAtalhos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 26,
  },
  cardAtalho: {
    width: '48%',
    minHeight: 128,
    backgroundColor: '#FFFFFF',
    borderColor: '#E4EAF3',
    borderWidth: 1,
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
  },
  iconeAtalho: {
    color: '#2457C5',
    fontSize: 23,
    fontWeight: '700',
    marginBottom: 9,
  },
  tituloAtalho: {
    color: '#172B4D',
    fontSize: 16,
    fontWeight: '700',
  },
  descricaoAtalho: {
    color: '#63728A',
    fontSize: 13,
    marginTop: 5,
  },
  cardPrioridade: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#E4EAF3',
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  indicadorPrioridade: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F2A23A',
    marginRight: 13,
  },
  indicadorAzul: {
    backgroundColor: '#2457C5',
  },
  textoPrioridade: {
    flex: 1,
  },
  tituloPrioridade: {
    color: '#172B4D',
    fontSize: 15,
    fontWeight: '700',
  },
  seta: {
    color: '#2457C5',
    fontSize: 22,
    marginLeft: 10,
  },
  telaSimples: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 24,
  },
  mensagem: {
    fontSize: 26,
    textAlign: 'center',
  },
});
