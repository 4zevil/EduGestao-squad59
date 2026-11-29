import { useVisual } from '../../components/common/Preferencias';
import professores from '../../data/professores.json';
import disciplinas from '../../data/disciplinas.json';
import DetalhesRecolhiveis from '../../components/common/DetalhesRecolhiveis';
import useDadosAcademicos from '../../utils/useDadosAcademicos';
import React, { useCallback, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CampoPesquisa, CampoTexto } from '../../components/common/Campos';
import { mostrarAviso } from '../../utils/avisos';
import { decidirMudancaAcademica } from '../../utils/mudancasAcademicas';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { carregarPedidosEdicao } from '../../utils/pedidosEdicaoStorage';



const FILTROS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'pendente', rotulo: 'Pendentes' },
  { id: 'aprovada', rotulo: 'Aprovadas' },
  { id: 'negada', rotulo: 'Negadas' },
];

function rotuloTipo(item) {
  if (item.tipo === 'edicao_turma' || item.acao === 'editar_turma') return 'Edição de Turma';
  if (item.tipo === 'criacao_turma' || item.acao === 'criar_turma') return 'Criação de Turma';
  if (item.tipo === 'alteracao_curricular' || item.tipo === 'alteracao_curricular_escola') return 'Alteração Curricular';
  return 'Mudança Acadêmica';
}

function corStatus(status) {
  if (status === 'aprovada') return '#16A34A';
  if (status === 'negada') return '#DC2626';
  return '#D97706';
}

function bgStatus(status) {
  if (status === 'aprovada') return '#DCFCE7';
  if (status === 'negada') return '#FEE2E2';
  return '#FEF3C7';
}

function corBordaStatus(status) {
  if (status === 'aprovada') return '#86EFAC';
  if (status === 'negada') return '#FECACA';
  return '#FDE68A';
}

