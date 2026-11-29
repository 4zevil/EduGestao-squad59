
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Apenas 3 atalhos no painel D.I.
const atalhos = [
  {
    id: 'pedidos',
    titulo: 'Pedidos de escolas',
    descricao: 'Portarias e projetos de novas escolas enviados pelo G.U.E.',
    icone: 'business-outline',
  },
  {
    id: 'mudancas',
    titulo: 'Mudanças acadêmicas',
    descricao: 'Solicitações de edição de escolas e turmas enviadas pelo G.U.E.',
    icone: 'git-compare-outline',
  },
  {
    id: 'portarias',
    titulo: 'Portarias',
    descricao: 'Consultar e emitir portarias da Diretoria de Inspeção.',
    icone: 'document-text-outline',
  },
];

export default function TelaDI({ route, navigation }) {
  const nome = route.params?.nome ?? 'Administrador';

  function navegar(id) {
    if (id === 'pedidos') {
      navigation.navigate('PedidosEscolasDI');
    } else if (id === 'mudancas') {
      navigation.navigate('MudancasAcademicasDI');
    } else if (id === 'portarias') {
      navigation.navigate('PortariasDI');
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.identificacao}>
        DIRETORIA DE INSPEÇÃO
      </Text>

      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>
          Visão geral da rede
        </Text>

        <Text style={styles.subtitulo}>
          Monitore unidades, mudanças acadêmicas e portarias
          em um só lugar.
        </Text>

        <Text style={styles.boasVindas}>
          Olá, {nome} · D.I
        </Text>
      </View>

      <Text style={styles.tituloSecao}>
        Acessos principais
      </Text>

      <View style={styles.gradeAtalhos}>
        {atalhos.map((atalho) => (
          <Pressable
            key={atalho.id}
            accessibilityRole="button"
            accessibilityLabel={atalho.titulo}
            style={({ pressed }) => [
              styles.cardAtalho,
              pressed && styles.cardPressionado,
            ]}
            onPress={() => navegar(atalho.id)}
          >
            <View style={styles.iconeAtalho}>
              <Ionicons name={atalho.icone} size={24} color="#2457C5" />
            </View>

            <View style={styles.textosAtalho}>
              <Text style={styles.tituloAtalho}>
                {atalho.titulo}
              </Text>

              <Text style={styles.descricaoAtalho}>
                {atalho.descricao}
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#A0ACBA" />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 36,
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
  },
  identificacao: {
    color: '#2457C5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 20,
  },
  cabecalho: {
    marginBottom: 28,
  },
  titulo: {
    color: '#172B4D',
    fontSize: 32,
    fontWeight: '400',
    marginBottom: 8,
  },
  subtitulo: {
    color: '#667A98',
    fontSize: 16,
    lineHeight: 23,
    maxWidth: 520,
  },
  boasVindas: {
    color: '#7A8CA8',
    fontSize: 12,
    marginTop: 12,
  },
  tituloSecao: {
    color: '#1B2D49',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  gradeAtalhos: {
    gap: 12,
    marginBottom: 30,
  },
  cardAtalho: {
    minHeight: 88,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E1E8F1',
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#19365C',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardPressionado: {
    opacity: 0.75,
  },
  iconeAtalho: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  textoIcone: {
    color: '#2457C5',
    fontSize: 24,
    fontWeight: '700',
  },
  textosAtalho: {
    flex: 1,
  },
  tituloAtalho: {
    color: '#263B59',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  descricaoAtalho: {
    color: '#71829D',
    fontSize: 12,
  },
  seta: {
    color: '#8A9AB1',
    fontSize: 28,
    marginLeft: 8,
  },
});

