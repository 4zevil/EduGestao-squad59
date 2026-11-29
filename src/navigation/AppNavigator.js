import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import BotaoSair from '../components/common/BotaoSair';

// Telas de autenticação.
import LoginProfessor from '../screens/auth/LoginProfessor';
import LoginAdm from '../screens/auth/LoginAdm';
import TelaInicial from '../screens/common/TelaInicial';

// Telas principais.
import TelaProfessor from '../screens/professor/TelaProfessor';
import TelaAdministrativa from '../screens/admin/TelaAdministrativa';
import TelaDI from '../screens/admin/TelaDI';

import TelaTurmasGUE from '../screens/admin/TelaTurmasGUE';
import SolicitacoesAdministrativas from '../screens/admin/SolicitacoesAdministrativas';

// Telas de turmas e alunos.
import MinhasTurmas from '../screens/professor/MinhasTurmas';
import TurmaEspecifica from '../screens/professor/TurmaEspecifica';
import ListaAlunos from '../screens/professor/ListaAlunos';
import TelaAluno from '../screens/professor/TelaAluno';

// Telas de ementas.
import TelaEmentas from '../screens/professor/TelaEmentas';
import TelaEmentaEspecifica from '../screens/professor/TelaEmentaEspecifica';

// Outras telas do professor.
import CalendarioProfessor from '../screens/professor/CalendarioProfessor';
import Placeholder from '../screens/Placeholder';
import DiariosEletronicos from '../screens/professor/DiariosEletronicos';
import SolicitacoesProfessor from '../screens/professor/SolicitacoesProfessor';
import NovaSolicitacao from '../screens/professor/NovaSolicitacao';
import AvisosProfessor from '../screens/professor/AvisosProfessor';
import DiarioConsultado from '../screens/professor/DiarioConsultado';
import DetalheDiarioConsultado from '../screens/professor/DetalheDiarioConsultado';
import PlaceholderNovoDiario from '../screens/professor/PlaceholderNovoDiario';

// Telas do D.I.
import PedidosEscolasDI from '../screens/admin/PedidosEscolasDI';
import DetalhePedidoEscolaDI from '../screens/admin/DetalhePedidoEscolaDI';
import PortariasDI from '../screens/admin/PortariasDI';
import DetalhePortariaDI from '../screens/admin/DetalhePortariaDI';
import EscolasEmAnaliseDI from '../screens/admin/EscolasEmAnaliseDI';
import DocumentoCriacaoEscolaDI from '../screens/admin/DocumentoCriacaoEscolaDI';
import PedidosPrefeituraDI from '../screens/admin/PedidosPrefeituraDI';
import PedidoPrefeituraDI from '../screens/admin/PedidoPrefeituraDI';
import MudancasAcademicasDI from '../screens/admin/MudancasAcademicasDI';

// Telas do G.U.E.
import EscolasScreen from '../screens/admin/Escolas';
import TelaEscolaEspecifica from '../screens/admin/TelaEscolasEspecificas';
import AcompanharSolicitacoesGUE from '../screens/admin/AcompanharSolicitacoesGUE';
import NovasEscolasPortarias from '../screens/admin/NovasEscolasPortarias';

const Stack = createStackNavigator();

// Cabeçalho igual em todas as telas: seta de voltar sempre à esquerda,
// título à esquerda e a mesma cor e tipografia.
const opcoesPadrao = {
  headerMode: 'float',
  headerTitleAlign: 'left',
  headerBackTitleVisible: false,
  headerTintColor: '#2457C5',
  headerStyle: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E3E9F2',
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTitleStyle: {
    color: '#172B4D',
    fontSize: 18,
    fontWeight: '700',
  },
  cardStyle: { backgroundColor: '#F4F7FC' },
};

// Telas iniciais de cada perfil: sem seta de voltar e com "Sair" à direita.
function opcoesTelaInicial(titulo, aoSair) {
  return {
    title: titulo,
    headerLeft: () => null,
    headerRight: () => <BotaoSair onPress={aoSair} />,
  };
}

