
import { StatusBar } from 'expo-status-bar'; // Controla a aparência da barra de status do celular.
import { StyleSheet, Text, View, Pressable } from 'react-native'; // Importa os componentes usados na interface.

export default function App() {
  return (
    <View style={styles.container}>
      {/* Exibe a mensagem principal de boas-vindas. */}
      <Text style={styles.title}>Bem-vindo à sua rede de ensino</Text>

      {/* Explica ao usuário o que ele deve fazer. */}
      <Text style={styles.subtitle}>Como gostaria de entrar?</Text>

      {/* Botão de acesso à área do professor. */}
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Entrar como professor</Text>
      </Pressable>

      {/* Botão de acesso à área administrativa. */}
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Entrar como administrador</Text>
      </Pressable>

      {/* Mantém a barra de status com aparência automática. */}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  // Organiza os elementos no centro da tela.
  container: {
    flex: 1, // Ocupa todo o espaço disponível.
    backgroundColor: '#fff', // Define o fundo branco.
    alignItems: 'center', // Centraliza os elementos horizontalmente.
    justifyContent: 'center', // Centraliza os elementos verticalmente.
    padding: 24, // Cria espaço entre o conteúdo e as bordas.
  },

  // Estilo do título de boas-vindas.
  title: {
    fontSize: 26, // Define o tamanho do texto.
    fontWeight: 'bold', // Deixa o título em negrito.
    textAlign: 'center', // Centraliza o texto.
    marginBottom: 12, // Cria espaço abaixo do título.
  },

  // Estilo da instrução abaixo do título.
  subtitle: {
    fontSize: 17, // Define o tamanho do subtítulo.
    marginBottom: 32, // Afasta os botões do texto.
    textAlign: 'center', // Centraliza o subtítulo.
  },

  // Estilo compartilhado pelos dois botões.
  button: {
    backgroundColor: '#2457C5', // Define o fundo azul.
    paddingVertical: 16, // Adiciona espaço vertical dentro do botão.
    paddingHorizontal: 20, // Adiciona espaço horizontal dentro do botão.
    borderRadius: 10, // Arredonda os cantos.
    width: '100%', // Faz o botão ocupar a largura disponível.
    alignItems: 'center', // Centraliza o texto do botão.
    marginBottom: 16, // Separa um botão do outro.
  },

  // Estilo do texto dos botões.
  buttonText: {
    color: '#fff', // Define o texto branco.
    fontSize: 16, // Define o tamanho da fonte.
    fontWeight: 'bold', // Destaca o texto.
  },
});
