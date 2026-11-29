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
import { CampoPesquisa, CampoTexto } from '../../components/common/Campos';
import { mostrarAviso } from '../../utils/avisos';

import professores from '../../data/professores.json';
import aulasIniciais from '../../data/aulas.json';
import turmasIniciais from '../../data/turmas.json';
import { carregarTurmas } from '../../utils/turmasStorage';
import disciplinas from '../../data/disciplinas.json';

import {
  carregarSolicitacoes,
  responderSolicitacao,
} from '../../utils/solicitacoesStorage';
import {
  carregarAulas,
  adicionarAula,
} from '../../utils/aulasStorage';

import {
  colors,
  spacing,
  borderRadius,
  breakpoints,
} from '../../styles/theme';

// Converte data para o formato AAAA-MM-DD caso tenha sido digitada como DD/MM/AAAA
function padronizarData(dataString) {
  if (!dataString) return '';
  const limpa = String(dataString).trim();
  if (limpa.includes('/')) {
    const partes = limpa.split('/');
    if (partes.length === 3) {
      const dia = partes[0].padStart(2, '0');
      const mes = partes[1].padStart(2, '0');
      const ano = partes[2];
      return `${ano}-${mes}-${dia}`;
    }
  }
  return limpa;
}

export default function SolicitacoesAdministrativas({ navigation }) {
  const { visual } = useVisual();
  const { width } = useWindowDimensions();
  const isTabletOrDesktop = width >= breakpoints.tablet;

  const [solicitacoes, setSolicitacoes] = useState([]);
  const [busca, setBusca] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [tipoFiltro, setTipoFiltro] = useState('todas');
  const [carregando, setCarregando] = useState(true);
  const [pareceres, setPareceres] = useState({});
  const [aulas, setAulas] = useState(aulasIniciais);
  const [turmas, setTurmas] = useState(turmasIniciais);

  async function carregarDados() {
    try {
      setCarregando(true);
      const dados = await carregarSolicitacoes();
      // Exibe apenas solicitações de aulas dos professores (ex: reposição e antecipação de aulas)
      const apenasAulas = (Array.isArray(dados) ? dados : []).filter(
        (s) => s.tipo === 'reposicao' || s.tipo === 'antecipacao' || s.aulaId || s.professorId
      );
      setSolicitacoes(apenasAulas);
      const [listaAulas, listaTurmas] = await Promise.all([
        carregarAulas().catch(() => aulasIniciais),
        carregarTurmas(),
      ]);
      if (Array.isArray(listaAulas)) setAulas(listaAulas);
      if (Array.isArray(listaTurmas)) setTurmas(listaTurmas);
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
  }, [navigation]);

  function obterDadosExtras(item) {
    const professor = professores.find((p) => p.codigo === item.professorId);
    const aula = aulas.find((a) => a.id === item.aulaId);
    const turma = turmas.find((t) => t.id === aula?.turmaId);
    const disciplina = disciplinas.find((d) => d.id === aula?.disciplinaId);

    return {
      nomeProfessor: professor?.nome || item.professorId,
      nomeDisciplina: disciplina?.nome || 'Não identificada',
      nomeTurma: turma?.turma || 'Não identificada',
    };
  }

  function corStatus(status) {
    if (status === 'aprovada') return '#15803D';
    if (status === 'negada') return '#DC2626';
    return '#D97706';
  }

  async function responder(id, decisao) {
    if (salvando) return;
    const justificativa = (pareceres[id] || '').trim();

    if (decisao === 'negada' && !justificativa) {
      mostrarAviso('Atenção', 'Informe o motivo para negar a solicitação.');
      return;
    }

    setSalvando(true);
    try {
      const solicitacao = solicitacoes.find((s) => s.id === id);
      if (!solicitacao || solicitacao.status !== 'pendente') throw new Error('Solicitação já analisada.');

      // Ao aprovar reposição ou antecipação, cria a nova aula no calendário do professor
      if (decisao === 'aprovada' && solicitacao) {
        if (solicitacao.tipo === 'reposicao' || solicitacao.tipo === 'antecipacao') {
          const todasAulas = await carregarAulas();
          const aulaOriginal = todasAulas.find((a) => a.id === solicitacao.aulaId);

          if (!aulaOriginal) throw new Error('Aula original não encontrada.');

          const novaAula = {
            id: `AUL-${solicitacao.id}`,
            professorId: solicitacao.professorId,
            turmaId: aulaOriginal?.turmaId || 'TUR001',
            disciplinaId: aulaOriginal?.disciplinaId || 'DIS001',
            data: padronizarData(solicitacao.novaData),
            horario: solicitacao.novoHorario,
            sala: aulaOriginal?.sala || '101',
            status: 'agendada',
          };

          if (!todasAulas.some((aula) => aula.id === novaAula.id)) await adicionarAula(novaAula);
        }
      }

      await responderSolicitacao(id, decisao, justificativa);
      mostrarAviso(
        'Sucesso',
        decisao === 'aprovada'
          ? 'Solicitação aprovada. A nova aula foi adicionada ao calendário do professor.'
          : 'Solicitação negada com sucesso.'
      );

      // Limpa o campo do parecer e recarrega os dados atualizados
      setPareceres((prev) => ({ ...prev, [id]: '' }));
      carregarDados();
    } catch (erro) {
      mostrarAviso('Erro', erro.message);
    } finally {
      setSalvando(false);
    }
  }

  const pendentesCount = solicitacoes.filter((s) => s.status === 'pendente').length;

  const solicitacoesFiltradas = solicitacoes.filter((item) => {
    if (tipoFiltro !== 'todas' && item.tipo !== tipoFiltro) return false;
    const termo = busca.toLowerCase().trim();
    const dados = obterDadosExtras(item);

    return (
      item.tipo?.toLowerCase().includes(termo) ||
      item.status?.toLowerCase().includes(termo) ||
      dados.nomeProfessor.toLowerCase().includes(termo) ||
      dados.nomeDisciplina.toLowerCase().includes(termo) ||
      dados.nomeTurma.toLowerCase().includes(termo) ||
      item.motivo?.toLowerCase().includes(termo)
    );
  });

  return (
    <ScrollView style={visual(styles.container)}>
      <View style={visual([styles.conteudo, isTabletOrDesktop && styles.conteudoWide])}>
        <View style={visual(styles.cardResumo)}>
          <Text style={visual(styles.textoResumo)}>
            Pendentes de análise:{' '}
            <Text style={visual(styles.destaqueResumo)}>{pendentesCount}</Text>
          </Text>
        </View>

        <CampoPesquisa value={busca} onChangeText={setBusca} placeholder="Pesquisar por professor, disciplina, turma..." style={visual({ marginBottom: spacing.lg })} />

        <View style={visual({ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 })}>
          {['todas', 'reposicao', 'antecipacao'].map((tipo) => (
            <Pressable key={tipo} accessibilityRole="button" accessibilityState={{ selected: tipoFiltro === tipo }} onPress={() => setTipoFiltro(tipo)} style={visual({ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, backgroundColor: tipoFiltro === tipo ? '#2457C5' : '#E8EEFA' })}>
              <Text style={visual({ color: tipoFiltro === tipo ? '#FFFFFF' : '#2457C5' })}>{tipo === 'todas' ? 'Todas' : tipo === 'reposicao' ? 'Reposição' : 'Antecipação'}</Text>
            </Pressable>
          ))}
        </View>
        {carregando ? (
          <Text style={visual(styles.textoVazio)}>Carregando solicitações...</Text>
        ) : solicitacoesFiltradas.length === 0 ? (
          <Text style={visual(styles.textoVazio)}>Nenhuma solicitação encontrada.</Text>
        ) : (
          solicitacoesFiltradas.map((item) => {
            const dados = obterDadosExtras(item);
            const ehPendente = item.status === 'pendente';

            return (
              <View
                key={item.id}
                style={visual([styles.card, ehPendente && styles.cardPendente])}
              >
                <View style={visual(styles.cabecalhoCard)}>
                  <Text style={visual(styles.tipo)}>
                    {item.tipo === 'reposicao'
                      ? 'Reposição de aula'
                      : item.tipo === 'antecipacao'
                      ? 'Antecipação de aula'
                      : item.tipo === 'turma'
                      ? (item.acao === 'editar_turma' ? 'Edição de Turma' : 'Criação de Turma')
                      : item.tipo === 'alteracao_curricular_escola'
                      ? 'Alteração Curricular de Escola'
                      : item.tipo === 'projeto_nova_escola'
                      ? 'Projeto de Criação de Nova Escola'
                      : (item.tipo || 'Solicitação')}
                  </Text>

                  <Text style={visual([styles.status, { color: corStatus(item.status) }])}>
                    {item.status}
                  </Text>
                </View>

                {item.escolaNome ? (
                  <Text style={visual(styles.info)}>
                    <Text style={visual(styles.negrito)}>Escola: </Text>
                    {item.escolaNome}
                  </Text>
                ) : null}

                {item.tipo === 'alteracao_curricular_escola' ? (
                  <View style={visual({ marginBottom: 8 })}>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Séries propostas: </Text>
                      {item.dados?.series || 'Não informado'}
                    </Text>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Matérias propostas: </Text>
                      {item.dados?.materias || 'Não informado'}
                    </Text>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Ementas propostas: </Text>
                      {item.dados?.ementas || 'Não informado'}
                    </Text>
                  </View>
                ) : item.tipo === 'turma' ? (
                  <View style={visual({ marginBottom: 8 })}>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Turma: </Text>
                      {item.dadosTurma?.turma || 'Não informado'} (Sala: {item.dadosTurma?.sala || 'N/A'})
                    </Text>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Capacidade / Alunos: </Text>
                      {item.dadosTurma?.alunos || 0}
                    </Text>
                    {item.dadosVinculoProfessor ? (
                      <Text style={visual(styles.info)}>
                        <Text style={visual(styles.negrito)}>Vínculo Professor: </Text>
                        {item.dadosVinculoProfessor.professor} ({item.dadosVinculoProfessor.disciplina})
                      </Text>
                    ) : null}
                  </View>
                ) : item.tipo === 'projeto_nova_escola' ? (
                  <View style={visual({ marginBottom: 8 })}>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Projeto: </Text>
                      {item.dados?.titulo || 'Criação de Unidade Escolar'}
                    </Text>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Localização: </Text>
                      {item.dados?.bairro}, {item.dados?.municipio}/SE
                    </Text>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Séries: </Text>
                      {item.dados?.series}
                    </Text>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Turmas propostas ({item.dados?.totalTurmas || 1}): </Text>
                      {Array.isArray(item.dados?.turmas)
                        ? item.dados.turmas.map((t) => `${t.nome} (${t.sala} · ${t.alunos} vagas)`).join(', ')
                        : item.dados?.turma || 'Turma única'}
                    </Text>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Disciplinas/Professores: </Text>
                      {item.dados?.disciplinas}
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Professor: </Text>
                      {dados.nomeProfessor}
                    </Text>

                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Disciplina: </Text>
                      {dados.nomeDisciplina}
                    </Text>

                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Turma: </Text>
                      {dados.nomeTurma}
                    </Text>

                    <Text style={visual(styles.info)}>
                      <Text style={visual(styles.negrito)}>Data e horário propostos: </Text>
                      {item.novaData} às {item.novoHorario}
                    </Text>
                  </>
                )}

                <Text style={visual(styles.motivo)}>
                  <Text style={visual(styles.negrito)}>Motivo do professor: </Text>
                  {item.motivo}
                </Text>

                {ehPendente ? (
                  <View style={visual(styles.areaAcoes)}>
                    <CampoTexto
                      rotulo="Parecer (obrigatório se for negar)"
                      placeholder="Descreva o motivo ou observação..."
                      value={pareceres[item.id] || ''}
                      onChangeText={(texto) =>
                        setPareceres((prev) => ({ ...prev, [item.id]: texto }))
                      }
                      multiline
                    />

                    <View style={visual(styles.linhaBotoes)}>
                      <Pressable
                        style={visual(styles.botaoNegar)}
                        disabled={salvando} onPress={() => responder(item.id, 'negada')}
                      >
                        <Text style={visual(styles.textoBotao)}>Negar</Text>
                      </Pressable>

                      <Pressable
                        style={visual(styles.botaoAprovar)}
                        onPress={() => responder(item.id, 'aprovada')}
                      >
                        <Text style={visual(styles.textoBotao)}>Aprovar</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={visual(styles.areaDecidida)}>
                    <Text style={visual(styles.infoDecisao)}>
                      <Text style={visual(styles.negrito)}>Data da resposta: </Text>
                      {item.dataResposta || 'Não registrada'}
                    </Text>

                    {item.parecer ? (
                      <Text style={visual(styles.infoDecisao)}>
                        <Text style={visual(styles.negrito)}>Parecer do GUE: </Text>
                        {item.parecer}
                      </Text>
                    ) : null}
                  </View>
                )}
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
    marginBottom: spacing.md,
  },
  cardResumo: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textoResumo: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  destaqueResumo: {
    fontWeight: 'bold',
    color: '#D97706',
  },
  inputBusca: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: 16,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    color: colors.textPrimary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardPendente: {
    borderLeftWidth: 4,
    borderLeftColor: '#D97706',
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
    color: '#475569',
    fontSize: 14,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  negrito: {
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  areaAcoes: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  labelParecer: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  inputParecer: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    fontSize: 14,
    marginBottom: spacing.md,
    color: colors.textPrimary,
    minHeight: 50,
  },
  linhaBotoes: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  botaoNegar: {
    flex: 1,
    backgroundColor: '#DC2626',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  botaoAprovar: {
    flex: 1,
    backgroundColor: '#15803D',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  textoBotao: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  areaDecidida: {
    marginTop: spacing.xs,
    padding: spacing.sm,
    backgroundColor: '#F8FAFC',
    borderRadius: borderRadius.md,
  },
  infoDecisao: {
    fontSize: 13,
    color: '#475569',
    marginTop: 2,
  },
  textoVazio: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: spacing.xl,
    fontSize: 15,
  },
});
