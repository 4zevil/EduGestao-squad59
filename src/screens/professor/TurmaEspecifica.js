import useDadosAcademicos from '../../utils/useDadosAcademicos';

// Importa o React e o hook useState para controlar os dados da tela.
import React from 'react';

// Importa os componentes necessários para construir a interface.
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

// Importa os dados locais do projeto.
import disciplinasData from '../../data/disciplinas.json';

// Define a tela que apresenta os detalhes de uma turma.
export default function TurmaEspecifica({ route, navigation }) {
  const { turmas: turmasData, alunos: alunosData, professorTurmas: professorTurmasData, escolas: escolasData } = useDadosAcademicos();
  // Recebe o ID da turma e o código do professor enviados pela tela anterior.
  const { turmaId, professorId } = route.params;

  // Procura a turma selecionada no arquivo JSON.
  const turma = turmasData.find((item) => item.id === turmaId);

  const escola = escolasData.find((item) => item.id === turma?.escolaId);

  // Procura os alunos vinculados à turma selecionada.
  const alunosDaTurma = alunosData.filter(
    (aluno) => aluno.turmaId === turmaId
  );

  // Procura as associações entre o professor e a turma selecionada.
  const associacoes = professorTurmasData.filter(
    (item) =>
      item.turmaId === turmaId &&
      item.professorId === professorId
  );

  // Para cada associação, encontra o nome da disciplina correspondente.
  const disciplinasDaTurma = associacoes.map((associacao) => {
    const disciplina = disciplinasData.find(
      (item) => item.id === associacao.disciplinaId
    );

    // Retorna os dados da disciplina junto com a quantidade de aulas.
    return {
      id: associacao.id,
      nome: disciplina ? disciplina.nome : 'Disciplina não encontrada',
      aulasSemanais: associacao.aulasSemanais,
      diasSemana: associacao.diasSemana || [],
    };
  });

  // Se o ID recebido não corresponder a nenhuma turma, apresenta uma mensagem.
  if (!turma) {
    return (
      <View style={styles.container}>
        <Text style={styles.titulo}>Turma não encontrada</Text>

        <TouchableOpacity
          style={styles.botao}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.textoBotao}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Monta a interface com os detalhes da turma.
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Exibe o nome da turma selecionada. */}
      <Text style={styles.titulo}>{turma.turma}</Text>

      {escola ? <Text style={styles.escola}>{escola.nome}</Text> : null}

      <View style={styles.linhaInfo}>
        <View style={styles.info}>
          <Text style={styles.rotulo}>Turno</Text>
          <Text style={styles.valor}>{turma.turno || 'Não informado'}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.rotulo}>Sala</Text>
          <Text style={styles.valor}>{turma.sala}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.rotulo}>Alunos</Text>
          <Text style={styles.valor}>{turma.alunos ?? alunosDaTurma.length}</Text>
        </View>
      </View>

      {/* Lista as disciplinas associadas ao professor nessa turma. */}
      <Text style={styles.subtitulo}>Minhas disciplinas</Text>

      {disciplinasDaTurma.length > 0 ? (
        disciplinasDaTurma.map((disciplina) => (
          <View key={disciplina.id} style={styles.card}>
            <Text style={styles.nomeDisciplina}>{disciplina.nome}</Text>

            <Text style={styles.detalhe}>
              Aulas semanais: {disciplina.aulasSemanais}
            </Text>

            <Text style={styles.detalhe}>
              Dias: {disciplina.diasSemana.join(', ')}
            </Text>
          </View>
        ))
      ) : (
        <Text style={styles.mensagem}>
          Nenhuma disciplina encontrada para esta turma e este professor.
        </Text>
      )}

      {/* Abre a lista de alunos, enviando o ID da turma selecionada. */}
      <TouchableOpacity
        style={styles.botao}
        onPress={() =>
          navigation.navigate('ListaAlunos', {
            turmaId: turma.id,
          })
        }
      >
        <Text style={styles.textoBotao}>Ver todos os alunos</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// Define os estilos visuais da tela.
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#F4F7FC',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  escola: {
    fontSize: 14,
    color: '#5B6B84',
    marginTop: 4,
  },
  linhaInfo: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    marginBottom: 20,
  },
  info: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E9F2',
    padding: 12,
  },
  subtitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#1E293B',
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
  nomeDisciplina: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 8,
  },
  detalhe: {
    fontSize: 15,
    color: '#475569',
    marginTop: 4,
  },
  mensagem: {
    fontSize: 15,
    color: '#64748B',
    marginBottom: 16,
  },
  botao: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 20,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});