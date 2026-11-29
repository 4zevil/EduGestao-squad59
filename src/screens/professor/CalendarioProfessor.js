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

import aulas from '../../data/aulas.json';
import turmas from '../../data/turmas.json';
import disciplinas from '../../data/disciplinas.json';
import { carregarAulas } from '../../utils/aulasStorage';

import {
  colors,
  spacing,
  borderRadius,
  layout,
  breakpoints,
} from '../../styles/theme';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril',
  'Maio', 'Junho', 'Julho', 'Agosto',
  'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const DIAS_SEMANA = [
  'Domingo', 'Segunda-feira', 'Terça-feira',
  'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado',
];

function normalizarData(dataString) {
  if (!dataString) return '';
  const limpa = String(dataString).trim();
  if (limpa.includes('/')) {
    const partes = limpa.split('/');
    if (partes.length === 3) {
      return `${partes[2]}-${partes[1].padStart(2, '0')}-${partes[0].padStart(2, '0')}`;
    }
  }
  return limpa;
}

export default function CalendarioProfessor({
    navigation,
    professorId = 'PROF123',
    onAbrirAula,
  }) {
  const { visual } = useVisual();
  const { width } = useWindowDimensions();
  const isTabletOrDesktop = width >= breakpoints.tablet;
  const hoje = new Date();

  const [listaAulas, setListaAulas] = useState(aulas);
  const [mes, setMes] = useState(hoje.getMonth());
  const [ano, setAno] = useState(hoje.getFullYear());
  const [dataSelecionada, setDataSelecionada] = useState(
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
  );

  useEffect(() => {
    async function buscarAulas() {
      try {
        const dados = await carregarAulas();
        if (Array.isArray(dados)) {
          setListaAulas(dados);
        }
      } catch (e) {
        // Fallback em memória
      }
    }

    buscarAulas();

    const unsubscribe = navigation?.addListener
      ? navigation.addListener('focus', buscarAulas)
      : null;

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [navigation]);

  const primeiroDia = new Date(ano, mes, 1).getDay();
  const quantidadeDias = new Date(ano, mes + 1, 0).getDate();

  const aulasDoProfessor = listaAulas
    .filter((aula) => aula.professorId === professorId && aula.status === 'agendada')
    .map((aula) => ({ ...aula, data: normalizarData(aula.data) }));

  const aulasDaData = aulasDoProfessor.filter(
    (aula) => aula.data === dataSelecionada
  );

  function mudarMes(direcao) {
    const novaData = new Date(ano, mes + direcao, 1);
    setMes(novaData.getMonth());
    setAno(novaData.getFullYear());
  }

  function formatarData(data) {
    const [anoData, mesData, diaData] = data.split('-').map(Number);
    const texto = new Date(anoData, mesData - 1, diaData).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

   return (
    <ScrollView style={visual(styles.container)}>
      <View
        style={visual([
          styles.mainWrapper,
          isTabletOrDesktop && styles.mainWrapperWide,
        ])}
      >
        <View style={visual(styles.calendario)}>
        <View style={visual(styles.navegacao)}>
          <Pressable onPress={() => mudarMes(-1)} style={visual(styles.seta)}>
            <Text style={visual(styles.textoSeta)}>‹</Text>
          </Pressable>

          <Text style={visual(styles.titulo)}>
            {MESES[mes]} de {ano}
          </Text>

          <Pressable onPress={() => mudarMes(1)} style={visual(styles.seta)}>
            <Text style={visual(styles.textoSeta)}>›</Text>
          </Pressable>
        </View>

        <View style={visual(styles.grade)}>
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((dia, indice) => (
            <Text key={`${dia}-${indice}`} style={visual(styles.nomeDia)}>
              {dia}
            </Text>
          ))}

          {Array.from({ length: primeiroDia }, (_, indice) => (
            <View key={`vazio-${indice}`} style={visual(styles.celula)} />
          ))}

          {Array.from({ length: quantidadeDias }, (_, indice) => {
            const dia = indice + 1;
            const data = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

            const temAula = aulasDoProfessor.some(
              (aula) => aula.data === data
            );

            const selecionado = data === dataSelecionada;

            return (
              <Pressable
                key={data}
                onPress={() => setDataSelecionada(data)}
                style={visual([
                  styles.celula,
                  temAula && styles.diaComAula,
                  selecionado && styles.diaSelecionado,
                ])}
              >
                <Text
                  style={visual([
                    styles.numeroDia,
                    selecionado && styles.textoSelecionado,
                  ])}
                >
                  {dia}
                </Text>

                {temAula && (
                  <View
                    style={visual([
                      styles.ponto,
                      selecionado && styles.pontoSelecionado,
                    ])}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={visual(styles.secaoAulas)}>
        <Text style={visual(styles.dataTitulo)}>
          {formatarData(dataSelecionada)}
        </Text>

        {aulasDaData.length === 0 ? (
          <Text style={visual(styles.vazio)}>
            Nenhuma aula programada neste dia.
          </Text>
        ) : (
          aulasDaData
            .slice()
            .sort((a, b) => a.horario.localeCompare(b.horario))
            .map((aula) => {
              const turma = turmas.find(
  (item) =>
    item.id === aula.turmaId ||
    item.codigo === aula.turmaId
);
              const disciplina = disciplinas.find(
                (item) => item.id === aula.disciplinaId
              );

              return (
                <Pressable
                  key={aula.id}
                  style={visual(styles.card)}
                  onPress={() => onAbrirAula?.(aula)}
                >
                  <View style={visual(styles.horario)}>
                    <Text style={visual(styles.horarioTexto)}>{aula.horario}</Text>
                  </View>

                  <View style={visual(styles.conteudoCard)}>
                    <Text style={visual(styles.disciplina)}>
                      {disciplina?.nome ?? 'Disciplina'}
                    </Text>
                   {/* Exibe o nome da turma conforme a estrutura do JSON. */}
<Text style={visual(styles.turma)}>
  {turma?.turma ?? turma?.nome ?? turma?.nomeTurma ?? 'Turma não encontrada'}
</Text>
                    <Text style={visual(styles.sala)}>Sala {aula.sala}</Text>
                  </View>

                  <Text style={visual(styles.setaCard)}>›</Text>
                </Pressable>
              );
            })
        )}
       </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  mainWrapper: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.sm,
  },
  mainWrapperWide: {
    paddingHorizontal: spacing.lg,
  },
  calendario: {
    backgroundColor: colors.surface,
    margin: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  navegacao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  titulo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.primary,
  },
  seta: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  textoSeta: {
    fontSize: 30,
    color: colors.primary,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  nomeDia: {
    width: '14.2857%',
    textAlign: 'center',
    fontWeight: 'bold',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  celula: {
    width: '14.2857%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    marginBottom: spacing.xs,
  },
  numeroDia: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  diaComAula: {
    backgroundColor: colors.primaryLight,
  },
  diaSelecionado: {
    backgroundColor: colors.primary,
  },
  textoSelecionado: {
    color: colors.surface,
    fontWeight: 'bold',
  },
  ponto: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.primary,
    position: 'absolute',
    bottom: 4,
  },
  pontoSelecionado: {
    backgroundColor: colors.surface,
  },
  secaoAulas: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  dataTitulo: {
    fontSize: 21,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  vazio: {
    color: colors.textSecondary,
    paddingVertical: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  horario: {
    backgroundColor: colors.primaryLight,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    marginRight: spacing.sm,
  },
  horarioTexto: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  conteudoCard: {
    flex: 1,
  },
  disciplina: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  turma: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  sala: {
    color: colors.textSecondary,
    marginTop: 4,
    fontSize: 12,
  },
  setaCard: {
    fontSize: 24,
    color: colors.textSecondary,
    marginLeft: 8,
  },
});
