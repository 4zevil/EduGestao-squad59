
import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import LoginProfessor from './LoginProfessor';
import TelaProfessor from './TelaProfessor';
import Placeholder from './src/screens/Placeholder';

// Cria o navegador de telas do aplicativo.
const Stack = createStackNavigator();

export default function App() {
  // Controla se o professor está autenticado.
  const [logado, setLogado] = useState(false);

  // Guarda os dados do professor autenticado.
  const [professorLogado, setProfessorLogado] = useState(null);

  // Executa após um login bem-sucedido.
  const handleEntrar = (professor) => {
    setProfessorLogado(professor);
    setLogado(true);
  };

  // Encerra a sessão e limpa os dados do professor.
  const handleSair = () => {
    setLogado(false);
    setProfessorLogado(null);
  };

  return (
    <NavigationContainer>
      {!logado ? (
        // Antes do login, apresenta a tela de autenticação.
        <LoginProfessor onEntrar={handleEntrar} />
      ) : (
        // Depois do login, apresenta a navegação do professor.
        <Stack.Navigator initialRouteName="TelaPrincipal">
          <Stack.Screen
            name="TelaPrincipal"
            options={{ headerShown: false }}
          >
            {(props) => (
              <TelaProfessor
                {...props}
                nome={professorLogado.nome}
                codigoProfessor={professorLogado.codigo}
                onSair={handleSair}
              />
            )}
          </Stack.Screen>

          {/* Telas provisórias para funcionalidades ainda não implementadas. */}
          <Stack.Screen
            name="EmConstrucao"
            component={Placeholder}
            options={{ title: 'Em Breve' }}
          />

          <Stack.Screen
            name="Turmas"
            component={Placeholder}
            options={{ title: 'Minhas Turmas' }}
          />

          <Stack.Screen
            name="Diario"
            component={Placeholder}
            options={{ title: 'Diário de Classe' }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
