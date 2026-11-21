import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import pedidos from '../../data/pedidosPrefeituraDI.json';
import { formatarDataPrefeituraDI } from '../../utils/pedidosPrefeituraDI';

// Tela provisória: por enquanto apenas exibe o pedido enviado pela prefeitura.
export default function PedidoPrefeituraDI({ route, navigation }) {
  const pedido = pedidos.find((item) => item.id === route.params?.pedidoId);

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.cabecalho}>
        <View style={styles.titulosCabecalho}>
          <Text style={styles.titulo}>Pedido da prefeitura</Text>
          <Text style={styles.subtitulo}>{pedido ? pedido.id : 'Pedido não encontrado'}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para os pedidos da prefeitura"
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={21} color="#456186" />
        </Pressable>
      </View>

      {!pedido ? (
        <View style={styles.vazio}>
          <Ionicons name="alert-circle-outline" size={30} color="#8E9DB2" />
          <Text style={styles.vazioTitulo}>Pedido não encontrado</Text>
          <Text style={styles.vazioTexto}>Volte à lista e selecione outro pedido.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.rotulo}>ESCOLA PROPOSTA</Text>
            <Text style={styles.nomeEscola}>{pedido.nomeEscolaProposta}</Text>

            <View style={styles.linhaInfo}>
              <Ionicons name="location-outline" size={15} color="#8692A2" />
              <Text style={styles.textoInfo}>Prefeitura de {pedido.municipio}/{pedido.uf}</Text>
            </View>
            <View style={styles.linhaInfo}>
              <Ionicons name="calendar-outline" size={15} color="#8692A2" />
              <Text style={styles.textoInfo}>
                Recebido em {formatarDataPrefeituraDI(pedido.dataSolicitacao)}
              </Text>
            </View>
            <View style={styles.linhaInfo}>
              <Ionicons name="folder-outline" size={15} color="#8692A2" />
              <Text style={styles.textoInfo}>{pedido.assunto}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.rotulo}>TEXTO DA PREFEITURA</Text>
            <Text style={styles.textoPrefeitura}>{pedido.textoPrefeitura}</Text>
          </View>

          <View style={styles.aviso}>
            <Ionicons name="construct-outline" size={16} color="#946200" />
            <Text style={styles.textoAviso}>
              A redação da portaria será disponibilizada nesta tela em breve.
            </Text>
          </View>
        </ScrollView>
      )}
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
  conteudo: { paddingHorizontal: 20, paddingBottom: 26, gap: 12 },
  card: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E3E9F1',
    borderRadius: 16, padding: 16,
  },
  rotulo: { color: '#8291A8', fontSize: 10, fontWeight: '800', letterSpacing: 0.8, marginBottom: 8 },
  nomeEscola: { color: '#243550', fontSize: 18, fontWeight: '800', lineHeight: 24, marginBottom: 8 },
  linhaInfo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  textoInfo: { flex: 1, color: '#5E6E84', fontSize: 13 },
  textoPrefeitura: { color: '#2D3F58', fontSize: 14, lineHeight: 22 },
  aviso: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFF3CE', borderRadius: 12, padding: 12,
  },
  textoAviso: { flex: 1, color: '#7A5200', fontSize: 12, lineHeight: 17 },
  vazio: { alignItems: 'center', paddingTop: 65, paddingHorizontal: 22 },
  vazioTitulo: { color: '#263A55', fontSize: 16, fontWeight: '800', marginTop: 12 },
  vazioTexto: { color: '#788AA0', fontSize: 13, textAlign: 'center', marginTop: 7, lineHeight: 19 },
});
