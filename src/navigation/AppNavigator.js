
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Telas de autenticação.

import LoginProfessor from '../screens/auth/LoginProfessor';
import LoginAdm from '../screens/auth/LoginAdm';
import TelaInicial from '../screens/common/TelaInicial';
// Telas principais.
import TelaProfessor from '../screens/professor/TelaProfessor';
import TelaAdministrativa from '../screens/admin/TelaAdministrativa';
import TelaDI from '../screens/admin/TelaDI';
import TelaRecursoAdministrativo from '../screens/admin/TelaRecursoAdministrativo';
import TelaTurmasGUE from '../screens/admin/TelaTurmasGUE';
import SolicitacoesAdministrativas from '../screens/admin/SolicitacoesAdministrativas';

// Telas de turmas e alunos.
import MinhasTurmas from '../screens/professor/MinhasTurmas';
import TurmaEspecifica from '../screens/professor/TurmaEspecifica';
import ListaAlunos from '../screens/professor/ListaAlunos';
import TelaAluno from '../screens/professor/TelaAluno';

// Telas de ementas.
import ListaEmentas from '../screens/professor/TelaEmentas';
import TelaEmentaEspecifica from '../screens/professor/TelaEmentaEspecifica';
import TelaEmentas from '../screens/professor/TelaEmentas';

// Outras telas.
import CalendarioProfessor from '../screens/professor/CalendarioProfessor';
import Placeholder from '../screens/Placeholder';
import DiariosEletronicos from '../screens/professor/DiariosEletronicos';
import SolicitacoesProfessor from '../screens/professor/SolicitacoesProfessor';
import NovaSolicitacao from '../screens/professor/NovaSolicitacao';
import AvisosProfessor from '../screens/professor/AvisosProfessor';
import DiarioConsultado from '../screens/professor/DiarioConsultado';
import DetalheDiarioConsultado from '../screens/professor/DetalheDiarioConsultado';
import PlaceholderNovoDiario from '../screens/professor/PlaceholderNovoDiario';
import PedidosEscolasDI from '../screens/admin/PedidosEscolasDI';
import DetalhePedidoEscolaDI from '../screens/admin/DetalhePedidoEscolaDI';
import PortariasDI from '../screens/admin/PortariasDI';
import DetalhePortariaDI from '../screens/admin/DetalhePortariaDI';
import EscolasEmAnaliseDI from '../screens/admin/EscolasEmAnaliseDI';
import DocumentoCriacaoEscolaDI from '../screens/admin/DocumentoCriacaoEscolaDI';
import PedidosPrefeituraDI from '../screens/admin/PedidosPrefeituraDI';
import PedidoPrefeituraDI from '../screens/admin/PedidoPrefeituraDI';
// Telas Escolas
import EscolasScreen from '../screens/admin/Escolas';
import TelaEscolaEspecifica from '../screens/admin/TelaEscolasEspecificas';
import AcompanharSolicitacoesGUE from '../screens/admin/AcompanharSolicitacoesGUE';
import NovasEscolasPortarias from '../screens/admin/NovasEscolasPortarias';
import MudancasAcademicasDI from '../screens/admin/MudancasAcademicasDI';

const Stack = createStackNavigator();

export default function AppNavigator({
  professorLogado,
  setProfessorLogado,
}) {
  return (
  <Stack.Navigator
    initialRouteName="Inicio"
    screenOptions={{ headerMode: 'float' }}
  >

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

                    {/* Solicitações do professor. */}
          <Stack.Screen
            name="Solicitacoes"
            options={{ title: 'Solicitações' }}
          >
            {(props) => (
              <SolicitacoesProfessor
                {...props}
                professor={professorLogado}
              />
            )}
          </Stack.Screen>

          {/* Avisos do professor (respostas do G.U.E, diários pendentes e aulas do dia). */}
          <Stack.Screen
            name="Avisos"
            options={{ title: 'Avisos' }}
          >
            {(props) => (
              <AvisosProfessor
                {...props}
                professor={professorLogado}
              />
            )}
          </Stack.Screen>

          {/* Cadastro de nova solicitação. */}
          <Stack.Screen
            name="NovaSolicitacao"
            options={{ title: 'Nova solicitação' }}
          >
            {(props) => (
              <NovaSolicitacao
                {...props}
                professor={professorLogado}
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
{/* Documento de criação de uma nova escola do D.I. */}
<Stack.Screen
  name="DocumentoCriacaoEscolaDI"
  component={DocumentoCriacaoEscolaDI}
  options={{ headerShown: false }}
/>

{/* Escolas em análise criadas pelo GUE (User Story #162) */}
<Stack.Screen
  name="EscolasEmAnaliseDI"
  component={EscolasEmAnaliseDI}
  options={{ headerShown: false }}
/>
<Stack.Screen
  name="PortariasDI"
  component={PortariasDI}
  options={{ headerShown: false }}
/>

<Stack.Screen
  name="DetalhePortariaDI"
  component={DetalhePortariaDI}
  options={{ headerShown: false }}
/>

{/* Pedidos de criação de escolas enviados pela prefeitura. */}
<Stack.Screen
  name="PedidosPrefeituraDI"
  component={PedidosPrefeituraDI}
  options={{ headerShown: false }}
/>

{/* Tela provisória que mostra o pedido da prefeitura selecionado. */}
<Stack.Screen
  name="PedidoPrefeituraDI"
  component={PedidoPrefeituraDI}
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
            name="Escolas"
            component={EscolasScreen}
            options={{ title: 'Escolas' }}
          />

          <Stack.Screen
            name="SolicitacoesAdministrativas"
            component={SolicitacoesAdministrativas}
            options={{ title: 'Solicitações' }}
          />

          <Stack.Screen
            name="AcompanharSolicitacoesGUE"
            component={AcompanharSolicitacoesGUE}
            options={{ title: 'Pedidos de Edição' }}
          />

          <Stack.Screen
            name="NovasEscolasPortarias"
            component={NovasEscolasPortarias}
            options={{ title: 'Novas Escolas · Portarias' }}
          />

          <Stack.Screen
            name="MudancasAcademicasDI"
            component={MudancasAcademicasDI}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="DadosAcademicos"
            component={TelaRecursoAdministrativo}
            options={{ title: 'Dados acadêmicos' }}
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
  );
}
