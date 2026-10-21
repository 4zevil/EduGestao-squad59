import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function TelaProfessor({ nome, onSair }) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>Bem-vindo(a), {nome}</Text>
      <Pressable accessibilityRole="button" style={styles.button} onPress={onSair}>
        <Text style={styles.buttonText}>Sair</Text>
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
  },
  button: {
    backgroundColor: '#2457C5',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 10,
    marginTop: 28,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
