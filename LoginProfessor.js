
import { StyleSheet, Text, View } from 'react-native';

// Define a tela de login do professor e a exporta para o App.js.
export default function LoginProfessor() {
  return (
    <View style={styles.container}>
      {/* Título da tela. */}
      <Text style={styles.title}>Login do Professor</Text>

      {/* Texto provisório enquanto o login não é implementado. */}
      <Text style={styles.subtitle}>
        Tela provisória de acesso do professor.
      </Text>
    </View>
  );
}

// Define os estilos visuais da tela.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
});
