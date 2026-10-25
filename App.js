
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Pressable } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginProfessor from './LoginProfessor';
import TelaProfessor from './TelaProfessor';
import LoginAdm from './LoginAdm';
import TelaAdministrativa from './TelaAdministrativa';

// Cria o navegador que gerencia as telas do aplicativo.
const Stack = createNativeStackNavigator();

// Tela inicial com as opções de acesso.
function TelaInicial({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Bem-vindo à sua rede de ensino
      </Text>

      <Text style={styles.subtitle}>
        Como gostaria de entrar?
      </Text>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('LoginProfessor')}
      >
        <Text style={styles.buttonText}>
          Entrar como professor
        </Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('LoginAdm')}
      >
        <Text style={styles.buttonText}>
          Entrar como administrador
        </Text>
      </Pressable>

      <StatusBar style="auto" />
    </View>
  );
}

export default function App() {
// Armazena os dados do professor autenticado.
  const [professorAutenticado, setProfessorAutenticado] = useState(null);

  // Conecta o login do professor à tela de professor.
  function LoginProfessorScreen({ navigation }) {
    return (
      
  <LoginProfessor
    onEntrar={(professor) => {
      // Guarda o objeto completo do professor autenticado.
      setProfessorAutenticado(professor);
      navigation.replace('TelaProfessor');
    }}
  />

    );
  }

  // Permite ao professor sair e retornar ao login.
  function TelaProfessorScreen({ navigation }) {
    return (
      <TelaProfessor
        nome={professorAutenticado?.nome}
        codigoProfessor={professorAutenticado?.codigo}
        onSair={() => {
          setProfessorAutenticado(null);
          navigation.replace('LoginProfessor');
        }}
      />
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Inicio">
        <Stack.Screen
          name="Inicio"
          component={TelaInicial}
          options={{ title: 'EduGestao' }}
        />

        <Stack.Screen
          name="LoginProfessor"
          component={LoginProfessorScreen}
          options={{ title: 'Login do Professor' }}
        />

        <Stack.Screen
          name="TelaProfessor"
          component={TelaProfessorScreen}
          options={{ title: 'Área do Professor' }}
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

// Estilos da tela inicial.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 17,
    textAlign: 'center',
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#2457C5',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
