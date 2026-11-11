import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function TelaAcesso({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>EduGestão</Text>
      <Text style={styles.subtitulo}>Selecione como deseja acessar</Text>

      <Pressable
        accessibilityRole="button"
        style={styles.botao}
        onPress={() => navigation.navigate('LoginProfessor')}
      >
        <Text style={styles.textoBotao}>Entrar como professor</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        style={styles.botaoSecundario}
        onPress={() => navigation.navigate('LoginAdm')}
      >
        <Text style={styles.textoBotaoSecundario}>Entrar como administrador</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F4F7FC',
  },
  titulo: {
    color: '#172B4D',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitulo: {
    color: '#63728A',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  botao: {
    backgroundColor: '#2457C5',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  botaoSecundario: {
    backgroundColor: '#FFFFFF',
    borderColor: '#2457C5',
    borderWidth: 1,
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  textoBotaoSecundario: {
    color: '#2457C5',
    fontSize: 16,
    fontWeight: '700',
  },
});
