import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import LoginProfessor from './LoginProfessor';
import TelaProfessor from './TelaProfessor';
import TelaAula from './TelaAula';
import Placeholder from './src/screens/Placeholder';

const Stack = createStackNavigator();

export default function App() {
  const [professorLogado, setProfessorLogado] = useState(null);

  function handleEntrar(professor) {
    setProfessorLogado(professor);
  }

  function handleSair() {
    setProfessorLogado(null);
  }

  return (
    <NavigationContainer>
      {!professorLogado ? (
        <LoginProfessor onEntrar={handleEntrar} />
      ) : (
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
                onAbrirAula={(aula) =>
                  props.navigation.navigate('TelaAula', {
                    aulaId: aula.id,
                  })
                }
              />
            )}
          </Stack.Screen>

          <Stack.Screen
            name="TelaAula"
            options={{ title: 'Aula' }}
          >
            {({ route, navigation }) => (
              <TelaAula
                aulaId={route.params?.aulaId}
                professorId={professorLogado.codigo}
                onVoltar={() => navigation.goBack()}
              />
            )}
          </Stack.Screen>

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