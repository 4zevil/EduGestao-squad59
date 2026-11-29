import { useVisual } from '../../components/common/Preferencias';

// Importa o React para criar o componente da tela.
import React from 'react';

// Importa os componentes visuais do React Native.
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

// Importa os dados dos alunos e das turmas.
import useDadosAcademicos from '../../utils/useDadosAcademicos';


// Define a tela de detalhes de um aluno.
export default function TelaAluno({ route }) {
  const { visual } = useVisual();
  const { alunos: alunosData, turmas: turmasData } = useDadosAcademicos();
  // Recebe o identificador do aluno enviado pela lista.
  const { alunoId, turmaId } = route.params;

  // Procura o aluno selecionado no arquivo JSON.
  const aluno = alunosData.find(
    (item) => item.id === alunoId
  );

  // Procura a turma relacionada ao aluno.
  const turma = turmasData.find(
    (item) => item.id === (turmaId || aluno?.turmaId)
  );

  // Trata o caso em que o aluno não existe nos dados.
  if (!aluno) {
    return (
      <View style={visual(styles.container)}>
        <Text style={visual(styles.titulo)}>Aluno não encontrado.</Text>
      </View>
    );
  }

  // Exibe os dados do aluno selecionado.
  return (
    <View style={visual(styles.container)}>
      <Text style={visual(styles.titulo)}>Detalhes do Aluno</Text>

      {/* Exibe o nome completo do aluno. */}
      <View style={visual(styles.card)}>
        <Text style={visual(styles.rotulo)}>Nome</Text>
        <Text style={visual(styles.valor)}>{aluno.nome}</Text>
      </View>

      {/* Exibe o código de identificação do aluno. */}
      <View style={visual(styles.card)}>
        <Text style={visual(styles.rotulo)}>Código do aluno</Text>
        <Text style={visual(styles.valor)}>{aluno.codigo}</Text>
      </View>

      {/* Exibe a turma à qual o aluno pertence. */}
      <View style={visual(styles.card)}>
        <Text style={visual(styles.rotulo)}>Turma</Text>
        <Text style={visual(styles.valor)}>
          {turma ? turma.turma : 'Turma não encontrada'}
        </Text>
      </View>

      {/* Exibe a sala cadastrada para a turma. */}
      <View style={visual(styles.card)}>
        <Text style={visual(styles.rotulo)}>Sala</Text>
        <Text style={visual(styles.valor)}>
          {turma ? turma.sala : 'Não informada'}
        </Text>
      </View>
    </View>
  );
}

// Define os estilos visuais da tela.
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
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rotulo: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 5,
  },
  valor: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
});
