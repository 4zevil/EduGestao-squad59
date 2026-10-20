import { StyleSheet, Text, View } from 'react-native';

// Tela provisória compartilhada pelas áreas D.I e G.U.E.
export default function TelaAdministrativa({ route }) {
  const nome = route.params?.nome ?? 'Administrador';

  return (
    <View style={styles.container}>
      <Text style={styles.message}>Bem-vindo(a), {nome}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 24,
  },
  message: {
    fontSize: 26,
    textAlign: 'center',
  },
});
