
import React, { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import pedidosPrefeitura from '../../data/pedidosPrefeituraDI.json';

function formatarData(data) {
  if (!data) return 'Não informada';

  const partes = data.split('-');

  if (partes.length !== 3) return data;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export default function PortariasDI({ navigation }) {
  const [pesquisa, setPesquisa] = useState('');

  const pedidosFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    const pedidos = [...pedidosPrefeitura].sort((a, b) =>
      b.dataSolicitacao.localeCompare(a.dataSolicitacao)
    );

    if (!termo) return pedidos;

    return pedidos.filter((pedido) => {
      const conteudo = [
        pedido.id,
        pedido.municipio,
        pedido.uf,
        pedido.assunto,
        pedido.nomeEscolaProposta,
        pedido.textoPrefeitura,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return conteudo.includes(termo);
    });
  }, [pesquisa]);

  function abrirPedido(pedido) {
    navigation.navigate('DetalhePortariaDI', {
      pedidoId: pedido.id,
    });
  }

  function renderizarPedido({ item }) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir solicitação ${item.id}`}
        onPress={() => abrirPedido(item)}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressionado,
        ]}
      >
        <View style={styles.cardCabecalho}>
          <View style={styles.iconeCard}>
            <Ionicons
              name="document-text-outline"
              size={23}
              color="#5877A5"
            />
          </View>

          <View style={styles.cardIdentificacao}>
            <Text style={styles.codigo}>{item.id}</Text>
            <Text style={styles.nomeEscola}>
              {item.nomeEscolaProposta}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={19}
            color="#9AA8B9"
          />
        </View>

        <Text style={styles.assunto}>{item.assunto}</Text>

        <View style={styles.localizacao}>
          <Ionicons
            name="location-outline"
            size={15}
            color="#8797AA"
          />
          <Text style={styles.municipio}>
            {item.municipio}/{item.uf}
          </Text>
        </View>

        <View style={styles.cardRodape}>
          <View style={styles.status}>
            <Ionicons
              name="time-outline"
              size={14}
              color="#9B7520"
            />
            <Text style={styles.statusTexto}>
              Aguardando portaria
            </Text>
          </View>

          <Text style={styles.data}>
            {formatarData(item.dataSolicitacao)}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView
      style={styles.tela}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <View style={styles.cabecalho}>
        <View style={styles.cabecalhoTextos}>
          <Text style={styles.titulo}>Portarias</Text>
          <Text style={styles.subtitulo}>
            Solicitações recebidas das prefeituras
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar ao painel DI"
          onPress={() => navigation.goBack()}
          style={styles.botaoVoltar}
        >
          <Ionicons
            name="arrow-back"
            size={21}
            color="#456186"
          />
        </Pressable>
      </View>

      <View style={styles.pesquisa}>
        <Ionicons
          name="search-outline"
          size={21}
          color="#8998A9"
        />

        <TextInput
          style={styles.campoPesquisa}
          accessibilityLabel="Pesquisar pedidos da prefeitura"
          placeholder="Pesquisar escola, município ou pedido"
          placeholderTextColor="#97A2B1"
          value={pesquisa}
          onChangeText={setPesquisa}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />

        {pesquisa.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpar pesquisa"
            onPress={() => setPesquisa('')}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color="#9AA8B9"
            />
          </Pressable>
        )}
      </View>

      <View style={styles.resumo}>
        <Text style={styles.contagem}>
          {pedidosFiltrados.length}{' '}
          {pedidosFiltrados.length === 1
            ? 'pedido encontrado'
            : 'pedidos encontrados'}
        </Text>

        <Text style={styles.ordenacao}>
          Mais recentes primeiro
        </Text>
      </View>

      <FlatList
        data={pedidosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderizarPedido}
        style={styles.lista}
        contentContainerStyle={styles.conteudoLista}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Ionicons
              name="search-outline"
              size={32}
              color="#8E9DB2"
            />

            <Text style={styles.vazioTitulo}>
              Nenhum pedido encontrado
            </Text>

            <Text style={styles.vazioDescricao}>
              Tente pesquisar outro nome ou município.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F6F8FC',
  },

  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 19,
  },

  cabecalhoTextos: {
    flex: 1,
    paddingRight: 12,
  },

  titulo: {
    fontSize: 25,
    fontWeight: '800',
    color: '#1A2B43',
  },

  subtitulo: {
    fontSize: 13,
    color: '#8290A2',
    marginTop: 4,
  },

  botaoVoltar: {
    width: 41,
    height: 41,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E9EEF5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pesquisa: {
    height: 51,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DEE6F0',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  campoPesquisa: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#1C304A',
  },

  resumo: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  contagem: {
    color: '#4C607B',
    fontSize: 13,
    fontWeight: '700',
  },

  ordenacao: {
    color: '#96A2B2',
    fontSize: 11,
  },

  lista: {
    flex: 1,
  },

  conteudoLista: {
    paddingHorizontal: 20,
    paddingBottom: 26,
    flexGrow: 1,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E9F1',
    borderRadius: 16,
    padding: 15,
    marginBottom: 11,
    elevation: 1,
  },

  cardPressionado: {
    backgroundColor: '#EFF4FC',
  },

  cardCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  iconeCard: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#EEF3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardIdentificacao: {
    flex: 1,
  },

  codigo: {
    fontSize: 11,
    color: '#7E90A8',
    marginBottom: 4,
    fontWeight: '700',
  },

  nomeEscola: {
    color: '#243550',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },

  assunto: {
    color: '#50637E',
    fontSize: 13,
    marginTop: 12,
    lineHeight: 19,
  },

  localizacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
  },

  municipio: {
    fontSize: 12,
    color: '#7E8C9E',
  },

  cardRodape: {
    borderTopWidth: 1,
    borderTopColor: '#F0F3F8',
    marginTop: 14,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFF3D6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
  },

  statusTexto: {
    fontSize: 11,
    color: '#9B7520',
    fontWeight: '700',
  },

  data: {
    fontSize: 11,
    color: '#8997A9',
  },

  vazio: {
    alignItems: 'center',
    paddingTop: 65,
    paddingHorizontal: 22,
  },

  vazioTitulo: {
    fontSize: 16,
    fontWeight: '800',
    color: '#263A55',
    marginTop: 12,
  },

  vazioDescricao: {
    fontSize: 13,
    color: '#788AA0',
    textAlign: 'center',
    marginTop: 7,
  },
});