export default function AppNavigator({ professorLogado, setProfessorLogado }) {
  return (
    <Stack.Navigator initialRouteName="Inicio" screenOptions={opcoesPadrao}>
      {/* Escolha do perfil de acesso. */}
      <Stack.Screen name="Inicio" component={TelaInicial} options={{ headerShown: false }} />

      {/* Autenticação. */}
      <Stack.Screen name="LoginProfessor" options={{ title: 'Entrar como professor' }}>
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
      <Stack.Screen name="LoginAdm" component={LoginAdm} options={{ title: 'Entrar como administrador' }} />

      {/* Professor. */}
      <Stack.Screen
        name="TelaPrincipal"
        options={({ navigation }) =>
          opcoesTelaInicial('Início', () => {
            setProfessorLogado(null);
            navigation.replace('Inicio');
          })
        }
      >
        {(props) => (
          <TelaProfessor
            {...props}
            nome={professorLogado?.nome}
            codigoProfessor={professorLogado?.codigo}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="ListaEmentas" component={TelaEmentas} options={{ title: 'Ementas' }} />
      <Stack.Screen name="Ementas" component={TelaEmentas} options={{ title: 'Ementas' }} />
      <Stack.Screen name="EmentaEspecifica" component={TelaEmentaEspecifica} options={{ title: 'Ementa' }} />
      <Stack.Screen name="Calendario" options={{ title: 'Calendário' }}>
        {(props) => <CalendarioProfessor {...props} professorId={professorLogado?.codigo} />}
      </Stack.Screen>
      <Stack.Screen name="Solicitacoes" options={{ title: 'Solicitações' }}>
        {(props) => <SolicitacoesProfessor {...props} professor={professorLogado} />}
      </Stack.Screen>
      <Stack.Screen name="NovaSolicitacao" options={{ title: 'Nova solicitação' }}>
        {(props) => <NovaSolicitacao {...props} professor={professorLogado} />}
      </Stack.Screen>
      <Stack.Screen name="Avisos" options={{ title: 'Avisos' }}>
        {(props) => <AvisosProfessor {...props} professor={professorLogado} />}
      </Stack.Screen>
      <Stack.Screen name="Turmas" options={{ title: 'Minhas turmas' }}>
        {(props) => <MinhasTurmas {...props} professor={professorLogado} />}
      </Stack.Screen>
      <Stack.Screen name="TurmaEspecifica" component={TurmaEspecifica} options={{ title: 'Turma' }} />
      <Stack.Screen name="ListaAlunos" component={ListaAlunos} options={{ title: 'Alunos da turma' }} />
      <Stack.Screen name="TelaAluno" component={TelaAluno} options={{ title: 'Aluno' }} />
      <Stack.Screen name="Diario" options={{ title: 'Diários' }}>
        {(props) => <DiariosEletronicos {...props} professor={professorLogado} />}
      </Stack.Screen>
      <Stack.Screen name="NovoDiario" options={{ title: 'Novo diário' }}>
        {(props) => <PlaceholderNovoDiario {...props} professor={professorLogado} />}
      </Stack.Screen>
      <Stack.Screen name="DiarioConsultado" options={{ title: 'Diários concluídos' }}>
        {(props) => <DiarioConsultado {...props} professor={professorLogado} />}
      </Stack.Screen>
      <Stack.Screen name="DetalheDiarioConsultado" component={DetalheDiarioConsultado} options={{ title: 'Diário' }} />

      {/* D.I. */}
      <Stack.Screen
        name="DI"
        component={TelaDI}
        options={({ navigation }) => opcoesTelaInicial('Painel D.I.', () => navigation.replace('Inicio'))}
      />
      <Stack.Screen name="PedidosEscolasDI" component={PedidosEscolasDI} options={{ title: 'Pedidos de escolas' }} />
      <Stack.Screen name="DetalhePedidoEscolaDI" component={DetalhePedidoEscolaDI} options={{ title: 'Pedido' }} />
      <Stack.Screen name="MudancasAcademicasDI" component={MudancasAcademicasDI} options={{ title: 'Mudanças acadêmicas' }} />
      <Stack.Screen name="PortariasDI" component={PortariasDI} options={{ title: 'Portarias' }} />
      <Stack.Screen name="DetalhePortariaDI" component={DetalhePortariaDI} options={{ title: 'Portaria' }} />
      <Stack.Screen name="EscolasEmAnaliseDI" component={EscolasEmAnaliseDI} options={{ title: 'Escolas em análise' }} />
      <Stack.Screen name="DocumentoCriacaoEscolaDI" component={DocumentoCriacaoEscolaDI} options={{ title: 'Documento de criação' }} />
      <Stack.Screen name="PedidosPrefeituraDI" component={PedidosPrefeituraDI} options={{ title: 'Pedidos da prefeitura' }} />
      <Stack.Screen name="PedidoPrefeituraDI" component={PedidoPrefeituraDI} options={{ title: 'Pedido da prefeitura' }} />

      {/* G.U.E. */}
      <Stack.Screen
        name="GUE"
        component={TelaAdministrativa}
        options={({ navigation }) => opcoesTelaInicial('Painel G.U.E.', () => navigation.replace('Inicio'))}
      />
      <Stack.Screen name="Escolas" component={EscolasScreen} options={{ title: 'Escolas' }} />
      <Stack.Screen name="EscolaEspecifica" component={TelaEscolaEspecifica} options={{ title: 'Escola' }} />
      <Stack.Screen name="TurmasAdministrativas" component={TelaTurmasGUE} options={{ title: 'Turmas' }} />
      <Stack.Screen name="SolicitacoesAdministrativas" component={SolicitacoesAdministrativas} options={{ title: 'Solicitações dos professores' }} />
      <Stack.Screen name="AcompanharSolicitacoesGUE" component={AcompanharSolicitacoesGUE} options={{ title: 'Pedidos ao D.I.' }} />
      <Stack.Screen name="NovasEscolasPortarias" component={NovasEscolasPortarias} options={{ title: 'Novas escolas' }} />
      <Stack.Screen name="DadosAcademicos" component={EscolasScreen} options={{ title: 'Dados acadêmicos' }} />

      {/* Funcionalidades ainda em construção. */}
      <Stack.Screen name="EmConstrucao" component={Placeholder} options={{ title: 'Em breve' }} />
    </Stack.Navigator>
  );
}
