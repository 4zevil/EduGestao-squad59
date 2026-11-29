import { useVisual } from '../../components/common/Preferencias';
import useDadosAcademicos from '../../utils/useDadosAcademicos';
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  useWindowDimensions,
} from 'react-native';
import { CampoPesquisa } from '../../components/common/Campos';

// Importa os dados das turmas, professores, disciplinas e associações.
import disciplinasData from '../../data/disciplinas.json';

import {
  colors,
  spacing,
  borderRadius,
  layout,
  breakpoints,
} from '../../styles/theme';
// Recebe o professor autenticado pelo App.js.
export default function MinhasTurmas({ professor, navigation, onVoltar }) {
  const { visual } = useVisual();
  const { turmas: turmasData, professorTurmas: professorTurmasData } = useDadosAcademicos();
  const { width } = useWindowDimensions();

  const isTabletOrDesktop = width >= breakpoints.tablet;
  // Armazena o texto digitado na pesquisa.
  const [busca, setBusca] = useState('');

  // Armazena as turmas pertencentes ao professor.
  const [turmasDoProfessor, setTurmasDoProfessor] = useState([]);

  // Armazena as turmas que correspondem à pesquisa.
  const [turmasFiltradas, setTurmasFiltradas] = useState([]);

  // Carrega somente as turmas associadas ao professor autenticado.
  useEffect(() => {
    // Se não houver professor autenticado, não exibe turmas.
    if (!professor || !professor.codigo) {
      setTurmasDoProfessor([]);
      setTurmasFiltradas([]);
      return;
    }

    // Busca as associações que pertencem ao professor conectado.
    const associacoes = professorTurmasData.filter(
      (item) => item.professorId === professor.codigo
    );

    // Monta os cards combinando os dados das turmas e disciplinas.
    const turmasEncontradas = associacoes
      .map((associacao) => {
        // Localiza os dados da turma associada.
        const turma = turmasData.find(
          (item) => item.id === associacao.turmaId
        );

        // Localiza a disciplina associada.
        const disciplina = disciplinasData.find(
          (item) => item.id === associacao.disciplinaId
        );

        // Ignora associações com referências inexistentes.
        if (!turma || !disciplina) {
          return null;
        }

        // Retorna os dados que serão exibidos no card.
        return {
          ...turma,
          disciplina: disciplina.nome,
          dias: (associacao.diasSemana || []).join(', '),
          associacaoId: associacao.id,
        };
      })
      .filter((item) => item !== null);

    // Atualiza a lista original e a lista exibida.
    setTurmasDoProfessor(turmasEncontradas);
    setTurmasFiltradas(turmasEncontradas);
  }, [professor, turmasData, professorTurmasData]);

  // Filtra somente as turmas que já pertencem ao professor.
  function handleBusca(texto) {
    setBusca(texto);

    const termo = texto.toLowerCase().trim();

    const filtradas = turmasDoProfessor.filter(
      (item) =>
        item.turma.toLowerCase().includes(termo) ||
        item.disciplina.toLowerCase().includes(termo)
    );

    setTurmasFiltradas(filtradas);
  }

  // Renderiza cada card de turma.
  function renderCard({ item }) {
    return (
      <TouchableOpacity
        style={visual(styles.card)}
        activeOpacity={0.7}

// Abre os detalhes da turma selecionada e envia os identificadores necessários.
onPress={() =>
  navigation.navigate('TurmaEspecifica', {
    turmaId: item.id,
    professorId: professor.codigo,
  })
}

      >
        <Text style={visual(styles.cardTitulo)}>
          {item.turma} - {item.disciplina}
        </Text>

        <View style={visual(styles.infoRow)}>
          <Text style={visual(styles.label)}>Alunos:</Text>
          <Text style={visual(styles.valor)}>{item.alunos} alunos</Text>
        </View>

        <View style={visual(styles.infoRow)}>
          <Text style={visual(styles.label)}>Dias de aula:</Text>
          <Text style={visual(styles.valor)}>{item.dias}</Text>
        </View>

        <View style={visual(styles.infoRow)}>
          <Text style={visual(styles.label)}>Sala:</Text>
          <Text style={visual(styles.valor)}>{item.sala}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={visual(styles.container)}>
      <View
        style={visual([
          styles.mainWrapper,
          isTabletOrDesktop && styles.mainWrapperWide,
        ])}
      >
      <Text style={visual(styles.subtitulo)}>
        Professor: {professor?.nome ?? 'Não identificado'}
      </Text>

      <CampoPesquisa value={busca} onChangeText={handleBusca} placeholder="Pesquisar por turma ou disciplina..." style={visual({ marginBottom: spacing.lg })} />

      <FlatList
        data={turmasFiltradas}
        keyExtractor={(item) => item.associacaoId}
        renderItem={renderCard}
        contentContainerStyle={visual(styles.listaContainer)}
        ListEmptyComponent={
          <Text style={visual(styles.emptyText)}>
            Nenhuma turma encontrada para este professor.
          </Text>
        }
      />
      </View>
    </SafeAreaView>
  );
}

// Estilos da tela.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  mainWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
  },
  mainWrapperWide: {
    paddingHorizontal: spacing.xl,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
   inputBusca: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  listaContainer: {
    paddingBottom: 20,
    flexGrow: 1,
  },
    card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  label: {
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginRight: 6,
    fontSize: 14,
  },
  valor: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: spacing.md,
    fontSize: 16,
  },
});