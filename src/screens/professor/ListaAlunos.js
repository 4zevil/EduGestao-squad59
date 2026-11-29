import { useVisual } from '../../components/common/Preferencias';

// Importa o React e o hook useState para controlar a pesquisa.
import React, { useState } from 'react';

// Importa os componentes necessários para a interface.
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { CampoPesquisa } from '../../components/common/Campos';

// Importa os dados dos alunos e das turmas.
import useDadosAcademicos from '../../utils/useDadosAcademicos';


// Define a tela que apresenta os alunos de uma turma específica.
export default function ListaAlunos({ route, navigation }) {
  const { visual } = useVisual();
  const { alunos: alunosData, turmas: turmasData } = useDadosAcademicos();
  // Recebe o ID da turma enviado pela tela TurmaEspecifica.
  const { turmaId } = route.params;

  // Guarda o texto digitado no campo de pesquisa.
  const [busca, setBusca] = useState('');

  // Encontra a turma correspondente ao ID recebido.
  const turma = turmasData.find((item) => item.id === turmaId);

  // Seleciona somente os alunos vinculados à turma atual.
  const alunosDaTurma = alunosData.filter(
    (aluno) => aluno.turmaId === turmaId
  );

  // Filtra os alunos pelo nome ou pelo código, conforme a pesquisa.
  const alunosFiltrados = alunosDaTurma.filter((aluno) => {
    const termo = busca.toLowerCase().trim();

    return (
      aluno.nome.toLowerCase().includes(termo) ||
      aluno.codigo.toLowerCase().includes(termo)
    );
  });

  // Exibe a interface da lista de alunos.
  return (
    <View style={visual(styles.container)}>
      {/* Exibe o nome da turma selecionada. */}
      <Text style={visual(styles.titulo)}>
        Alunos {turma ? `- ${turma.turma}` : ''}
      </Text>

      {/* Campo para pesquisar alunos pelo nome ou código. */}
      <CampoPesquisa value={busca} onChangeText={setBusca} placeholder="Pesquisar aluno por nome ou código" style={visual({ marginBottom: 16 })} />

      {/* Lista os alunos encontrados na turma selecionada. */}
      <FlatList
        data={alunosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={visual(styles.card)}
            onPress={() =>
              navigation.navigate('TelaAluno', {
                alunoId: item.id,
                turmaId: turmaId,
              })
            }
          >
            <Text style={visual(styles.nome)}>{item.nome}</Text>
            <Text style={visual(styles.codigo)}>Código: {item.codigo}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={visual(styles.mensagem)}>
            Nenhum aluno encontrado nesta turma.
          </Text>
        }
      />
    </View>
  );
}

// Define os estilos visuais da lista.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  nome: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  codigo: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 5,
  },
  mensagem: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 20,
  },
});
