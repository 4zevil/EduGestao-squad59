import 'react-native-gesture-handler';

import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';

import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  // Armazena os dados do professor autenticado.
  const [professorLogado, setProfessorLogado] = useState(null);

  return (
    <NavigationContainer>
      <AppNavigator
        professorLogado={professorLogado}
        setProfessorLogado={setProfessorLogado}
      />
    </NavigationContainer>
  );
}