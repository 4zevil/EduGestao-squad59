import 'react-native-gesture-handler';

import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  // Armazena os dados do professor autenticado.
  const [professorLogado, setProfessorLogado] = useState(null);

  return (
    <SafeAreaProvider>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <NavigationContainer>
      <AppNavigator
        professorLogado={professorLogado}
        setProfessorLogado={setProfessorLogado}
      />
    </NavigationContainer>
      </KeyboardAvoidingView>
    </SafeAreaProvider>
  );
}