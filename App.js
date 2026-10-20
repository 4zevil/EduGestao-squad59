
import { StatusBar } from 'expo-status-bar'; // Controla a aparência da barra de status.
import { StyleSheet, Text, View, Pressable } from 'react-native'; // Importa os componentes visuais.

import { NavigationContainer } from '@react-navigation/native'; // Gerencia a navegação do aplicativo.
import { createNativeStackNavigator } from '@react-navigation/native-stack'; // Cria uma pilha de telas.

import LoginProfessor from './LoginProfessor'; // Importa a tela de login do professor.
import LoginAdm from './LoginAdm'; // Importa a tela de login dos admnistradores
import TelaAdministrativa from './TelaAdministrativa';

// Cria o navegador que organizará as telas do aplicativo.
const Stack = createNativeStackNavigator();

// Define a tela inicial com as opções de acesso.
function TelaInicial({ navigation }) {
  return (
    <View style={styles.container}>
      {/* Mensagem principal de boas-vindas. */}
      <Text style={styles.title}>Bem-vindo à sua rede de ensino</Text>

      {/* Pergunta ao usuário como deseja entrar. */}
      <Text style={styles.subtitle}>Como gostaria de entrar?</Text>

      {/* Abre a tela de login do professor. */}
      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('LoginProfessor')}
      >
        <Text style={styles.buttonText}>Entrar como professor</Text>
      </Pressable>

      {/* O acesso do administrador será conectado depois. */}
      <Pressable style={styles.button} 
       onPress={() => navigation.navigate('LoginAdm')}>
        <Text style={styles.buttonText}>Entrar como administrador</Text>
      </Pressable>

      <StatusBar style="auto" />
    </View>
  );
}

// Define a estrutura principal do aplicativo.
export default function App() {
  return (
    <NavigationContainer>
      {/* Registra as telas que o aplicativo pode abrir. */}
      <Stack.Navigator initialRouteName="Inicio">
        <Stack.Screen
          name="Inicio"
          component={TelaInicial}
          options={{ title: 'EduGestao' }}
        />

        <Stack.Screen
          name="LoginProfessor"
          component={LoginProfessor}
          options={{ title: 'Login do Professor' }}
        />

        <Stack.Screen
          name="LoginAdm"
          component={LoginAdm}
          options={{ title: 'Login do Administrador' }}
        />
        <Stack.Screen
          name="DI"
          component={TelaAdministrativa}
          options={{ title: 'D.I' }}
        />
        <Stack.Screen
          name="GUE"
          component={TelaAdministrativa}
          options={{ title: 'G.U.E' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Reúne os estilos usados na tela inicial.
const styles = StyleSheet.create({
  container: {
    flex: 1, // Ocupa a tela inteira.
    backgroundColor: '#fff', // Define o fundo branco.
    alignItems: 'center', // Centraliza os elementos horizontalmente.
    justifyContent: 'center', // Centraliza os elementos verticalmente.
    padding: 24, // Mantém o conteúdo afastado das bordas.
  },
  title: {
    fontSize: 26, // Define o tamanho do título.
    fontWeight: 'bold', // Destaca o título.
    textAlign: 'center', // Centraliza o texto.
    marginBottom: 12, // Cria espaço abaixo do título.
  },
  subtitle: {
    fontSize: 17, // Define o tamanho do subtítulo.
    textAlign: 'center', // Centraliza o texto.
    marginBottom: 32, // Afasta os botões do texto.
  },
  button: {
    backgroundColor: '#2457C5', // Define o fundo azul dos botões.
    paddingVertical: 16, // Adiciona espaço vertical interno.
    paddingHorizontal: 20, // Adiciona espaço horizontal interno.
    borderRadius: 10, // Arredonda os cantos.
    width: '100%', // Ocupa a largura disponível.
    alignItems: 'center', // Centraliza o texto do botão.
    marginBottom: 16, // Separa os botões.
  },
  buttonText: {
    color: '#fff', // Define o texto branco.
    fontSize: 16, // Define o tamanho da fonte.
    fontWeight: 'bold', // Destaca o texto.
  },
});
