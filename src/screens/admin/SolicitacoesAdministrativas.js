import { useState, useEffect } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import professores from '../../data/professores.json';
import aulas from '../../data/aulas.json';
import turmas from '../../data/turmas.json';
import disciplinas from '../../data/disciplinas.json';
import { carregarTurmas, adicionarTurma, salvarTurmas } from '../../utils/turmasStorage';
import { carregarEscolas, salvarEscolas } from '../../utils/escolasStorage';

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
  const { width } = useWindowDimensions();
  const isTabletOrDesktop = width >= breakpoints.tablet;

  const [solicitacoes, setSolicitacoes] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [pareceres, setPareceres] = useState({});

  async function carregarDados() {
    try {
      setCarregando(true);
      const dados = await carregarSolicitacoes();
      // Exibe apenas solicitações de aulas dos professores (ex: reposição e antecipação de aulas)
      const apenasAulas = (Array.isArray(dados) ? dados : []).filter(
        (s) => s.tipo === 'reposicao' || s.tipo === 'antecipacao' || s.aulaId || s.professorId
      );
      setSolicitacoes(apenasAulas);
    } catch (erro) {
      Alert.alert('Erro', erro.message);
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
    const justificativa = (pareceres[id] || '').trim();

    if (decisao === 'negada' && !justificativa) {
      Alert.alert('Atenção', 'Informe o motivo para negar a solicitação.');
      return;
    }

    try {
      const solicitacao = solicitacoes.find((s) => s.id === id);
      await responderSolicitacao(id, decisao, justificativa);

      // Ao aprovar, aplica a alteração no sistema conforme o tipo de solicitação
      if (decisao === 'aprovada' && solicitacao) {
        // Se for aprovação de PROJETO DE NOVA ESCOLA: salva nova escola e suas turmas no JSON
        if (solicitacao.tipo === 'projeto_nova_escola') {
          try {
            const escolasAtuais = await carregarEscolas();
            const novaEscolaId = `ESC${Date.now()}`;
            const novaEscola = {
              id: novaEscolaId,
              nome: solicitacao.escolaNome || solicitacao.dados?.nomeEscola || 'Nova Escola Estadual',
              codigo: String(Date.now()).slice(-6),
              cidade: solicitacao.dados?.municipio || 'Aracaju',
              municipio: solicitacao.dados?.municipio || 'Aracaju',
              estado: 'SE',
              uf: 'SE',
              bairro: solicitacao.dados?.bairro || 'Centro',
              endereco: `${solicitacao.dados?.bairro || 'Centro'}, ${solicitacao.dados?.municipio || 'Aracaju'}/SE`,
              seriesOfertadas: solicitacao.dados?.series,
              materiasOfertadas: solicitacao.dados?.disciplinas,
            };
            escolasAtuais.push(novaEscola);
            await salvarEscolas(escolasAtuais);

            // Se o projeto tinha turmas planejadas, adiciona cada uma em turmas.json
            if (Array.isArray(solicitacao.dados?.turmas) && solicitacao.dados.turmas.length > 0) {
              const turmasAtuais = await carregarTurmas();
              solicitacao.dados.turmas.forEach((t, i) => {
                turmasAtuais.push({
                  id: `TUR${Date.now()}_${i}`,
                  escolaId: novaEscolaId,
                  turma: t.nome,
                  sala: t.sala,
                  alunos: parseInt(t.alunos, 10) || 30,
                  turno: t.turno || 'Manhã',
                });
              });
              await salvarTurmas(turmasAtuais);
            }
          } catch (e) {
            console.warn('Erro ao salvar nova escola aprovada:', e.message);
          }
        } else if (solicitacao.tipo === 'turma' && solicitacao.dadosTurma) {
          try {
            const turmasExistentes = await carregarTurmas();
            const idx = turmasExistentes.findIndex((t) => t.id === solicitacao.dadosTurma.id);
            if (idx >= 0) {
              turmasExistentes[idx] = { ...turmasExistentes[idx], ...solicitacao.dadosTurma };
            } else {
              turmasExistentes.push(solicitacao.dadosTurma);
            }
            await salvarTurmas(turmasExistentes);
          } catch (e) {
            console.warn('Erro ao persistir turma aprovada:', e.message);
          }
        } else if (solicitacao.tipo === 'reposicao' || solicitacao.tipo === 'antecipacao') {
          const todasAulas = await carregarAulas();
          const aulaOriginal = todasAulas.find((a) => a.id === solicitacao.aulaId);

          const maiorNumero = todasAulas.reduce((maior, aula) => {
            const num = Number(String(aula.id).replace('AUL', '')) || 0;
            return Math.max(maior, num);
          }, 0);

          const novaAula = {
            id: `AUL${String(maiorNumero + 1).padStart(3, '0')}`,
            professorId: solicitacao.professorId,
            turmaId: aulaOriginal?.turmaId || 'TUR001',
            disciplinaId: aulaOriginal?.disciplinaId || 'DIS001',
            data: padronizarData(solicitacao.novaData),
            horario: solicitacao.novoHorario,
            sala: aulaOriginal?.sala || '101',
            status: 'agendada',
          };

          await adicionarAula(novaAula);
        }
      }

      Alert.alert(
        'Sucesso',
        decisao === 'aprovada'
          ? (solicitacao.tipo === 'projeto_nova_escola'
              ? 'Projeto aprovado pelo D.I.! A nova escola e suas turmas foram salvas e criadas no sistema.'
              : 'Solicitação aprovada e aplicada no sistema!')
          : 'Solicitação negada com sucesso.'
      );

      // Limpa o campo do parecer e recarrega os dados atualizados
      setPareceres((prev) => ({ ...prev, [id]: '' }));
      carregarDados();
    } catch (erro) {
      Alert.alert('Erro', erro.message);
    }
  }

  const pendentesCount = solicitacoes.filter((s) => s.status === 'pendente').length;

  const solicitacoesFiltradas = solicitacoes.filter((item) => {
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
    <ScrollView style={styles.container}>
      <View style={[styles.conteudo, isTabletOrDesktop && styles.conteudoWide]}>
        <Text style={styles.titulo}>Solicitações dos Professores</Text>

        <View style={styles.cardResumo}>
          <Text style={styles.textoResumo}>
            Pendentes de análise:{' '}
            <Text style={styles.destaqueResumo}>{pendentesCount}</Text>
          </Text>
        </View>

        <TextInput
          style={styles.inputBusca}
          placeholder="Pesquisar por professor, disciplina, turma..."
          placeholderTextColor="#8e8e93"
          value={busca}
          onChangeText={setBusca}
        />

        {carregando ? (
          <Text style={styles.textoVazio}>Carregando solicitações...</Text>
        ) : solicitacoesFiltradas.length === 0 ? (
          <Text style={styles.textoVazio}>Nenhuma solicitação encontrada.</Text>
        ) : (
          solicitacoesFiltradas.map((item) => {
            const dados = obterDadosExtras(item);
            const ehPendente = item.status === 'pendente';

            return (
              <View
                key={item.id}
                style={[styles.card, ehPendente && styles.cardPendente]}
              >
                <View style={styles.cabecalhoCard}>
                  <Text style={styles.tipo}>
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

                  <Text style={[styles.status, { color: corStatus(item.status) }]}>
                    ● {item.status}
                  </Text>
                </View>

                {item.escolaNome ? (
                  <Text style={styles.info}>
                    <Text style={styles.negrito}>Escola: </Text>
                    {item.escolaNome}
                  </Text>
                ) : null}

                {item.tipo === 'alteracao_curricular_escola' ? (
                  <View style={{ marginBottom: 8 }}>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Séries propostas: </Text>
                      {item.dados?.series || 'Não informado'}
                    </Text>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Matérias propostas: </Text>
                      {item.dados?.materias || 'Não informado'}
                    </Text>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Ementas propostas: </Text>
                      {item.dados?.ementas || 'Não informado'}
                    </Text>
                  </View>
                ) : item.tipo === 'turma' ? (
                  <View style={{ marginBottom: 8 }}>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Turma: </Text>
                      {item.dadosTurma?.turma || 'Não informado'} (Sala: {item.dadosTurma?.sala || 'N/A'})
                    </Text>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Capacidade / Alunos: </Text>
                      {item.dadosTurma?.alunos || 0}
                    </Text>
                    {item.dadosVinculoProfessor ? (
                      <Text style={styles.info}>
                        <Text style={styles.negrito}>Vínculo Professor: </Text>
                        {item.dadosVinculoProfessor.professor} ({item.dadosVinculoProfessor.disciplina})
                      </Text>
                    ) : null}
                  </View>
                ) : item.tipo === 'projeto_nova_escola' ? (
                  <View style={{ marginBottom: 8 }}>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Projeto: </Text>
                      {item.dados?.titulo || 'Criação de Unidade Escolar'}
                    </Text>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Localização: </Text>
                      {item.dados?.bairro}, {item.dados?.municipio}/SE
                    </Text>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Séries: </Text>
                      {item.dados?.series}
                    </Text>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Turmas propostas ({item.dados?.totalTurmas || 1}): </Text>
                      {Array.isArray(item.dados?.turmas)
                        ? item.dados.turmas.map((t) => `${t.nome} (${t.sala} · ${t.alunos} vagas)`).join(', ')
                        : item.dados?.turma || 'Turma única'}
                    </Text>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Disciplinas/Professores: </Text>
                      {item.dados?.disciplinas}
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Professor: </Text>
                      {dados.nomeProfessor}
                    </Text>

                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Disciplina: </Text>
                      {dados.nomeDisciplina}
                    </Text>

                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Turma: </Text>
                      {dados.nomeTurma}
                    </Text>

                    <Text style={styles.info}>
                      <Text style={styles.negrito}>Data e horário propostos: </Text>
                      {item.novaData} às {item.novoHorario}
                    </Text>
                  </>
                )}

                <Text style={styles.motivo}>
                  <Text style={styles.negrito}>Motivo do professor: </Text>
                  {item.motivo}
                </Text>

                {ehPendente ? (
                  <View style={styles.areaAcoes}>
                    <Text style={styles.labelParecer}>
                      Parecer (obrigatório se for negar):
                    </Text>

                    <TextInput
                      style={styles.inputParecer}
                      placeholder="Descreva o motivo ou observação..."
                      placeholderTextColor="#8e8e93"
                      value={pareceres[item.id] || ''}
                      onChangeText={(texto) =>
                        setPareceres((prev) => ({ ...prev, [item.id]: texto }))
                      }
                      multiline
                    />

                    <View style={styles.linhaBotoes}>
                      <Pressable
                        style={styles.botaoNegar}
                        onPress={() => responder(item.id, 'negada')}
                      >
                        <Text style={styles.textoBotao}>Negar</Text>
                      </Pressable>

                      <Pressable
                        style={styles.botaoAprovar}
                        onPress={() => responder(item.id, 'aprovada')}
                      >
                        <Text style={styles.textoBotao}>Aprovar</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.areaDecidida}>
                    <Text style={styles.infoDecisao}>
                      <Text style={styles.negrito}>Data da resposta: </Text>
                      {item.dataResposta || 'Não registrada'}
                    </Text>

                    {item.parecer ? (
                      <Text style={styles.infoDecisao}>
                        <Text style={styles.negrito}>Parecer do GUE: </Text>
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
