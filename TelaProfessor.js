
import { Pressable, StyleSheet, Text, View } from 'react-native';
import CalendarioProfessor from './CalendarioProfessor';

export default function TelaProfessor({ nome, professorId, onSair, onAbrirAula }) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        Bem-vindo(a), {nome}
      </Text>

      <Pressable
        accessibilityRole="button"
        style={styles.button}
        onPress={onSair}
      >
        <Text style={styles.buttonText}>Sair</Text>
      </Pressable>

      <CalendarioProfessor professorId={professorId} onAbrirAula={onAbrirAula} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  message: {
    fontSize: 22,
    textAlign: 'center',
    marginVertical: 12,
  },
  button: {
    alignSelf: 'center',
    backgroundColor: '#2457C5',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
    marginBottom: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
