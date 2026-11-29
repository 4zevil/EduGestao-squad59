import { useVisual } from '../../components/common/Preferencias';
import React, { useCallback, useMemo, useState } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';

import pedidosPrefeituraInicial from '../../data/pedidosPrefeituraDI.json';
import { carregarPedidosPrefeitura, carregarPortarias } from '../../utils/portariasStorage';
import { filtrarPedidosPrefeituraDI, formatarDataPrefeituraDI, ordenarPedidosPrefeituraDI } from '../../utils/pedidosPrefeituraDI';

export default function PortariasDI({ navigation }) {
  const { visual, cor: corVisual } = useVisual();
  const [pesquisa, setPesquisa] = useState('');
  const [pedidos, setPedidos] = useState(pedidosPrefeituraInicial);
  const [portarias, setPortarias] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Recarrega sempre que a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregar() {
        try {
          setCarregando(true);
          const [listaPedidos, listaPortarias] = await Promise.all([
            carregarPedidosPrefeitura(),
            carregarPortarias(),
          ]);

          if (ativo) {
            setPedidos(Array.isArray(listaPedidos) && listaPedidos.length > 0 ? listaPedidos : pedidosPrefeituraInicial);
            setPortarias(Array.isArray(listaPortarias) ? listaPortarias : []);
          }
        } catch (e) {
          console.warn('Erro ao carregar dados em PortariasDI:', e.message);
        } finally {
          if (ativo) setCarregando(false);
        }
      }

      carregar();
      return () => { ativo = false; };
    }, [])
  );

  // Mapa de portaria emitida por id do pedido da prefeitura
  const mapaPortariasPorPedido = useMemo(() => {
    const mapa = {};
    for (const portaria of portarias) {
      if (portaria.pedidoPrefeituraId) {
        mapa[portaria.pedidoPrefeituraId] = portaria;
      }
    }
    return mapa;
  }, [portarias]);

  const pedidosFiltrados = useMemo(() => {
    const ordenados = ordenarPedidosPrefeituraDI(pedidos);
    return filtrarPedidosPrefeituraDI(ordenados, pesquisa);
  }, [pedidos, pesquisa]);

  function abrirPedido(pedido) {
    navigation.navigate('DetalhePortariaDI', {
      pedidoId: pedido.id,
    });
  }

  function renderizarPedido({ item }) {
    const portariaEmitida = mapaPortariasPorPedido[item.id] || item.portariaEmitida;
    const jaEmitida = Boolean(portariaEmitida || item.status === 'portaria_emitida');

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir solicitação ${item.id}`}
        onPress={() => abrirPedido(item)}
        style={visual(({ pressed }) => [
          styles.card,
          pressed && styles.cardPressionado,
        ])}
      >
        <View style={visual(styles.cardCabecalho)}>
          <View style={visual([styles.iconeCard, jaEmitida && styles.iconeCardEmitida])}>
            <Ionicons
              name={jaEmitida ? 'shield-checkmark' : 'document-text-outline'}
              size={23}
              color={corVisual(jaEmitida ? '#166534' : '#5877A5')}
            />
          </View>

          <View style={visual(styles.cardIdentificacao)}>
            <View style={visual(styles.linhaCodigo)}>
              <Text style={visual(styles.codigo)}>{item.id}</Text>
              {jaEmitida && (
                <View style={visual(styles.miniBadge)}>
                  <Text style={visual(styles.miniBadgeTexto)}>
                    {portariaEmitida?.numero || 'Portaria Emitida'}
                  </Text>
                </View>
              )}
            </View>
            <Text style={visual(styles.nomeEscola)}>
              {item.nomeEscolaProposta}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={19}
            color={corVisual("#9AA8B9")}
          />
        </View>

        <Text style={visual(styles.assunto)}>{item.assunto}</Text>

        <View style={visual(styles.localizacao)}>
          <Ionicons
            name="location-outline"
            size={15}
            color={corVisual("#8797AA")}
          />
          <Text style={visual(styles.municipio)}>
            {item.municipio}/{item.uf}
          </Text>
        </View>

        <View style={visual(styles.cardRodape)}>
          <View style={visual([styles.status, jaEmitida ? styles.statusAprovada : styles.statusPendente])}>
            <Ionicons
              name={jaEmitida ? 'checkmark-circle-outline' : 'time-outline'}
              size={14}
              color={corVisual(jaEmitida ? '#166534' : '#9B7520')}
            />
            <Text style={visual([styles.statusTexto, jaEmitida ? styles.statusTextoAprovada : styles.statusTextoPendente])}>
              {jaEmitida ? `Portaria ${portariaEmitida?.numero || ''} salva` : 'Aguardando portaria'}
            </Text>
          </View>

          <Text style={visual(styles.data)}>
            {formatarDataPrefeituraDI(item.dataSolicitacao)}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView
      style={visual(styles.tela)}
      edges={['bottom']}
    >
      <StatusBar style={visual("dark")} />


      <CampoPesquisa value={pesquisa} onChangeText={setPesquisa} placeholder="Pesquisar escola, município ou processo..." style={visual({ marginHorizontal: 20, marginTop: 14 })} />

      <View style={visual(styles.resumo)}>
        <Text style={visual(styles.contagem)}>
          {pedidosFiltrados.length}{' '}
          {pedidosFiltrados.length === 1
            ? 'solicitação encontrada'
            : 'solicitações encontradas'}
        </Text>

        <Text style={visual(styles.ordenacao)}>
          {portarias.length} {portarias.length === 1 ? 'portaria emitida' : 'portarias emitidas'}
        </Text>
      </View>

      <FlatList
        data={pedidosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderizarPedido}
        style={visual(styles.lista)}
        contentContainerStyle={visual(styles.conteudoLista)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={visual(styles.vazio)}>
            <Ionicons
              name="search-outline"
              size={32}
              color={corVisual("#8E9DB2")}
            />

            <Text style={visual(styles.vazioTitulo)}>
              Nenhum pedido encontrado
            </Text>

            <Text style={visual(styles.vazioDescricao)}>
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
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  cabecalhoTextos: {
    flex: 1,
    paddingRight: 12,
  },

  identificacao: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2457C5',
    letterSpacing: 1.2,
    marginBottom: 2,
  },

  titulo: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A2B43',
  },

  subtitulo: {
    fontSize: 12,
    color: '#8290A2',
    marginTop: 2,
  },

  botaoVoltar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pesquisa: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DEE6F0',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  campoPesquisa: {
    flex: 1,
    height: '100%',
    fontSize: 13,
    color: '#1C304A',
  },

  resumo: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  contagem: {
    color: '#4C607B',
    fontSize: 12,
    fontWeight: '700',
  },

  ordenacao: {
    color: '#166534',
    fontSize: 11,
    fontWeight: '700',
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
    borderRadius: 14,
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
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EEF3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconeCardEmitida: {
    backgroundColor: '#DCFCE7',
  },

  cardIdentificacao: {
    flex: 1,
  },

  linhaCodigo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },

  codigo: {
    fontSize: 11,
    color: '#7E90A8',
    fontWeight: '700',
  },

  miniBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },

  miniBadgeTexto: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
  },

  nomeEscola: {
    color: '#243550',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },

  assunto: {
    color: '#50637E',
    fontSize: 12,
    marginTop: 10,
    lineHeight: 18,
  },

  localizacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },

  municipio: {
    fontSize: 12,
    color: '#7E8C9E',
  },

  cardRodape: {
    borderTopWidth: 1,
    borderTopColor: '#F0F3F8',
    marginTop: 12,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },

  statusPendente: {
    backgroundColor: '#FFF3D6',
  },

  statusAprovada: {
    backgroundColor: '#DCFCE7',
  },

  statusTexto: {
    fontSize: 11,
    fontWeight: '700',
  },

  statusTextoPendente: {
    color: '#9B7520',
  },

  statusTextoAprovada: {
    color: '#166534',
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
