import React, { useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import escolasJSON from '../../data/escolasEmAnalise.json';
import {
  STATUS_ANALISE_OPCOES,
  calcularEstatisticasEscolas,
  filtrarEscolasEmAnalise,
  formatarDataBR,
} from '../../utils/escolasEmAnalise';

function getEstiloStatus(statusCode) {
  switch (statusCode) {
    case 'analise':
      return { texto: '#0369A1', fundo: '#E0F2FE', borda: '#BAE6FD' };
    case 'documentacao':
      return { texto: '#B45309', fundo: '#FEF3C7', borda: '#FDE68A' };
    case 'vistoria':
      return { texto: '#6D28D9', fundo: '#EDE9FE', borda: '#DDD6FE' };
    case 'homologado':
      return { texto: '#15803D', fundo: '#DCFCE7', borda: '#BBF7D0' };
    default:
      return { texto: '#475569', fundo: '#F1F5F9', borda: '#E2E8F0' };
  }
}

export default function EscolasEmAnaliseDI({ navigation }) {
  const [pesquisa, setPesquisa] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');
  const [escolaSelecionada, setEscolaSelecionada] = useState(null);

  // Filtra as escolas com base no texto de busca e status selecionado
  const escolasFiltradas = useMemo(
    () => filtrarEscolasEmAnalise(escolasJSON, pesquisa, filtroStatus),
    [pesquisa, filtroStatus],
  );

  // Métricas do topo
  const estatisticas = useMemo(
    () => calcularEstatisticasEscolas(escolasJSON),
    [],
  );

  const filtrosAtivos = pesquisa.trim().length > 0 || filtroStatus !== 'todos';

  function renderCard({ item }) {
    const estilo = getEstiloStatus(item.statusCode);

    return (
      <View style={styles.card}>
        <View style={styles.cardCabecalho}>
          <Text style={styles.codigoTag}>{item.id}</Text>
          <View
            style={[
              styles.badgeStatus,
              { backgroundColor: estilo.fundo, borderColor: estilo.borda },
            ]}
          >
            <View style={[styles.pontoStatus, { backgroundColor: estilo.texto }]} />
            <Text style={[styles.textoStatus, { color: estilo.texto }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={styles.nomeEscola}>{item.nome}</Text>
        <Text style={styles.tipoEscola}>{item.tipo}</Text>

        <View style={styles.dadosBloco}>
          <View style={styles.dadoLinha}>
            <Ionicons name="location-outline" size={16} color="#64748B" style={styles.dadoIcone} />
            <Text style={styles.dadoTexto}>
              {item.municipio} - {item.uf} ({item.bairro})
            </Text>
          </View>

          <View style={styles.dadoLinha}>
            <Ionicons name="person-outline" size={16} color="#64748B" style={styles.dadoIcone} />
            <Text style={styles.dadoTexto}>
              <Text style={styles.dadoLabel}>Criado por: </Text>
              {item.criadoPorGue} ({item.codigoGue})
            </Text>
          </View>

          <View style={styles.dadoLinha}>
            <Ionicons name="school-outline" size={16} color="#64748B" style={styles.dadoIcone} />
            <Text style={styles.dadoTexto}>
              Capacidade: <Text style={styles.dadoDestaque}>{item.capacidadeAlunos} alunos</Text> ({item.salasAula} salas)
            </Text>
          </View>
        </View>

        <View style={styles.progressoBloco}>
          <View style={styles.progressoCabecalho}>
            <Text style={styles.progressoTitulo}>Progresso da Análise D.I.</Text>
            <Text style={styles.progressoPorcentagem}>{item.progresso}%</Text>
          </View>
          <View style={styles.progressoTrilha}>
            <View style={[styles.progressoBarra, { width: `${item.progresso}%` }]} />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver detalhes do projeto de ${item.nome}`}
          style={({ pressed }) => [styles.botaoDetalhes, pressed && styles.botaoDetalhesPressionado]}
          onPress={() => setEscolaSelecionada(item)}
        >
          <Text style={styles.textoBotaoDetalhes}>Ver Detalhes do Projeto</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <View style={styles.cabecalhoTitulos}>
          <Text style={styles.badgeModulo}>USER STORY #162 • EPIC #139 DI</Text>
          <Text style={styles.titulo}>Escolas em Análise</Text>
          <Text style={styles.subtitulo}>Projetos criados pelo G.U.E aguardando parecer</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para a área do D.I."
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.textoBotaoVoltar}>‹ Voltar</Text>
        </Pressable>
      </View>

      {/* Lista com o conteúdo */}
      <FlatList
        data={escolasFiltradas}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listaConteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Ribbon de Estatísticas */}
            <View style={styles.metricasContainer}>
              <View style={styles.cardMetrica}>
                <Text style={[styles.valorMetrica, { color: '#0284C7' }]}>{estatisticas.total}</Text>
                <Text style={styles.rotuloMetrica}>Total GUE</Text>
              </View>
              <View style={styles.cardMetrica}>
                <Text style={[styles.valorMetrica, { color: '#D97706' }]}>{estatisticas.emAnalise}</Text>
                <Text style={styles.rotuloMetrica}>Em Análise</Text>
              </View>
              <View style={styles.cardMetrica}>
                <Text style={[styles.valorMetrica, { color: '#B45309' }]}>{estatisticas.aguardandoDocs}</Text>
                <Text style={styles.rotuloMetrica}>Aguard. Docs</Text>
              </View>
              <View style={styles.cardMetrica}>
                <Text style={[styles.valorMetrica, { color: '#16A34A' }]}>{estatisticas.prontos}</Text>
                <Text style={styles.rotuloMetrica}>Vistoria/Homol.</Text>
              </View>
            </View>

            {/* Barra de Pesquisa */}
            <View style={styles.pesquisaContainer}>
              <Ionicons name="search-outline" size={18} color="#64748B" style={styles.iconePesquisa} />
              <TextInput
                accessibilityLabel="Barra de pesquisa de escolas em análise"
                style={styles.inputPesquisa}
                value={pesquisa}
                onChangeText={setPesquisa}
                placeholder="Pesquisar por escola, código, município ou gestor GUE..."
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {pesquisa.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Limpar busca"
                  onPress={() => setPesquisa('')}
                  style={styles.botaoLimpar}
                >
                  <Ionicons name="close" size={16} color="#64748B" />
                </Pressable>
              )}
            </View>

            {/* Chips de Filtros de Status */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.scrollFiltros}
              contentContainerStyle={styles.containerFiltros}
            >
              {STATUS_ANALISE_OPCOES.map((opcao) => {
                const ativo = filtroStatus === opcao.id;
                return (
                  <Pressable
                    key={opcao.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: ativo }}
                    style={[
                      styles.chip,
                      { backgroundColor: ativo ? opcao.cor : '#F1F5F9' },
                    ]}
                    onPress={() => setFiltroStatus(opcao.id)}
                  >
                    <Text
                      style={[
                        styles.textoChip,
                        { color: ativo ? '#FFFFFF' : '#475569' },
                      ]}
                    >
                      {opcao.rotulo}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Resumo e Limpeza de Filtros */}
            <View style={styles.linhaResumo}>
              <Text style={styles.textoResumo}>
                {escolasFiltradas.length}{' '}
                {escolasFiltradas.length === 1 ? 'escola encontrada' : 'escolas encontradas'}
              </Text>
              {filtrosAtivos && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Limpar filtros"
                  onPress={() => {
                    setPesquisa('');
                    setFiltroStatus('todos');
                  }}
                >
                  <Text style={styles.textoLimparFiltros}>Limpar filtros</Text>
                </Pressable>
              )}
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.vazioContainer}>
            <Ionicons name="search-outline" size={36} color="#94A3B8" style={styles.vazioIcone} />
            <Text style={styles.vazioTitulo}>Nenhuma escola encontrada</Text>
            <Text style={styles.vazioTexto}>
              Não foram encontrados projetos de escolas com os critérios de busca selecionados.
            </Text>
          </View>
        }
      />

      {/* Modal de Detalhes do Projeto */}
      <Modal
        visible={Boolean(escolaSelecionada)}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEscolaSelecionada(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {escolaSelecionada && (
              <>
                <View style={styles.modalCabecalho}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.codigoTag}>{escolaSelecionada.id}</Text>
                    <Text style={styles.modalTitulo}>{escolaSelecionada.nome}</Text>
                    <Text style={styles.modalSubtitulo}>{escolaSelecionada.tipo}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Fechar modal"
                    onPress={() => setEscolaSelecionada(null)}
                    style={styles.modalBotaoFechar}
                  >
                    <Ionicons name="close" size={20} color="#334155" />
                  </Pressable>
                </View>

                <ScrollView style={styles.modalConteudo} showsVerticalScrollIndicator={false}>
                  <View style={styles.modalGrid}>
                    <View style={styles.modalItem}>
                      <Text style={styles.modalItemLabel}>Município / UF</Text>
                      <Text style={styles.modalItemValor}>
                        {escolaSelecionada.municipio} - {escolaSelecionada.uf} ({escolaSelecionada.bairro})
                      </Text>
                    </View>
                    <View style={styles.modalItem}>
                      <Text style={styles.modalItemLabel}>Responsável GUE</Text>
                      <Text style={styles.modalItemValor}>
                        {escolaSelecionada.criadoPorGue} ({escolaSelecionada.codigoGue})
                      </Text>
                    </View>
                    <View style={styles.modalItem}>
                      <Text style={styles.modalItemLabel}>Submissão</Text>
                      <Text style={styles.modalItemValor}>
                        {formatarDataBR(escolaSelecionada.dataCriacao)}
                      </Text>
                    </View>
                    <View style={styles.modalItem}>
                      <Text style={styles.modalItemLabel}>Previsão de Abertura</Text>
                      <Text style={styles.modalItemValor}>
                        {formatarDataBR(escolaSelecionada.previsaoConclusao)}
                      </Text>
                    </View>
                    <View style={styles.modalItem}>
                      <Text style={styles.modalItemLabel}>Capacidade</Text>
                      <Text style={styles.modalItemValor}>
                        {escolaSelecionada.capacidadeAlunos} alunos ({escolaSelecionada.salasAula} salas)
                      </Text>
                    </View>
                    <View style={styles.modalItem}>
                      <Text style={styles.modalItemLabel}>Status Atual</Text>
                      <Text style={[styles.modalItemValor, { fontWeight: '700', color: '#0284C7' }]}>
                        {escolaSelecionada.status} ({escolaSelecionada.progresso}%)
                      </Text>
                    </View>
                  </View>

                  <View style={styles.modalSecao}>
                    <Text style={styles.modalSecaoTitulo}>Justificativa do Projeto (G.U.E)</Text>
                    <Text style={styles.modalDescricao}>{escolaSelecionada.descricao}</Text>
                  </View>

                  <View style={styles.modalSecao}>
                    <Text style={styles.modalSecaoTitulo}>Checklist de Homologação</Text>
                    {escolaSelecionada.etapas.map((etapa, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.etapaItem,
                          etapa.concluido ? styles.etapaConcluida : styles.etapaPendente,
                        ]}
                      >
                        <Ionicons name={etapa.concluido ? 'checkmark-circle' : 'time-outline'} size={18} color={etapa.concluido ? '#15803D' : '#946200'} style={styles.etapaIcone} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.etapaNome}>{etapa.nome}</Text>
                          <Text style={styles.etapaData}>{etapa.data}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </ScrollView>

                <View style={styles.modalRodape}>
                  <Pressable
                    style={styles.botaoFecharAcao}
                    onPress={() => setEscolaSelecionada(null)}
                  >
                    <Text style={styles.textoBotaoFecharAcao}>Fechar</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  cabecalhoTitulos: {
    flex: 1,
    paddingRight: 8,
  },
  badgeModulo: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitulo: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  botaoVoltar: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    marginTop: 4,
  },
  textoBotaoVoltar: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  listaConteudo: {
    padding: 16,
    paddingBottom: 32,
  },
  metricasContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  cardMetrica: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  valorMetrica: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  rotuloMetrica: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  pesquisaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 12,
  },
  iconePesquisa: {
    fontSize: 16,
    marginRight: 8,
  },
  inputPesquisa: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  botaoLimpar: {
    padding: 4,
  },
  textoBotaoLimpar: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: 'bold',
  },
  scrollFiltros: {
    marginBottom: 12,
  },
  containerFiltros: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  textoChip: {
    fontSize: 12,
    fontWeight: '600',
  },
  linhaResumo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  textoResumo: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  textoLimparFiltros: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284C7',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  codigoTag: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#64748B',
    backgroundColor: '#F1F5F9',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  badgeStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 5,
  },
  pontoStatus: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  textoStatus: {
    fontSize: 11,
    fontWeight: '600',
  },
  nomeEscola: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 2,
  },
  tipoEscola: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 10,
  },
  dadosBloco: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    gap: 6,
    marginBottom: 12,
  },
  dadoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dadoIcone: {
    fontSize: 13,
    width: 22,
  },
  dadoTexto: {
    fontSize: 12,
    color: '#334155',
    flex: 1,
  },
  dadoLabel: {
    color: '#64748B',
  },
  dadoDestaque: {
    fontWeight: '700',
    color: '#0F172A',
  },
  progressoBloco: {
    marginBottom: 14,
  },
  progressoCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressoTitulo: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  progressoPorcentagem: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0284C7',
  },
  progressoTrilha: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressoBarra: {
    height: '100%',
    backgroundColor: '#0284C7',
    borderRadius: 3,
  },
  botaoDetalhes: {
    paddingVertical: 10,
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  botaoDetalhesPressionado: {
    backgroundColor: '#E0F2FE',
  },
  textoBotaoDetalhes: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0284C7',
  },
  vazioContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    marginTop: 10,
  },
  vazioIcone: {
    fontSize: 32,
    marginBottom: 8,
  },
  vazioTitulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  vazioTexto: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    maxHeight: '85%',
    overflow: 'hidden',
  },
  modalCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 4,
  },
  modalSubtitulo: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  modalBotaoFechar: {
    padding: 6,
  },
  textoFecharModal: {
    fontSize: 18,
    color: '#64748B',
    fontWeight: 'bold',
  },
  modalConteudo: {
    padding: 16,
  },
  modalGrid: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    gap: 8,
    marginBottom: 16,
  },
  modalItem: {
    marginBottom: 4,
  },
  modalItemLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  modalItemValor: {
    fontSize: 13,
    color: '#0F172A',
    marginTop: 1,
  },
  modalSecao: {
    marginBottom: 16,
  },
  modalSecaoTitulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  modalDescricao: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#0284C7',
  },
  etapaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    gap: 8,
  },
  etapaConcluida: {
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3,
    borderLeftColor: '#22C55E',
  },
  etapaPendente: {
    backgroundColor: '#FFFBEB',
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  etapaIcone: {
    fontSize: 14,
  },
  etapaNome: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  etapaData: {
    fontSize: 10,
    color: '#64748B',
  },
  modalRodape: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    alignItems: 'flex-end',
  },
  botaoFecharAcao: {
    backgroundColor: '#0284C7',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  textoBotaoFecharAcao: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
