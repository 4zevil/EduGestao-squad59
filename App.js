
import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Importe o seu arquivo TelaProfessor. 
// (Ajuste o caminho './src/screens/TelaProfessor' se o arquivo estiver em outra pasta)
import TelaProfessor from './TelaProfessor'; 
import Placeholder from './src/screens/Placeholder';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="TelaPrincipal">
        
        {/* Aqui nós trocamos o Home simples pela sua TelaProfessor completa */}
        <Stack.Screen 
          name="TelaPrincipal" 
          options={{ headerShown: false }} // Esconde a barra do topo para a sua tela brilhar
        >
          {(props) => (
            <TelaProfessor 
              {...props} 
              nome="Professor(a)" // Você pode mudar o nome aqui
              codigoProfessor={1} // Coloque aqui um ID válido dos seus arquivos JSON para testar as aulas
              onSair={() => alert("Função de sair clicada!")} 
            />
          )}
        </Stack.Screen>
        
        {/* Nossas rotas de Placeholder para os botões não quebrarem */}
        <Stack.Screen name="EmConstrucao" component={Placeholder} options={{ title: 'Em Breve' }} />
        <Stack.Screen name="Turmas" component={Placeholder} options={{ title: 'Minhas Turmas' }} />
        <Stack.Screen name="Diario" component={Placeholder} options={{ title: 'Diário de Classe' }} />

      </Stack.Navigator>
    </NavigationContainer>
  );
}