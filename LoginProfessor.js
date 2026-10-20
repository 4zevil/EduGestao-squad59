import { StyleSheet, Text, View } from 'react-native';

export default function LoginProfessor() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login do Professor</Text>

      <Text style={styles.subtitle}>
        Tela provisória de acesso do professor.
      </Text>
    </View>
  );
}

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
