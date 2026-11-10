import 'react-native-gesture-handler';

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Telas de autenticação.
import LoginProfessor from './LoginProfessor';
import LoginAdm from './LoginAdm';

// Telas principais.
import TelaProfessor from './TelaProfessor';
import TelaAdministrativa from './TelaAdministrativa';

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

const Stack = createStackNavigator();

function SelecaoAcesso({ onSelecionar }) {
  return (
    <View style={styles.selecaoContainer}>
      <Text style={styles.selecaoTitulo}>Bem-vindo ao EduGestor</Text>
      <Text style={styles.selecaoSubtitulo}>Selecione o tipo de acesso para continuar.</Text>

      <Pressable
        accessibilityRole="button"
        style={styles.botaoAcesso}
        onPress={() => onSelecionar('professor')}
      >
        <Text style={styles.botaoAcessoTexto}>Acesso do Professor</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        style={[styles.botaoAcesso, styles.botaoAdministrativo]}
        onPress={() => onSelecionar('administrativo')}
      >
        <Text style={styles.botaoAcessoTexto}>Acesso Administrativo</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  const [tipoAcesso, setTipoAcesso] = useState(null);
  const [logado, setLogado] = useState(false);
  const [professorLogado, setProfessorLogado] = useState(null);

  const handleEntrar = (professor) => {
    setProfessorLogado(professor);
    setLogado(true);
  };

  const handleSair = () => {
    setLogado(false);
    setProfessorLogado(null);
    setTipoAcesso(null);
  };

  return (
    <NavigationContainer>
      {!tipoAcesso ? (
        <SelecaoAcesso onSelecionar={setTipoAcesso} />
      ) : tipoAcesso === 'professor' ? (
        !logado ? (
          <LoginProfessor onEntrar={handleEntrar} />
        ) : (
          <Stack.Navigator initialRouteName="TelaPrincipal">
            <Stack.Screen name="TelaPrincipal" options={{ headerShown: false }}>
              {(props) => (
                <TelaProfessor
                  {...props}
                  nome={professorLogado.nome}
                  codigoProfessor={professorLogado.codigo}
                  onSair={handleSair}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="ListaEmentas" component={ListaEmentas} options={{ title: 'Ementas' }} />
            <Stack.Screen name="EmentaEspecifica" component={TelaEmentaEspecifica} options={{ title: 'Ementa Específica' }} />
            <Stack.Screen name="Ementas" component={TelaEmentas} options={{ title: 'Minhas Ementas' }} />

            <Stack.Screen name="Calendario" options={{ title: 'Calendário' }}>
              {(props) => <CalendarioProfessor {...props} professorId={professorLogado.codigo} />}
            </Stack.Screen>

            <Stack.Screen name="Turmas" options={{ title: 'Minhas Turmas' }}>
              {(props) => <MinhasTurmas {...props} professor={professorLogado} />}
            </Stack.Screen>

            <Stack.Screen name="TurmaEspecifica" component={TurmaEspecifica} options={{ title: 'Detalhes da Turma' }} />
            <Stack.Screen name="ListaAlunos" component={ListaAlunos} options={{ title: 'Alunos da Turma' }} />
            <Stack.Screen name="TelaAluno" component={TelaAluno} options={{ title: 'Detalhes do Aluno' }} />
            <Stack.Screen name="EmConstrucao" component={Placeholder} options={{ title: 'Em Breve' }} />

            <Stack.Screen name="Diario" options={{ title: 'Diários' }}>
              {(props) => <DiariosEletronicos {...props} professor={professorLogado} />}
            </Stack.Screen>
            <Stack.Screen name="NovoDiario" component={PlaceholderNovoDiario} options={{ title: 'Novo diário' }} />
            <Stack.Screen name="DiarioConsultado" options={{ title: 'Diários consultados' }}>
              {(props) => <DiarioConsultado {...props} professor={professorLogado} />}
            </Stack.Screen>
            <Stack.Screen name="DetalheDiarioConsultado" component={DetalheDiarioConsultado} options={{ title: 'Diário consultado' }} />
          </Stack.Navigator>
        )
      ) : (
        <Stack.Navigator initialRouteName="LoginAdm">
          <Stack.Screen name="LoginAdm" component={LoginAdm} options={{ title: 'Login do Administrador' }} />
          <Stack.Screen name="DI" component={TelaAdministrativa} options={{ title: 'D.I' }} />
          <Stack.Screen name="GUE" component={TelaAdministrativa} options={{ title: 'G.U.E' }} />
          <Stack.Screen name="EmConstrucao" component={Placeholder} options={{ title: 'Em Breve' }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  selecaoContainer: {
    flex: 1,
    backgroundColor: '#F3F6FA',
    justifyContent: 'center',
    padding: 28,
  },
  selecaoTitulo: {
    color: '#172B4D',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  selecaoSubtitulo: {
    color: '#667A98',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 32,
  },
  botaoAcesso: {
    backgroundColor: '#2457C5',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  botaoAdministrativo: {
    backgroundColor: '#215A52',
  },
  botaoAcessoTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
