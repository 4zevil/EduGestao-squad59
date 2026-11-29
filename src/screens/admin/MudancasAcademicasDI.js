import React, { useCallback, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { mostrarAviso } from '../../utils/avisos';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import {
  carregarPedidosEdicao,
  responderPedidoEdicao,
  salvarPedidosEdicao,
} from '../../utils/pedidosEdicaoStorage';
import { carregarEscolas, salvarEscolas } from '../../utils/escolasStorage';
import { carregarTurmas, salvarTurmas } from '../../utils/turmasStorage';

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
      const pedidoOriginal = pedidos.find((p) => p.id === id);
      await responderPedidoEdicao(id, decisao, motivo);
      let falhaAplicacao = '';

      // Ao aprovar: aplica as mudanças efetivamente nos JSONs
      if (decisao === 'aprovada' && pedidoOriginal) {
        const tipo = pedidoOriginal.tipo || pedidoOriginal.acao;

        // Aprovação de alteração curricular: atualiza a escola
        if (tipo === 'alteracao_curricular' || tipo === 'alteracao_curricular_escola' || pedidoOriginal.acao === 'editar_curriculo') {
          try {
            const escolas = await carregarEscolas();
            const idx = escolas.findIndex((e) => e.id === pedidoOriginal.escolaId);
            if (idx !== -1) {
              if (pedidoOriginal.dados?.series) escolas[idx].seriesOfertadas = pedidoOriginal.dados.series;
              if (pedidoOriginal.dados?.materias) escolas[idx].materiasOfertadas = pedidoOriginal.dados.materias;
              if (pedidoOriginal.dados?.ementas) escolas[idx].ementas = pedidoOriginal.dados.ementas;
              await salvarEscolas(escolas);
            }
          } catch (e) {
            falhaAplicacao = e.message;
          }
        }

        // Aprovação de criação de turma: adiciona turma
        if (tipo === 'criacao_turma' || pedidoOriginal.acao === 'criar_turma') {
          try {
            const turmas = await carregarTurmas();
            const nova = {
              id: pedidoOriginal.turmaId || `TUR${Date.now()}`,
              escolaId: pedidoOriginal.escolaId,
              turma: pedidoOriginal.dadosTurma?.turma || '',
              sala: pedidoOriginal.dadosTurma?.sala || '',
              alunos: pedidoOriginal.dadosTurma?.alunos || 0,
              turno: pedidoOriginal.dadosTurma?.turno || 'Manhã',
            };
            turmas.push(nova);
            await salvarTurmas(turmas);
          } catch (e) {
            falhaAplicacao = e.message;
          }
        }

        // Aprovação de edição de turma: atualiza turma existente
        if (tipo === 'edicao_turma' || pedidoOriginal.acao === 'editar_turma') {
          try {
            const turmas = await carregarTurmas();
            const idx = turmas.findIndex((t) => t.id === pedidoOriginal.turmaId);
            if (idx !== -1 && pedidoOriginal.dadosTurma) {
              turmas[idx] = { ...turmas[idx], ...pedidoOriginal.dadosTurma };
              await salvarTurmas(turmas);
            }
          } catch (e) {
            falhaAplicacao = e.message;
          }
        }
      }

      // Atualiza lista local
      setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, status: decisao, parecer: motivo || (decisao === 'aprovada' ? 'Aprovado pelo D.I.' : ''), dataResposta: new Date().toLocaleDateString('pt-BR') } : p)));
      setPareceres((prev) => ({ ...prev, [id]: '' }));

      if (falhaAplicacao) {
        mostrarAviso('Atenção', `A decisão foi registrada, mas a alteração não foi aplicada: ${falhaAplicacao}`);
      } else {
        mostrarAviso(
          decisao === 'aprovada' ? 'Aprovado' : 'Negado',
          decisao === 'aprovada'
            ? 'Mudança acadêmica aprovada e aplicada ao sistema.'
            : 'Mudança acadêmica negada com sucesso.',
        );
      }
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
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <Pressable onPress={() => navigation.goBack()} style={styles.btnVoltar} accessibilityRole="button">
          <Ionicons name="arrow-back" size={22} color="#2457C5" />
        </Pressable>
        <View style={styles.tituloCabecalho}>
          <Text style={styles.rotuloCabecalho}>D.I.</Text>
          <Text style={styles.tituloPagina}>Mudanças Acadêmicas</Text>
        </View>
        {contPendente > 0 && (
          <View style={styles.badgePendente}>
            <Text style={styles.badgePendenteTexto}>{contPendente}</Text>
          </View>
        )}
      </View>

      <Text style={styles.descricao}>
        Solicitações de edição enviadas pelo G.U.E: alterações curriculares, séries, ementas e turmas de escolas existentes. Aprove ou negue cada pedido abaixo.
      </Text>

      {/* Filtros */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.linhaFiltros} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
        {FILTROS.map((f) => (
          <Pressable
            key={f.id}
            style={[styles.chip, filtro === f.id && styles.chipAtivo]}
            onPress={() => setFiltro(f.id)}
          >
            <Text style={[styles.chipTexto, filtro === f.id && styles.chipTextoAtivo]}>
              {f.rotulo}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Busca */}
      <View style={styles.inputContainer}>
        <Ionicons name="search-outline" size={16} color="#94A3B8" style={{ marginRight: 6 }} />
        <TextInput
          style={styles.input}
          placeholder="Pesquisar por escola, turma, motivo..."
          placeholderTextColor="#94A3B8"
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      {/* Lista */}
      <ScrollView style={styles.lista} contentContainerStyle={styles.listaConteudo}>
        {carregando ? (
          <Text style={styles.vazio}>Carregando pedidos...</Text>
        ) : filtrados.length === 0 ? (
          <View style={styles.vazioCard}>
            <Ionicons name="checkmark-circle-outline" size={40} color="#CBD5E1" />
            <Text style={styles.vazioTitulo}>Nenhum pedido encontrado</Text>
            <Text style={styles.vazioDescricao}>
              Quando o G.U.E. enviar solicitações de edição de escolas ou turmas, elas aparecerão aqui para aprovação.
            </Text>
          </View>
        ) : (
          filtrados.map((item) => (
            <View key={item.id} style={styles.card}>
              {/* Cabeçalho do card */}
              <View style={styles.cardCabecalho}>
                <View style={[styles.tipoPilula, { backgroundColor: '#EFF6FF' }]}>
                  <Text style={[styles.tipoTexto, { color: '#1D4ED8' }]}>{rotuloTipo(item)}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: bgStatus(item.status), borderColor: corBordaStatus(item.status) }]}>
                  <Text style={[styles.statusTexto, { color: corStatus(item.status) }]}>
                    {item.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Escola */}
              <Text style={styles.nomeEscola}>{item.escolaNome || 'Escola não identificada'}</Text>
              <Text style={styles.dataInfo}>Enviado em {item.dataCriacao || '—'} · {item.id}</Text>

              {/* Dados da turma */}
              {item.dadosTurma && (
                <View style={styles.secaoDados}>
                  <Text style={styles.rotuloCampo}>Turma proposta</Text>
                  <Text style={styles.valorCampo}>
                    {item.dadosTurma.turma} · Sala {item.dadosTurma.sala || 'N/A'} · {item.dadosTurma.alunos || 0} alunos · {item.dadosTurma.turno || 'N/A'}
                  </Text>
                </View>
              )}

              {/* Dados curriculares */}
              {item.dados?.series && (
                <View style={styles.secaoDados}>
                  <Text style={styles.rotuloCampo}>Séries</Text>
                  <Text style={styles.valorCampo}>{item.dados.series}</Text>
                </View>
              )}
              {item.dados?.materias && (
                <View style={styles.secaoDados}>
                  <Text style={styles.rotuloCampo}>Disciplinas</Text>
                  <Text style={styles.valorCampo}>{item.dados.materias}</Text>
                </View>
              )}
              {item.dados?.ementas && (
                <View style={styles.secaoDados}>
                  <Text style={styles.rotuloCampo}>Ementas</Text>
                  <Text style={styles.valorCampo}>{item.dados.ementas}</Text>
                </View>
              )}

              {/* Justificativa */}
              <View style={styles.secaoDados}>
                <Text style={styles.rotuloCampo}>Justificativa do G.U.E.</Text>
                <Text style={styles.valorCampo}>{item.motivo || 'Não informada'}</Text>
              </View>

              {/* Parecer já emitido */}
              {item.status !== 'pendente' && (
                <View style={[styles.boxParecer, { backgroundColor: item.status === 'aprovada' ? '#F0FDF4' : '#FEF2F2', borderColor: corBordaStatus(item.status) }]}>
                  <Ionicons
                    name={item.status === 'aprovada' ? 'checkmark-circle-outline' : 'close-circle-outline'}
                    size={16}
                    color={corStatus(item.status)}
                  />
                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <Text style={[styles.parecerTitulo, { color: corStatus(item.status) }]}>
                      {item.status === 'aprovada' ? 'Aprovado pelo D.I.' : 'Negado pelo D.I.'}
                    </Text>
                    {item.parecer ? <Text style={styles.parecerTexto}>{item.parecer}</Text> : null}
                    {item.dataResposta ? <Text style={styles.parecerData}>Respondido em {item.dataResposta}</Text> : null}
                  </View>
                </View>
              )}

              {/* Área de decisão (apenas para pendentes) */}
              {item.status === 'pendente' && (
                <View style={styles.areaDecisao}>
                  <Text style={styles.rotuloDecisao}>Parecer / Motivo</Text>
                  <TextInput
                    style={styles.inputParecer}
                    placeholder="Escreva o parecer ou motivo (obrigatório para negar)..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    numberOfLines={3}
                    value={pareceres[item.id] || ''}
                    onChangeText={(txt) => setPareceres((prev) => ({ ...prev, [item.id]: txt }))}
                  />
                  <View style={styles.botoesDecisao}>
                    <Pressable
                      style={[styles.btnDecisao, styles.btnNegar, salvando === item.id && { opacity: 0.6 }]}
                      onPress={() => responder(item.id, 'negada')}
                      disabled={salvando === item.id}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close-circle-outline" size={16} color="#DC2626" />
                      <Text style={styles.btnNegarTexto}>Negar</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.btnDecisao, styles.btnAprovar, salvando === item.id && { opacity: 0.6 }]}
                      onPress={() => responder(item.id, 'aprovada')}
                      disabled={salvando === item.id}
                      accessibilityRole="button"
                    >
                      <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.btnAprovarTexto}>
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
