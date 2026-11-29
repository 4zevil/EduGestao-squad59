import { useVisual } from '../../components/common/Preferencias';
import React, { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CampoPesquisa } from '../../components/common/Campos';
import { SafeAreaView } from 'react-native-safe-area-context';

import pedidosJSON from '../../data/pedidosPrefeituraDI.json';
import {
  filtrarPedidosPrefeituraDI,
  formatarDataPrefeituraDI,
  ordenarPedidosPrefeituraDI,
} from '../../utils/pedidosPrefeituraDI';

const pedidos = ordenarPedidosPrefeituraDI(pedidosJSON);

function CardPedido({ pedido, onAbrir }) {
  const { visual, cor: corVisual } = useVisual();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir pedido ${pedido.id} da prefeitura de ${pedido.municipio}`}
      onPress={onAbrir}
      style={visual(({ pressed }) => [styles.card, pressed && styles.cardPressionado])}
    >
      <View style={visual(styles.cardPrincipal)}>
        <View style={visual(styles.iconePedido)}>
          <Ionicons name="document-text-outline" size={23} color={corVisual("#5877A5")} />
        </View>

        <View style={visual(styles.cardInfo)}>
          <Text style={visual(styles.codigo)}>{pedido.id}</Text>
          <Text style={visual(styles.nomeEscola)} numberOfLines={2}>
            {pedido.nomeEscolaProposta}
          </Text>
          <View style={visual(styles.linhaLocal)}>
            <Ionicons name="location-outline" size={13} color={corVisual("#8692A2")} />
            <Text style={visual(styles.local)} numberOfLines={1}>
              Prefeitura de {pedido.municipio}/{pedido.uf}
            </Text>
          </View>
        </View>

        <Ionicons name="chevron-forward" size={18} color={corVisual("#A0ACBA")} />
      </View>

      <Text style={visual(styles.resumoTexto)} numberOfLines={2}>
        {pedido.textoPrefeitura}
      </Text>

      <View style={visual(styles.cardRodape)}>
        <View style={visual(styles.status)}>
          <Ionicons name="time-outline" size={13} color={corVisual("#946200")} />
          <Text style={visual(styles.statusTexto)}>Aguardando portaria</Text>
        </View>
        <Text style={visual(styles.data)}>
          Recebido em {formatarDataPrefeituraDI(pedido.dataSolicitacao)}
        </Text>
      </View>
    </Pressable>
  );
}

export default function PedidosPrefeituraDI({ navigation }) {
  const { visual, cor: corVisual } = useVisual();
  const [pesquisa, setPesquisa] = useState('');

  const filtrados = useMemo(
    () => filtrarPedidosPrefeituraDI(pedidos, pesquisa),
    [pesquisa],
  );

  return (
    <SafeAreaView style={visual(styles.tela)} edges={['bottom']}>
      <StatusBar style={visual("dark")} />


      <CampoPesquisa value={pesquisa} onChangeText={setPesquisa} placeholder="Escola, município ou código do pedido" style={visual({ marginHorizontal: 20 })} />

      <View style={visual(styles.linhaResumo)}>
        <Text style={visual(styles.contagem)}>
          {filtrados.length} {filtrados.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'}
        </Text>
        <Text style={visual(styles.ordenacao)}>Mais recentes primeiro</Text>
      </View>

      <FlatList
        style={visual(styles.lista)}
        data={filtrados}
        keyExtractor={(pedido) => pedido.id}
        renderItem={({ item }) => (
          <CardPedido
            pedido={item}
            onAbrir={() => navigation.navigate('PedidoPrefeituraDI', { pedidoId: item.id })}
          />
        )}
        contentContainerStyle={visual(styles.conteudoLista)}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={visual(styles.vazio)}>
            <Ionicons name="search-outline" size={30} color={corVisual("#8E9DB2")} />
            <Text style={visual(styles.vazioTitulo)}>Nenhum pedido encontrado</Text>
            <Text style={visual(styles.vazioTexto)}>Tente pesquisar por outra escola ou município.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F6F8FC' },
  cabecalho: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 15, paddingBottom: 19,
  },
  titulosCabecalho: { flex: 1, paddingRight: 12 },
  titulo: { fontSize: 25, fontWeight: '800', color: '#1A2B43', letterSpacing: -0.5 },
  subtitulo: { fontSize: 13, color: '#8290A2', marginTop: 3 },
  botaoVoltar: {
    width: 41, height: 41, borderRadius: 13, borderWidth: 1, borderColor: '#E9EEF5',
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },
  pesquisa: {
    height: 51, borderRadius: 14, borderWidth: 1, borderColor: '#DEE6F0',
    backgroundColor: '#fff', marginHorizontal: 20, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  campoPesquisa: { fontSize: 14, color: '#1C304A', flex: 1, height: '100%', paddingVertical: 0 },
  botaoLimpar: { padding: 5 },
  linhaResumo: {
    paddingHorizontal: 20, paddingTop: 19, paddingBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8,
  },
  contagem: { color: '#4C607B', fontSize: 13, fontWeight: '700' },
  ordenacao: { color: '#96A2B2', fontSize: 11 },
  lista: { flex: 1 },
  conteudoLista: { paddingHorizontal: 20, paddingBottom: 26, flexGrow: 1 },
  card: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E3E9F1',
    borderRadius: 16, padding: 13, marginBottom: 10,
    shadowColor: '#25476E', shadowOpacity: 0.035, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  cardPressionado: { backgroundColor: '#EFF4FC' },
  cardPrincipal: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  iconePedido: {
    width: 48, height: 48, borderRadius: 13, backgroundColor: '#EEF3FC',
    alignItems: 'center', justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  codigo: { color: '#2457C5', fontSize: 10.5, fontWeight: '800', letterSpacing: 0.6 },
  nomeEscola: { color: '#243550', fontSize: 14.5, fontWeight: '800', lineHeight: 19, marginTop: 2 },
  linhaLocal: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  local: { flex: 1, color: '#7E8C9E', fontSize: 11.5 },
  resumoTexto: { color: '#5E6E84', fontSize: 12, lineHeight: 17, marginTop: 10 },
  cardRodape: {
    borderTopWidth: 1, borderTopColor: '#F0F3F8', marginTop: 11, paddingTop: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
  },
  status: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFF3CE', borderRadius: 12, paddingHorizontal: 9, paddingVertical: 4,
  },
  statusTexto: { color: '#946200', fontSize: 11, fontWeight: '700' },
  data: { fontSize: 11, color: '#8997A9' },
  vazio: { alignItems: 'center', paddingTop: 65, paddingHorizontal: 22 },
  vazioTitulo: { color: '#263A55', fontSize: 16, fontWeight: '800', marginTop: 12 },
  vazioTexto: { color: '#788AA0', fontSize: 13, textAlign: 'center', marginTop: 7, lineHeight: 19 },
});
