import { useVisual } from '../../components/common/Preferencias';
import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CampoPesquisa } from '../../components/common/Campos';
import { SafeAreaView } from 'react-native-safe-area-context';

import escolas from '../../data/escolas.json';
import pedidosJSON from '../../data/pedidosEscolasDI.json';
import { carregarPedidosDI } from '../../utils/pedidosEscolasDIStorage';
import StatusPedidoDI from '../../components/StatusPedidoDI';
import {
  CATEGORIAS_DI,
  filtrarPedidosEscolasDI,
  formatarDataDI,
  montarPedidosEscolasDI,
} from '../../utils/pedidosEscolasDI';

const pedidosIniciais = montarPedidosEscolasDI(escolas, pedidosJSON);

function CardPedido({ pedido, onAbrir }) {
  const { visual, cor: corVisual } = useVisual();
  const { escola, portaria } = pedido;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir pedido de ${escola.nome}, status ${CATEGORIAS_DI.find((item) => item.id === pedido.status)?.singular}`}
      onPress={onAbrir}
      style={visual(({ pressed }) => [styles.card, pressed && styles.cardPressionado])}
    >
      <View style={visual(styles.cardPrincipal)}>
        <View style={visual(styles.iconeEscola)}>
          <Ionicons name="business-outline" size={24} color={corVisual("#5877A5")} />
        </View>

        <View style={visual(styles.cardInfo)}>
          <Text style={visual(styles.nomeEscola)} numberOfLines={2}>{escola.nome}</Text>
          <View style={visual(styles.linhaLocal)}>
            <Ionicons name="location-outline" size={13} color={corVisual("#8692A2")} />
            <Text style={visual(styles.local)} numberOfLines={1}>
              {escola.municipio}/{escola.uf} · {escola.bairro}
            </Text>
          </View>
          <Text style={visual(styles.identificador)} numberOfLines={1}>
            {portaria.numero} · INEP {escola.codigoInep}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={corVisual("#A0ACBA")} />
      </View>

      <View style={visual(styles.cardRodape)}>
        <StatusPedidoDI status={pedido.status} pequeno />
        <Text style={visual(styles.atualizacao)}>
          Atualizado em {formatarDataDI(pedido.atualizadoEm)}
        </Text>
      </View>
    </Pressable>
  );
}

export default function PedidosEscolasDI({ navigation }) {
  const { visual, cor: corVisual } = useVisual();
  const [pesquisa, setPesquisa] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('todas');
  const [pedidos, setPedidos] = useState(pedidosIniciais);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      carregarPedidosDI(pedidosJSON).then((dados) => {
        if (ativo) setPedidos(montarPedidosEscolasDI(escolas, dados));
      });
      return () => { ativo = false; };
    }, []),
  );

  const filtrados = useMemo(
    () => filtrarPedidosEscolasDI(pedidos, pesquisa, categoriaAtiva),
    [pedidos, pesquisa, categoriaAtiva],
  );

  const contagens = useMemo(
    () => Object.fromEntries(CATEGORIAS_DI.map((categoria) => [
      categoria.id,
      pedidos.filter((pedido) => pedido.status === categoria.id).length,
    ])),
    [pedidos],
  );

  const filtrosAtivos = pesquisa.trim().length > 0 || categoriaAtiva !== 'todas';

  return (
    <SafeAreaView style={visual(styles.tela)} edges={['bottom']}>
      <StatusBar style={visual("dark")} />


      <CampoPesquisa value={pesquisa} onChangeText={setPesquisa} placeholder="Escola, município, portaria ou INEP" style={visual({ marginHorizontal: 20 })} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={visual(styles.rolagemFiltros)}
        contentContainerStyle={visual(styles.filtros)}
      >
        {[{ id: 'todas', titulo: 'Todas', cor: '#2457C5', fundo: '#E8EFFD' }, ...CATEGORIAS_DI].map((categoria) => {
          const ativa = categoriaAtiva === categoria.id;
          const quantidade = categoria.id === 'todas' ? pedidos.length : contagens[categoria.id];

          return (
            <Pressable
              key={categoria.id}
              accessibilityRole="button"
              accessibilityState={{ selected: ativa }}
              accessibilityLabel={`${categoria.titulo}, ${quantidade} pedidos`}
              onPress={() => setCategoriaAtiva(categoria.id)}
              style={visual([
                styles.filtro,
                { backgroundColor: ativa ? '#2D5DA7' : categoria.fundo },
              ])}
            >
              <View style={visual([styles.pontoFiltro, { backgroundColor: ativa ? '#fff' : categoria.cor }])} />
              <Text style={visual([styles.textoFiltro, { color: ativa ? '#fff' : categoria.cor }])}>
                {categoria.titulo}
              </Text>
              <Text style={visual([styles.contagemFiltro, { color: ativa ? '#fff' : categoria.cor }])}>
                {quantidade}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={visual(styles.linhaResumo)}>
        <Text style={visual(styles.contagem)}>
          {filtrados.length} {filtrados.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'}
        </Text>
        {filtrosAtivos ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpar todos os filtros"
            onPress={() => {
              setPesquisa('');
              setCategoriaAtiva('todas');
            }}
          >
            <Text style={visual(styles.limparFiltros)}>Limpar filtros</Text>
          </Pressable>
        ) : (
          <Text style={visual(styles.ordenacao)}>Mais recentes primeiro</Text>
        )}
      </View>

      <FlatList
        style={visual(styles.lista)}
        data={filtrados}
        keyExtractor={(pedido) => pedido.id}
        renderItem={({ item }) => (
          <CardPedido
            pedido={item}
            onAbrir={() => navigation.navigate('DetalhePedidoEscolaDI', { pedidoId: item.id })}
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
            <Text style={visual(styles.vazioTexto)}>Tente outro nome ou altere o filtro selecionado.</Text>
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
  rolagemFiltros: { flexGrow: 0, marginTop: 17 },
  filtros: { gap: 8, paddingHorizontal: 20, paddingBottom: 4 },
  filtro: {
    minHeight: 36, borderRadius: 18, paddingHorizontal: 12,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  pontoFiltro: { width: 6, height: 6, borderRadius: 3 },
  textoFiltro: { fontSize: 12, fontWeight: '700' },
  contagemFiltro: { fontSize: 11, fontWeight: '800', opacity: 0.8 },
  linhaResumo: {
    paddingHorizontal: 20, paddingTop: 19, paddingBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8,
  },
  contagem: { color: '#4C607B', fontSize: 13, fontWeight: '700' },
  ordenacao: { color: '#96A2B2', fontSize: 11 },
  limparFiltros: { color: '#2D5DA7', fontSize: 12, fontWeight: '700' },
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
  iconeEscola: {
    width: 48, height: 48, borderRadius: 13, backgroundColor: '#EEF3FC',
    alignItems: 'center', justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  nomeEscola: { color: '#243550', fontSize: 14.5, fontWeight: '800', lineHeight: 19 },
  linhaLocal: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  local: { flex: 1, color: '#7E8C9E', fontSize: 11.5 },
  identificador: { marginTop: 4, color: '#9AA5B2', fontSize: 11 },
  cardRodape: {
    borderTopWidth: 1, borderTopColor: '#F0F3F8', marginTop: 11, paddingTop: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
  },
  atualizacao: { fontSize: 11, color: '#8997A9' },
  vazio: { alignItems: 'center', paddingTop: 65, paddingHorizontal: 22 },
  vazioTitulo: { color: '#263A55', fontSize: 16, fontWeight: '800', marginTop: 12 },
  vazioTexto: { color: '#788AA0', fontSize: 13, textAlign: 'center', marginTop: 7, lineHeight: 19 },
});
