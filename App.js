import 'react-native-gesture-handler';

import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/AppNavigator';
import { PreferenciasProvider, usePreferencias } from './src/components/common/Preferencias';
import { DarkTheme, DefaultTheme } from '@react-navigation/native';

export default function App() {
  return <PreferenciasProvider><Aplicativo /></PreferenciasProvider>;
}
function Aplicativo() {
  const { escuro } = usePreferencias();
  // Armazena os dados do professor autenticado.
  const [professorLogado, setProfessorLogado] = useState(null);

  return (
    <SafeAreaProvider>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <NavigationContainer theme={escuro ? DarkTheme : DefaultTheme}>
      <AppNavigator
        professorLogado={professorLogado}
        setProfessorLogado={setProfessorLogado}
      />
    </NavigationContainer>
      </KeyboardAvoidingView>
    </SafeAreaProvider>
  );
}
