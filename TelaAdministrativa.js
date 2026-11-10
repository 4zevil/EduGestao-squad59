import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import pedidosEscolas from './data/pedidosEscolasDI.json';

export default function TelaAdministrativa({ navigation, route }) {
  const nome = route?.params?.nome ?? 'Administrador';
  const setorDI = route?.name === 'DI';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Text style={styles.saudacao}>Bem-vindo(a), {nome}</Text>
      <Text style={styles.subtitulo}>
        {setorDI ? 'Área de administração do D.I.' : 'Área de administração do G.U.E.'}
      </Text>

      {setorDI && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir pedidos de escolas do D.I."
          style={styles.card}
          onPress={() => navigation.navigate('PedidosEscolasDI')}
        >
          <View style={styles.cardCabecalho}>
            <Text style={styles.cardTitulo}>Pedidos de escolas</Text>
            <Text style={styles.cardSeta}>›</Text>
          </View>
          <Text style={styles.cardDescricao}>
            Portarias, projetos de escolas e decisões recebidas pelo D.I.
          </Text>
          <Text style={styles.cardNumero}>
            {pedidosEscolas.length} pedidos registrados
          </Text>
        </Pressable>
      )}

      <Pressable
        accessibilityRole="button"
        style={styles.sair}
        onPress={() => navigation.replace('LoginProfessor')}
      >
        <Text style={styles.textoSair}>Sair da área administrativa</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F5F9' },
  conteudo: { padding: 24, paddingTop: 32 },
  saudacao: { fontSize: 25, fontWeight: 'bold', color: '#1D3558', marginBottom: 8 },
  subtitulo: { color: '#566781', fontSize: 16, marginBottom: 28 },
  card: { padding: 20, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#E1E7F0' },
  cardCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitulo: { fontSize: 19, fontWeight: 'bold', color: '#2457C5' },
  cardSeta: { fontSize: 28, color: '#2457C5' },
  cardDescricao: { marginTop: 8, color: '#586B82', fontSize: 14, lineHeight: 21 },
  cardNumero: { marginTop: 16, color: '#1D3558', fontWeight: 'bold', fontSize: 13 },
  sair: { marginTop: 26, padding: 14, alignItems: 'center' },
  textoSair: { fontSize: 15, fontWeight: 'bold', color: '#2457C5' },
});
