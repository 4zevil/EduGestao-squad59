import { StyleSheet, Text, View, Pressable } from 'react-native';

export default function TelaAdministrativa({ route, navigation }) {
  const nome = route.params?.nome ?? 'Administrador';

  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        Bem-vindo(a), {nome}
      </Text>

      <Text style={styles.descricao}>
        Acesse as funcionalidades administrativas.
      </Text>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('Escolas')}
      >
        <Text style={styles.buttonText}>
          Escolas existentes
        </Text>
      </Pressable>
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
    fontWeight: 'bold',
    color: '#2457C5',
  },
  descricao: {
    fontSize: 16,
    color: '#555',
    marginTop: 12,
    marginBottom: 25,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2457C5',
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});