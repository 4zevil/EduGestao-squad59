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
  TextInput,
  View,
} from 'react-native';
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
  const { escola, portaria } = pedido;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir pedido de ${escola.nome}, status ${CATEGORIAS_DI.find((item) => item.id === pedido.status)?.singular}`}
      onPress={onAbrir}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressionado]}
    >
      <View style={styles.cardPrincipal}>
        <View style={styles.iconeEscola}>
          <Ionicons name="business-outline" size={24} color="#5877A5" />
        </View>

        <View style={styles.cardInfo}>
          <Text style={styles.nomeEscola} numberOfLines={2}>{escola.nome}</Text>
          <View style={styles.linhaLocal}>
            <Ionicons name="location-outline" size={13} color="#8692A2" />
            <Text style={styles.local} numberOfLines={1}>
              {escola.municipio}/{escola.uf} · {escola.bairro}
            </Text>
          </View>
          <Text style={styles.identificador} numberOfLines={1}>
            {portaria.numero} · INEP {escola.codigoInep}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#A0ACBA" />
      </View>

      <View style={styles.cardRodape}>
        <StatusPedidoDI status={pedido.status} pequeno />
        <Text style={styles.atualizacao}>
          Atualizado em {formatarDataDI(pedido.atualizadoEm)}
        </Text>
      </View>
    </Pressable>
  );
}

export default function PedidosEscolasDI({ navigation }) {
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
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.cabecalho}>
        <View style={styles.titulosCabecalho}>
          <Text style={styles.titulo}>Pedidos de escolas</Text>
          <Text style={styles.subtitulo}>Encaminhados pelo D.I.</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para a área do D.I."
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={21} color="#456186" />
        </Pressable>
      </View>

      <View style={styles.pesquisa}>
        <Ionicons name="search-outline" size={21} color="#8998A9" />
        <TextInput
          accessibilityLabel="Pesquisar escola, município, portaria ou INEP"
          style={styles.campoPesquisa}
          value={pesquisa}
          onChangeText={setPesquisa}
          placeholder="Escola, município, portaria ou INEP"
          placeholderTextColor="#97A2B1"
          autoCapitalize="none"
          returnKeyType="search"
          autoCorrect={false}
        />
        {pesquisa.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpar pesquisa"
            style={styles.botaoLimpar}
            onPress={() => setPesquisa('')}
          >
            <Ionicons name="close-circle" size={20} color="#9AA8B9" />
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.rolagemFiltros}
        contentContainerStyle={styles.filtros}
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
              style={[
                styles.filtro,
                { backgroundColor: ativa ? '#2D5DA7' : categoria.fundo },
              ]}
            >
              <View style={[styles.pontoFiltro, { backgroundColor: ativa ? '#fff' : categoria.cor }]} />
              <Text style={[styles.textoFiltro, { color: ativa ? '#fff' : categoria.cor }]}>
                {categoria.titulo}
              </Text>
              <Text style={[styles.contagemFiltro, { color: ativa ? '#fff' : categoria.cor }]}>
                {quantidade}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.linhaResumo}>
        <Text style={styles.contagem}>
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
            <Text style={styles.limparFiltros}>Limpar filtros</Text>
          </Pressable>
        ) : (
          <Text style={styles.ordenacao}>Mais recentes primeiro</Text>
        )}
      </View>

      <FlatList
        style={styles.lista}
        data={filtrados}
        keyExtractor={(pedido) => pedido.id}
        renderItem={({ item }) => (
          <CardPedido
            pedido={item}
            onAbrir={() => navigation.navigate('DetalhePedidoEscolaDI', { pedidoId: item.id })}
          />
        )}
        contentContainerStyle={styles.conteudoLista}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Ionicons name="search-outline" size={30} color="#8E9DB2" />
            <Text style={styles.vazioTitulo}>Nenhum pedido encontrado</Text>
            <Text style={styles.vazioTexto}>Tente outro nome ou altere o filtro selecionado.</Text>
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
