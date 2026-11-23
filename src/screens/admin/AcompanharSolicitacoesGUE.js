import React, { useState, useEffect } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { carregarPedidosEdicao } from '../../utils/pedidosEdicaoStorage';
import { colors } from '../../styles/theme';

export default function AcompanharSolicitacoesGUE({ navigation }) {
  const [pedidos, setPedidos] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todas');
  const [carregando, setCarregando] = useState(true);

  async function buscar() {
    try {
      setCarregando(true);
      const dados = await carregarPedidosEdicao();
      setPedidos(Array.isArray(dados) ? dados : []);
    } catch (e) {
      console.warn('Erro ao carregar pedidos de edição:', e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscar();
    const unsub = navigation.addListener('focus', buscar);
    return unsub;
  }, [navigation]);

  function corStatus(status) {
    if (status === 'aprovada') return '#15803D';
    if (status === 'negada') return '#DC2626';
    return '#D97706';
  }

  function bgStatus(status) {
    if (status === 'aprovada') return '#DCFCE7';
    if (status === 'negada') return '#FEE2E2';
    return '#FEF3C7';
  }

  const filtradas = pedidos.filter((item) => {
    if (filtroStatus !== 'todas' && item.status !== filtroStatus) return false;
    const t = busca.toLowerCase().trim();
    if (!t) return true;
    return (
      (item.motivo && item.motivo.toLowerCase().includes(t)) ||
      (item.escolaNome && item.escolaNome.toLowerCase().includes(t)) ||
      (item.tipo && item.tipo.toLowerCase().includes(t)) ||
      (item.dadosTurma?.turma && item.dadosTurma.turma.toLowerCase().includes(t)) ||
      (item.dados?.series && item.dados.series.toLowerCase().includes(t)) ||
      (item.dados?.materias && item.dados.materias.toLowerCase().includes(t))
    );
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Pressable style={styles.btnVoltar} onPress={() => navigation.goBack()}>
        <Text style={styles.btnVoltarTexto}>← Voltar ao Painel G.U.E</Text>
      </Pressable>

      <Text style={styles.titulo}>Pedidos de Edição</Text>
      <Text style={styles.descricao}>
        Acompanhe apenas as solicitações de edição (matriz curricular, séries e turmas de escolas existentes) enviadas para análise e aprovação da Diretoria de Inspeção (D.I.).
      </Text>

      {/* Filtros de status */}
      <View style={styles.linhaFiltros}>
        {[
          { id: 'todas', rotulo: 'Todas' },
          { id: 'pendente', rotulo: 'Pendentes' },
          { id: 'aprovada', rotulo: 'Aprovadas' },
          { id: 'negada', rotulo: 'Negadas' },
        ].map((f) => (
          <Pressable
            key={f.id}
            style={[styles.chipFiltro, filtroStatus === f.id && styles.chipFiltroAtivo]}
            onPress={() => setFiltroStatus(f.id)}
          >
            <Text
              style={[
                styles.chipFiltroTexto,
                filtroStatus === f.id && styles.chipFiltroTextoAtivo,
              ]}
            >
              {f.rotulo}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.inputBusca}
        placeholder="Pesquisar por motivo, turma ou escola..."
        value={busca}
        onChangeText={setBusca}
      />

      <Text style={styles.contagem}>{filtradas.length} pedido(s) de edição encontrado(s)</Text>

      {carregando ? (
        <Text style={styles.vazio}>Carregando pedidos de edição...</Text>
      ) : filtradas.length === 0 ? (
        <View style={styles.cardVazio}>
          <Text style={styles.textoCardVazio}>Nenhum pedido de edição enviado até o momento.</Text>
          <Text style={styles.subCardVazio}>
            Ao solicitar edição de turmas ou matriz curricular na tela de Escolas, seus pedidos de edição serão registrados e acompanhados aqui.
          </Text>
        </View>
      ) : (
        filtradas.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cabecalhoCard}>
              <Text style={styles.tipoTitulo}>
                {item.tipo === 'edicao_turma' || item.acao === 'editar_turma'
                  ? 'Edição de Turma'
                  : item.tipo === 'criacao_turma' || item.acao === 'criar_turma'
                  ? 'Criação de Turma'
                  : item.tipo === 'alteracao_curricular' || item.tipo === 'alteracao_curricular_escola'
                  ? 'Alteração Curricular'
                  : 'Pedido de Edição'}
              </Text>
              <View
                style={[
                  styles.badgeStatus,
                  { backgroundColor: bgStatus(item.status), borderColor: corStatus(item.status) },
                ]}
              >
                <Text style={[styles.badgeTexto, { color: corStatus(item.status) }]}>
                  ● {item.status.toUpperCase()}
                </Text>
              </View>
            </View>

            {item.escolaNome ? (
              <Text style={styles.linhaInfo}>
                <Text style={styles.rotulo}>Escola: </Text>
                {item.escolaNome}
              </Text>
            ) : null}

            {item.dadosTurma ? (
              <Text style={styles.linhaInfo}>
                <Text style={styles.rotulo}>Turma: </Text>
                {item.dadosTurma.turma} (Sala: {item.dadosTurma.sala || 'N/A'}) · Alunos:{' '}
                {item.dadosTurma.alunos || 0}
              </Text>
            ) : null}

            {item.dados?.series ? (
              <Text style={styles.linhaInfo}>
                <Text style={styles.rotulo}>Séries: </Text>
                {item.dados.series}
              </Text>
            ) : null}

            {item.dados?.materias ? (
              <Text style={styles.linhaInfo}>
                <Text style={styles.rotulo}>Disciplinas: </Text>
                {item.dados.materias}
              </Text>
            ) : null}

            {item.dados?.ementas ? (
              <Text style={styles.linhaInfo}>
                <Text style={styles.rotulo}>Ementas: </Text>
                {item.dados.ementas}
              </Text>
            ) : null}

            <Text style={styles.linhaInfo}>
              <Text style={styles.rotulo}>Justificativa enviada: </Text>
              {item.motivo || 'Não informada'}
            </Text>

            <Text style={styles.dataInfo}>
              📅 Enviado em: {item.dataCriacao || 'Recente'} · ID: {item.id}
            </Text>

            {/* Parecer do DI (se já respondido) */}
            {item.status !== 'pendente' && (
              <View
                style={[
                  styles.boxParecer,
                  {
                    backgroundColor: item.status === 'aprovada' ? '#F0FDF4' : '#FEF2F2',
                    borderColor: item.status === 'aprovada' ? '#86EFAC' : '#FECACA',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tituloParecer,
                    { color: item.status === 'aprovada' ? '#15803D' : '#DC2626' },
                  ]}
                >
                  {item.status === 'aprovada' ? '✓ Parecer do D.I.: Aprovado' : '✕ Parecer do D.I.: Negado'}
                </Text>
                <Text style={styles.textoParecer}>
                  {item.parecer || (item.status === 'aprovada' ? 'Pedido aprovado pelo D.I.' : 'Pedido não autorizado.')}
                </Text>
                {item.dataResposta ? (
                  <Text style={styles.dataParecer}>Respondido em: {item.dataResposta}</Text>
                ) : null}
              </View>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },
  conteudo: {
    padding: 16,
    paddingBottom: 40,
  },
  btnVoltar: {
    paddingVertical: 8,
    marginBottom: 8,
  },
  btnVoltarTexto: {
    color: '#2457C5',
    fontWeight: 'bold',
    fontSize: 14,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172B4D',
    marginBottom: 4,
  },
  descricao: {
    fontSize: 13,
    color: '#63728A',
    marginBottom: 16,
    lineHeight: 18,
  },
  linhaFiltros: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  chipFiltro: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  chipFiltroAtivo: {
    backgroundColor: '#2457C5',
  },
  chipFiltroTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  chipFiltroTextoAtivo: {
    color: '#FFFFFF',
  },
  inputBusca: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#1E293B',
    marginBottom: 10,
  },
  contagem: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 12,
    fontWeight: '500',
  },
  vazio: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 20,
  },
  cardVazio: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textoCardVazio: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
    textAlign: 'center',
  },
  subCardVazio: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  cabecalhoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tipoTitulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  badgeStatus: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeTexto: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  linhaInfo: {
    fontSize: 13,
    color: '#334155',
    marginBottom: 4,
  },
  rotulo: {
    fontWeight: 'bold',
    color: '#1E293B',
  },
  dataInfo: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 6,
    marginBottom: 6,
  },
  boxParecer: {
    marginTop: 8,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  tituloParecer: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  textoParecer: {
    fontSize: 12,
    color: '#334155',
  },
  dataParecer: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
    fontStyle: 'italic',
  },
});
