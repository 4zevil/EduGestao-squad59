import { useVisual } from '../../components/common/Preferencias';

import { useState, useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { CampoPesquisa } from '../../components/common/Campos';
import { mostrarAviso } from '../../utils/avisos';


import aulas from '../../data/aulas.json';
import turmas from '../../data/turmas.json';
import disciplinas from '../../data/disciplinas.json';

import { carregarSolicitacoes } from '../../utils/solicitacoesStorage';

import {
  colors,
  spacing,
  borderRadius,
  breakpoints,
} from '../../styles/theme';

export default function SolicitacoesProfessor({ navigation, professor }) {
  const { visual } = useVisual();
  const { width } = useWindowDimensions();
  const isTabletOrDesktop = width >= breakpoints.tablet;

  const [solicitacoes, setSolicitacoes] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);

  async function carregarDados() {
    try {
      const dados = await carregarSolicitacoes();

      const minhasSolicitacoes = dados.filter(
        (item) => item.professorId === professor.codigo
      );

      setSolicitacoes(minhasSolicitacoes);
    } catch (erro) {
      mostrarAviso('Erro', erro.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();

    const unsubscribe = navigation.addListener('focus', carregarDados);

    return unsubscribe;
  }, [navigation, professor]);

  const solicitacoesFiltradas = solicitacoes.filter((item) => {
    const termo = busca.toLowerCase().trim();
    const aula = aulas.find((a) => a.id === item.aulaId);
    const disciplina = disciplinas.find(
      (d) => d.id === aula?.disciplinaId
    );

    return (
      item.tipo?.toLowerCase().includes(termo) ||
      item.status?.toLowerCase().includes(termo) ||
      disciplina?.nome.toLowerCase().includes(termo)
    );
  });

  function obterDadosAula(aulaId) {
    const aula = aulas.find((item) => item.id === aulaId);

    if (!aula) return null;

    const turma = turmas.find((item) => item.id === aula.turmaId);
    const disciplina = disciplinas.find(
      (item) => item.id === aula.disciplinaId
    );

    return { aula, turma, disciplina };
  }

  function corStatus(status) {
    if (status === 'aprovada') return '#15803D';
    if (status === 'negada') return '#DC2626';
    return '#D97706';
  }

  return (
    <ScrollView style={visual(styles.container)}>
      <View
        style={visual([
          styles.conteudo,
          isTabletOrDesktop && styles.conteudoWide,
        ])}
      >
        <Pressable
          style={visual(styles.botaoNova)}
          onPress={() =>
            navigation.navigate('NovaSolicitacao', { professor })
          }
        >
          <Text style={visual(styles.textoBotaoNova)}>
            + Nova solicitação
          </Text>
        </Pressable>

        <CampoPesquisa value={busca} onChangeText={setBusca} placeholder="Pesquisar solicitações..." style={visual({ marginBottom: spacing.lg })} />

        {carregando ? (
          <Text style={visual(styles.textoVazio)}>Carregando solicitações...</Text>
        ) : solicitacoesFiltradas.length === 0 ? (
          <Text style={visual(styles.textoVazio)}>
            Nenhuma solicitação encontrada.
          </Text>
        ) : (
          solicitacoesFiltradas.map((item) => {
            const dados = obterDadosAula(item.aulaId);

            return (
              <View key={item.id} style={visual(styles.card)}>
                <View style={visual(styles.cabecalhoCard)}>
                  <Text style={visual(styles.tipo)}>
                    {item.tipo === 'reposicao'
                      ? 'Reposição de aula'
                      : 'Antecipação de aula'}
                  </Text>

                  <Text
                    style={visual([
                      styles.status,
                      { color: corStatus(item.status) },
                    ])}
                  >
                    {item.status}
                  </Text>
                </View>

                <Text style={visual(styles.info)}>
                  Aula: {dados?.disciplina?.nome || 'Não identificada'}
                </Text>

                <Text style={visual(styles.info)}>
                  Turma: {dados?.turma?.turma || 'Não identificada'}
                </Text>

                <Text style={visual(styles.info)}>
                  Nova data: {item.novaData}
                </Text>

                <Text style={visual(styles.info)}>
                  Novo horário: {item.novoHorario}
                </Text>

                <Text style={visual(styles.motivo)}>
                  Motivo: {item.motivo}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  conteudo: {
    padding: spacing.lg,
  },
  conteudoWide: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  botaoNova: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  textoBotaoNova: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  inputBusca: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: 16,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cabecalhoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  tipo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  status: {
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  info: {
    color: colors.textPrimary,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
  motivo: {
    color: '#64748B',
    fontSize: 14,
    marginTop: spacing.sm,
  },
  textoVazio: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: spacing.xl,
    fontSize: 15,
  },
});
