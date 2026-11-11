import 'react-native-gesture-handler';

import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Telas de autenticação.

import LoginProfessor from './LoginProfessor';
import LoginAdm from './LoginAdm';
import TelaInicial from './TelaInicial';
// Telas principais.
import TelaProfessor from './TelaProfessor';
import TelaAdministrativa from './TelaAdministrativa';
import TelaDI from './TelaDI';
import TelaRecursoAdministrativo from './TelaRecursoAdministrativo';
import TelaTurmasGUE from './TelaTurmasGUE';

// Telas de turmas e alunos.
import MinhasTurmas from './MinhasTurmas';
import TurmaEspecifica from './TurmaEspecifica';
import ListaAlunos from './ListaAlunos';
import TelaAluno from './TelaAluno';

// Telas de ementas.
import ListaEmentas from './TelaEmentas';
import TelaEmentaEspecifica from './TelaEmentaEspecifica';
import TelaEmentas from './TelaEmentas';

// Outras telas.
import CalendarioProfessor from './CalendarioProfessor';
import Placeholder from './src/screens/Placeholder';
import DiariosEletronicos from './DiariosEletronicos';

import DiarioConsultado from './DiarioConsultado';
import DetalheDiarioConsultado from './DetalheDiarioConsultado';
import PlaceholderNovoDiario from './PlaceholderNovoDiario';
import PedidosEscolasDI from './PedidosEscolasDI';
import DetalhePedidoEscolaDI from './DetalhePedidoEscolaDI';

// Telas Escolas
import TelaEscolas from './TelaEscolas';
import TelaEscolaEspecifica from './TelaEscolasEspecificas';

const Stack = createStackNavigator();

export default function App() {
  // Armazena os dados do professor autenticado.
  const [professorLogado, setProfessorLogado] = useState(null);
  return (
    <NavigationContainer>
  {/* Navegação única para os perfis de professor e administrador. */}
  <Stack.Navigator initialRouteName="Inicio">

    {/* Tela inicial para escolher o perfil de acesso. */}
    <Stack.Screen
      name="Inicio"
      component={TelaInicial}
      options={{ headerShown: false }}
    />

        {/* Tela inicial para escolher o perfil de acesso. */}
        <Stack.Screen
          name="Inicio"
          component={TelaInicial}
          options={{ headerShown: false }}
        />

        {/* Login do professor. */}
        <Stack.Screen
          name="LoginProfessor"
          options={{ title: 'Login do Professor' }}
        >
          {(props) => (
            <LoginProfessor
              {...props}
              onEntrar={(professor) => {
                setProfessorLogado(professor);
                props.navigation.replace('TelaPrincipal');
              }}
            />
          )}
        </Stack.Screen>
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
                onSair={() => {
                  setProfessorLogado(null);
                  props.navigation.replace('Inicio');
                }}
              />
            )}
          </Stack.Screen>

          {/* Tela que lista as ementas cadastradas. */}
          <Stack.Screen
            name="ListaEmentas"
            component={ListaEmentas}
            options={{ title: 'Ementas' }}
          />

          {/* Detalhes da ementa selecionada. */}
          <Stack.Screen
            name="EmentaEspecifica"
            component={TelaEmentaEspecifica}
            options={{ title: 'Ementa Específica' }}
          />

          {/* Tela de ementas da funcionalidade administrativa. */}
          <Stack.Screen
            name="Ementas"
            component={TelaEmentas}
            options={{ title: 'Minhas Ementas' }}
          />

          {/* Calendário do professor. */}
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

          {/* Turmas vinculadas ao professor. */}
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

          {/* Detalhes da turma selecionada. */}
          <Stack.Screen
            name="TurmaEspecifica"
            component={TurmaEspecifica}
            options={{ title: 'Detalhes da Turma' }}
          />

          {/* Alunos da turma selecionada. */}
          <Stack.Screen
            name="ListaAlunos"
            component={ListaAlunos}
            options={{ title: 'Alunos da Turma' }}
          />

          {/* Detalhes do aluno selecionado. */}
          <Stack.Screen
            name="TelaAluno"
            component={TelaAluno}
            options={{ title: 'Detalhes do Aluno' }}
          />

          {/* Login administrativo. */}
          <Stack.Screen
            name="LoginAdm"
            component={LoginAdm}
            options={{ title: 'Login do Administrador' }}
          />

          {/* Telas administrativas. */}
          <Stack.Screen
            name="DI"
            component={TelaDI}
            options={{ title: 'D.I' }}
          />
          {/* Lista de pedidos de escolas recebidos pelo DI. */}
<Stack.Screen
  name="PedidosEscolasDI"
  component={PedidosEscolasDI}
  options={{ headerShown: false }}
/>

{/* Detalhes do pedido de escola selecionado. */}
<Stack.Screen
  name="DetalhePedidoEscolaDI"
  component={DetalhePedidoEscolaDI}
  options={{ headerShown: false }}
/>

          <Stack.Screen
            name="GUE"
            component={TelaAdministrativa}
            options={{ title: 'Painel G.U.E' }}
          />

         <Stack.Screen
            name="TurmasAdministrativas"
            component={TelaTurmasGUE}
            options={{ title: 'Turmas' }}
          />

          <Stack.Screen
            name="EscolasAdministrativas"
            component={TelaRecursoAdministrativo}
            options={{ title: 'Escolas' }}
          />

          <Stack.Screen
            name="SolicitacoesAdministrativas"
            component={TelaRecursoAdministrativo}
            options={{ title: 'Solicitações' }}
          />

          <Stack.Screen
            name="DadosAcademicos"
            component={TelaRecursoAdministrativo}
            options={{ title: 'Dados acadêmicos' }}
          />

          {/* Tela que apresenta a lista de escolas. */}
          <Stack.Screen
            name="Escolas"
            component={TelaEscolas}
            options={{ title: 'Escolas existentes' }}
          />

          {/* Tela com os detalhes da escola selecionada. */}
          <Stack.Screen
            name="EscolaEspecifica"
            component={TelaEscolaEspecifica}
            options={{ title: 'Dados da escola' }}
          />

          {/* Funcionalidades ainda em construção. */}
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
          {/* Formulário para criar ou concluir um diário. */}
<Stack.Screen
  name="NovoDiario"
  options={{ title: 'Novo diário' }}
>
  {(props) => (
    <PlaceholderNovoDiario
      {...props}
      professor={professorLogado}
    />
  )}
</Stack.Screen>
          {/* Lista apenas os diários concluídos pelo professor logado. */}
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

          {/* Mostra um diário concluído completo. */}
          <Stack.Screen
            name="DetalheDiarioConsultado"
            component={DetalheDiarioConsultado}
            options={{ title: 'Diário consultado' }}
          />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
