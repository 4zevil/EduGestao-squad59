import 'react-native-gesture-handler';

import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
// Importa a tela que exibe os detalhes de uma turma.
// Importa a lista de alunos da turma selecionada.
import ListaAlunos from './ListaAlunos';

// Importa os detalhes do aluno selecionado.
import TelaAluno from './TelaAluno';
import TurmaEspecifica from './TurmaEspecifica';
import LoginProfessor from './LoginProfessor';
import TelaProfessor from './TelaProfessor';
import CalendarioProfessor from './CalendarioProfessor';
import MinhasTurmas from './MinhasTurmas';
import Placeholder from './src/screens/Placeholder';
import DiariosEletronicos from './DiariosEletronicos';
import DiarioConsultado from './DiarioConsultado';
import DetalheDiarioConsultado from './DetalheDiarioConsultado';
import PlaceholderNovoDiario from './PlaceholderNovoDiario';

const Stack = createStackNavigator();

export default function App() {
  // Controla se o professor está autenticado.
  const [logado, setLogado] = useState(false);

  // Guarda os dados do professor autenticado.
  const [professorLogado, setProfessorLogado] = useState(null);

  // Salva os dados recebidos após o login.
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
        // Exibe o login enquanto não houver professor autenticado.
        <LoginProfessor onEntrar={handleEntrar} />
      ) : (
        <Stack.Navigator initialRouteName="TelaPrincipal">

          {/* Tela inicial do professor. */}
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

          {/* Tela independente do calendário. */}
          <Stack.Screen
            name="Calendario"
            options={{ title: 'Calendário' }}
          >
            {(props) => (
              <CalendarioProfessor
                {...props}
                professorId={professorLogado.codigo}
              />
            )}
          </Stack.Screen>

          {/* Tela de turmas vinculadas ao professor autenticado. */}
          <Stack.Screen
            name="Turmas"
            options={{ title: 'Minhas Turmas' }}
          >
            {(props) => (
              <MinhasTurmas
                {...props}
                professor={professorLogado}
              />
            )}
          </Stack.Screen>

          {/* Tela provisória para funcionalidades futuras. */}
          <Stack.Screen
            name="EmConstrucao"
            component={Placeholder}
            options={{ title: 'Em Breve' }}
          />

          {/* Tela de diários eletrônicos do professor autenticado. */}
          <Stack.Screen
            name="Diario"
            options={{ title: 'Diários' }}
          >
            {(props) => (
              <DiariosEletronicos
                {...props}
                professor={professorLogado}
              />
            )}
          </Stack.Screen>

          {/* Tela placeholder para criação de um novo diário. */}
          <Stack.Screen
            name="NovoDiario"
            component={PlaceholderNovoDiario}
            options={{ title: 'Novo diário' }}
          />

          {/* Tela que lista apenas os diários concluídos pelo professor logado. */}
          <Stack.Screen
            name="DiarioConsultado"
            options={{ title: 'Diários consultados' }}
          >
            {(props) => (
              <DiarioConsultado
                {...props}
                professor={professorLogado}
              />
            )}
          </Stack.Screen>

          {/* Tela que mostra um diário concluído completo. */}
          <Stack.Screen
            name="DetalheDiarioConsultado"
            component={DetalheDiarioConsultado}
            options={{ title: 'Diário consultado' }}
          />


{/* Tela com os detalhes da turma selecionada pelo professor. */}
<Stack.Screen
  name="TurmaEspecifica"
  component={TurmaEspecifica}
  options={{ title: 'Detalhes da Turma' }}
/>

{/* Exibe os alunos da turma selecionada. */}
<Stack.Screen
  name="ListaAlunos"
  component={ListaAlunos}
  options={{ title: 'Alunos da Turma' }}
/>

{/* Exibe os detalhes do aluno selecionado. */}
<Stack.Screen
  name="TelaAluno"
  component={TelaAluno}
  options={{ title: 'Detalhes do Aluno' }}
/>



        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}