export default function MudancasAcademicasDI({ navigation }) {
  const { visual, cor: corVisual } = useVisual();
  const { alunos } = useDadosAcademicos();
  const [pedidos, setPedidos] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todas');
  const [carregando, setCarregando] = useState(true);
  const [pareceres, setPareceres] = useState({});
  const [salvando, setSalvando] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregar() {
        try {
          setCarregando(true);
          const dados = await carregarPedidosEdicao();
          if (ativo) setPedidos(Array.isArray(dados) ? dados : []);
        } catch (e) {
          console.warn('Erro ao carregar mudanças acadêmicas:', e.message);
        } finally {
          if (ativo) setCarregando(false);
        }
      }

      carregar();
      return () => { ativo = false; };
    }, []),
  );

  async function responder(id, decisao) {
    const motivo = (pareceres[id] || '').trim();

    if (decisao === 'negada' && !motivo) {
      mostrarAviso('Motivo obrigatório', 'Informe o motivo antes de negar.');
      return;
    }

    setSalvando(id);
    Keyboard.dismiss();

    try {
      const atualizado = await decidirMudancaAcademica(id, decisao, motivo);
      setPedidos((lista) => lista.map((p) => p.id === id ? atualizado : p));
      setPareceres((lista) => ({ ...lista, [id]: '' }));
      mostrarAviso('Decisão salva', decisao === 'aprovada' ? 'Alterações aplicadas ao sistema.' : 'Pedido negado com o motivo registrado.');
    } catch (e) {
      mostrarAviso('Erro', e.message || 'Falha ao registrar decisão.');
    } finally {
      setSalvando(null);
    }
  }

  const filtrados = pedidos.filter((item) => {
    if (filtro !== 'todas' && item.status !== filtro) return false;
    const t = busca.toLowerCase().trim();
    if (!t) return true;
    return (
      item.escolaNome?.toLowerCase().includes(t) ||
      item.motivo?.toLowerCase().includes(t) ||
      item.tipo?.toLowerCase().includes(t) ||
      item.dadosTurma?.turma?.toLowerCase().includes(t) ||
      item.dados?.series?.toLowerCase().includes(t) ||
      item.dados?.materias?.toLowerCase().includes(t)
    );
  });

  const contPendente = pedidos.filter((p) => p.status === 'pendente').length;

  return (
    <SafeAreaView style={visual(styles.tela)} edges={['bottom']}>
      <StatusBar style={visual("dark")} />

      {/* Cabeçalho */}

      <Text style={visual(styles.descricao)}>
        Solicitações de edição enviadas pelo G.U.E: alterações curriculares, séries, ementas e turmas de escolas existentes. Aprove ou negue cada pedido abaixo.
      </Text>

      {/* Filtros */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={visual(styles.linhaFiltros)} contentContainerStyle={visual({ gap: 8, paddingHorizontal: 16, paddingBottom: 8 })}>
        {FILTROS.map((f) => (
          <Pressable
            key={f.id}
            style={visual([styles.chip, filtro === f.id && styles.chipAtivo])}
            onPress={() => setFiltro(f.id)}
          >
            <Text style={visual([styles.chipTexto, filtro === f.id && styles.chipTextoAtivo])}>
              {f.rotulo}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Busca */}
      <CampoPesquisa value={busca} onChangeText={setBusca} placeholder="Pesquisar por escola, turma, motivo..." style={visual({ marginHorizontal: 16, marginBottom: 8 })} />

      {/* Lista */}
      <ScrollView style={visual(styles.lista)} contentContainerStyle={visual(styles.listaConteudo)}>
        {carregando ? (
          <Text style={visual(styles.vazio)}>Carregando pedidos...</Text>
        ) : filtrados.length === 0 ? (
          <View style={visual(styles.vazioCard)}>
            <Ionicons name="checkmark-circle-outline" size={40} color={corVisual("#CBD5E1")} />
            <Text style={visual(styles.vazioTitulo)}>Nenhum pedido encontrado</Text>
            <Text style={visual(styles.vazioDescricao)}>
              Quando o G.U.E. enviar solicitações de edição de escolas ou turmas, elas aparecerão aqui para aprovação.
            </Text>
          </View>
        ) : (
          filtrados.map((item) => (
            <View key={item.id} style={visual(styles.card)}>
              {/* Cabeçalho do card */}
              <View style={visual(styles.cardCabecalho)}>
                <View style={visual([styles.tipoPilula, { backgroundColor: '#EFF6FF' }])}>
                  <Text style={visual([styles.tipoTexto, { color: '#1D4ED8' }])}>{rotuloTipo(item)}</Text>
                </View>
                <View style={visual([styles.statusBadge, { backgroundColor: bgStatus(item.status), borderColor: corBordaStatus(item.status) }])}>
                  <Text style={visual([styles.statusTexto, { color: corStatus(item.status) }])}>
                    {item.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Escola */}
              <Text style={visual(styles.nomeEscola)}>{item.escolaNome || 'Escola não identificada'}</Text>
              <Text style={visual(styles.dataInfo)}>Enviado em {item.dataCriacao || '—'} · {item.id}</Text>

              {/* Dados da turma */}
              {item.dadosTurma && (
                <View style={visual(styles.secaoDados)}>
                  <Text style={visual(styles.rotuloCampo)}>Turma proposta</Text>
                  <Text style={visual(styles.valorCampo)}>
                    {item.dadosTurma.turma} · {item.dadosTurma.sala || 'N/A'} · {item.dadosTurma.alunos || 0} alunos · {item.dadosTurma.turno || 'N/A'}
                  </Text>
                </View>
              )}

              {Array.isArray(item.vinculosProfessores) ? (
                <DetalhesRecolhiveis titulo={`Professores propostos (${item.vinculosProfessores.length})`}>
                  {item.vinculosProfessores.map((v) => <Text key={`${v.professorId}-${v.disciplinaId}`} style={visual(styles.valorCampo)}>{professores.find((p) => p.codigo === v.professorId)?.nome || v.professorId} · {disciplinas.find((d) => d.id === v.disciplinaId)?.nome || v.disciplinaId}</Text>)}
                </DetalhesRecolhiveis>
              ) : null}
              {Array.isArray(item.alunosIds) ? (
                <DetalhesRecolhiveis titulo={`Alunos propostos (${item.alunosIds.length})`}>
                  {item.alunosIds.map((id) => <Text key={id} style={visual(styles.valorCampo)}>{alunos.find((a) => a.id === id)?.nome || id}</Text>)}
                </DetalhesRecolhiveis>
              ) : null}
              {/* Dados curriculares */}
              {item.dados?.series && (
                <View style={visual(styles.secaoDados)}>
                  <Text style={visual(styles.rotuloCampo)}>Séries</Text>
                  <Text style={visual(styles.valorCampo)}>{item.dados.series}</Text>
                </View>
              )}
              {item.dados?.materias && (
                <View style={visual(styles.secaoDados)}>
                  <Text style={visual(styles.rotuloCampo)}>Disciplinas</Text>
                  <Text style={visual(styles.valorCampo)}>{item.dados.materias}</Text>
                </View>
              )}
              {item.dados?.ementas && (
                <View style={visual(styles.secaoDados)}>
                  <Text style={visual(styles.rotuloCampo)}>Ementas</Text>
                  <Text style={visual(styles.valorCampo)}>{item.dados.ementas}</Text>
                </View>
              )}

              {/* Justificativa */}
              <View style={visual(styles.secaoDados)}>
                <Text style={visual(styles.rotuloCampo)}>Justificativa do G.U.E.</Text>
                <Text style={visual(styles.valorCampo)}>{item.motivo || 'Não informada'}</Text>
              </View>

              {/* Parecer já emitido */}
              {item.status !== 'pendente' && (
                <View style={visual([styles.boxParecer, { backgroundColor: item.status === 'aprovada' ? '#F0FDF4' : '#FEF2F2', borderColor: corBordaStatus(item.status) }])}>
                  <Ionicons
                    name={item.status === 'aprovada' ? 'checkmark-circle-outline' : 'close-circle-outline'}
                    size={16}
                    color={corVisual(corStatus(item.status))}
                  />
                  <View style={visual({ flex: 1, marginLeft: 8 })}>
                    <Text style={visual([styles.parecerTitulo, { color: corStatus(item.status) }])}>
                      {item.status === 'aprovada' ? 'Aprovado pelo D.I.' : 'Negado pelo D.I.'}
                    </Text>
                    {item.parecer && item.parecer !== 'Aprovado pelo D.I.' ? <Text style={visual(styles.parecerTexto)}>{item.parecer}</Text> : null}
                    {item.dataResposta ? <Text style={visual(styles.parecerData)}>Respondido em {item.dataResposta}</Text> : null}
                  </View>
                </View>
              )}

              {/* Área de decisão (apenas para pendentes) */}
              {item.status === 'pendente' && (
                <View style={visual(styles.areaDecisao)}>
                  <CampoTexto
                    rotulo="Parecer / Motivo"
                    placeholder="Escreva o parecer ou motivo (obrigatório para negar)..."
                    multiline
                    numberOfLines={3}
                    value={pareceres[item.id] || ''}
                    onChangeText={(txt) => setPareceres((prev) => ({ ...prev, [item.id]: txt }))}
                  />
                  <View style={visual(styles.botoesDecisao)}>
                    <Pressable
                      style={visual([styles.btnDecisao, styles.btnNegar, salvando === item.id && { opacity: 0.6 }])}
                      onPress={() => responder(item.id, 'negada')}
                      disabled={salvando === item.id}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close-circle-outline" size={16} color={corVisual("#DC2626")} />
                      <Text style={visual(styles.btnNegarTexto)}>Negar</Text>
                    </Pressable>
                    <Pressable
                      style={visual([styles.btnDecisao, styles.btnAprovar, salvando === item.id && { opacity: 0.6 }])}
                      onPress={() => responder(item.id, 'aprovada')}
                      disabled={salvando === item.id}
                      accessibilityRole="button"
                    >
                      <Ionicons name="checkmark-circle-outline" size={16} color={corVisual("#FFFFFF")} />
                      <Text style={visual(styles.btnAprovarTexto)}>
                        {salvando === item.id ? 'Salvando...' : 'Aprovar'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E1E8F1',
    gap: 10,
  },
  btnVoltar: {
    padding: 6,
  },
  tituloCabecalho: {
    flex: 1,
  },
  rotuloCabecalho: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2457C5',
    letterSpacing: 1.5,
  },
  tituloPagina: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172B4D',
  },
  badgePendente: {
    backgroundColor: '#FEF3C7',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  badgePendenteTexto: {
    fontSize: 13,
    fontWeight: '800',
    color: '#B45309',
  },
  descricao: {
    fontSize: 12,
    color: '#64748B',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    lineHeight: 17,
  },
  linhaFiltros: {
    flexGrow: 0,
    marginVertical: 8,
  },
  chip: {
    minHeight: 44, justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  chipAtivo: {
    backgroundColor: '#2457C5',
  },
  chipTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  chipTextoAtivo: {
    color: '#FFFFFF',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: '#1E293B',
  },
  lista: {
    flex: 1,
  },
  listaConteudo: {
    padding: 16,
    gap: 12,
    paddingBottom: 32,
  },
  vazio: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 24,
  },
  vazioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  vazioTitulo: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
  },
  vazioDescricao: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E1E8F1',
    gap: 10,
    shadowColor: '#19365C',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tipoPilula: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  tipoTexto: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusTexto: {
    fontSize: 10,
    fontWeight: '800',
  },
  nomeEscola: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172B4D',
  },
  dataInfo: {
    fontSize: 10,
    color: '#94A3B8',
  },
  secaoDados: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    gap: 2,
  },
  rotuloCampo: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  valorCampo: {
    fontSize: 13,
    color: '#1E293B',
    lineHeight: 18,
  },
  boxParecer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    gap: 8,
  },
  parecerTitulo: {
    fontSize: 12,
    fontWeight: '700',
  },
  parecerTexto: {
    fontSize: 12,
    color: '#374151',
    marginTop: 2,
  },
  parecerData: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
  areaDecisao: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  rotuloDecisao: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputParecer: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1E293B',
    textAlignVertical: 'top',
    minHeight: 72,
  },
  botoesDecisao: {
    flexDirection: 'row',
    gap: 10,
  },
  btnDecisao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  btnNegar: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  btnNegarTexto: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 14,
  },
  btnAprovar: {
    backgroundColor: '#16A34A',
  },
  btnAprovarTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
