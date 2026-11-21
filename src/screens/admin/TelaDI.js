
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// Dados provisórios para demonstrar as solicitações recentes.
// Posteriormente, poderão ser substituídos por dados de uma API.
const solicitacoesRecentes = [
  {
    id: 'SOL001',
    titulo: 'Alteração da matriz',
    detalhe: '8º ano C',
    unidade: 'Escola Estadual Horizonte',
    quando: 'há 2h',
    status: 'Pendente',
    tipo: 'MUDANÇA ACADÊMICA',
  },
  {
    id: 'SOL002',
    titulo: 'Criação de turma',
    detalhe: '7º ano C',
    unidade: 'Centro Educacional Nova Geração',
    quando: 'ontem',
    status: 'Em análise',
    tipo: 'ESCOLA',
  },
  {
    id: 'SOL003',
    titulo: 'Novo curso extracurricular',
    detalhe: 'Solicitação de inclusão',
    unidade: 'Escola Municipal Caminhos',
    quando: '12/09',
    status: 'Aprovado',
    tipo: 'PORTARIA',
  },
];

// Atalhos apresentados no painel da D.I.
const atalhos = [
  {
    id: 'escolas',
    titulo: 'Escolas em análise',
    descricao: 'Projetos de escolas criadas pelo G.U.E',
    icone: '▣',
  },
  {
    id: 'pedidos',
    titulo: 'Pedidos de escolas',
    descricao: 'Portarias encaminhadas pelo D.I.',
    icone: '🏛',
  },
  {
    id: 'mudancas',
    titulo: 'Mudanças acadêmicas',
    descricao: 'Consulte alterações e atualizações',
    icone: '▤',
  },
  {
    id: 'portarias',
    titulo: 'Portarias',
    descricao: 'Acesse solicitações de portarias',
    icone: '▥',
  },
  {
    id: 'documento',
    titulo: 'Documento de criação',
    descricao: 'Solicitação negada: revise e reenvie',
    icone: '▦',
  },
];

export default function TelaDI({ route, navigation }) {
  // Recupera o nome enviado pela tela de login.
  const nome = route.params?.nome ?? 'Administrador';

  // Abre a tela provisória enquanto as funcionalidades
  // específicas da D.I. não estiverem implementadas.
  function abrirArea() {
    navigation.navigate('EmConstrucao');
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.identificacao}>
        DIRETORIA DE INSPEÇÃO
      </Text>

      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>
          Visão geral da rede
        </Text>

        <Text style={styles.subtitulo}>
          Monitore unidades, solicitações acadêmicas e portarias
          em um só lugar.
        </Text>

        <Text style={styles.boasVindas}>
          Olá, {nome} · D.I
        </Text>
      </View>

      <Text style={styles.tituloSecao}>
        Acessos principais
      </Text>

      <View style={styles.gradeAtalhos}>
        {atalhos.map((atalho) => (
          <Pressable
            key={atalho.id}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.cardAtalho,
              pressed && styles.cardPressionado,
            ]}
            onPress={() => {
  // US #162: Abre a lista de projetos de escolas criadas pelo GUE em análise
  if (atalho.id === 'escolas') {
    navigation.navigate('EscolasEmAnaliseDI');
    return;
  }

  // Abre a lista de pedidos de escolas quando o atalho for selecionado.
  if (atalho.id === 'pedidos') {
    navigation.navigate('PedidosEscolasDI');
    return;
  }

  if (atalho.id === 'documento') {
    navigation.navigate('DocumentoCriacaoEscolaDI');
    return;
  }

  // Abre os pedidos da prefeitura para redação das portarias.
  if (atalho.id === 'portarias') {
    navigation.navigate('PedidosPrefeituraDI');
    return;
  }
  // Mantém os demais atalhos direcionados à tela provisória.
  abrirArea();
}}
          >
            <View style={styles.iconeAtalho}>
              <Text style={styles.textoIcone}>
                {atalho.icone}
              </Text>
            </View>

            <View style={styles.textosAtalho}>
              <Text style={styles.tituloAtalho}>
                {atalho.titulo}
              </Text>

              <Text style={styles.descricaoAtalho}>
                {atalho.descricao}
              </Text>
            </View>

            <Text style={styles.seta}>›</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.cabecalhoSolicitacoes}>
        <Text style={styles.tituloSecao}>
          Solicitações recentes
        </Text>

        <View style={styles.contador}>
          <Text style={styles.textoContador}>
            3 recentes
          </Text>
        </View>
      </View>

      <View style={styles.listaSolicitacoes}>
        {solicitacoesRecentes.map((solicitacao, index) => (
          <View
            key={solicitacao.id}
            style={[
              styles.cardSolicitacao,
              index === solicitacoesRecentes.length - 1 &&
                styles.ultimaSolicitacao,
            ]}
          >
            <View style={styles.iconeSolicitacao}>
              <Text style={styles.textoIconeSolicitacao}>
                ▤
              </Text>
            </View>

            <View style={styles.dadosSolicitacao}>
              <Text style={styles.tipoSolicitacao}>
                {solicitacao.tipo}
              </Text>

              <Text style={styles.tituloSolicitacao}>
                {solicitacao.titulo} · {solicitacao.detalhe}
              </Text>

              <Text style={styles.unidadeSolicitacao}>
                {solicitacao.unidade}
              </Text>

              <Text style={styles.quandoSolicitacao}>
                {solicitacao.quando}
              </Text>
            </View>

            <View
              style={[
                styles.etiquetaStatus,
                solicitacao.status === 'Aprovado'
                  ? styles.statusAprovado
                  : styles.statusPendente,
              ]}
            >
              <Text
                style={[
                  styles.textoStatus,
                  solicitacao.status === 'Aprovado'
                    ? styles.textoAprovado
                    : styles.textoPendente,
                ]}
              >
                {solicitacao.status}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.aviso}>
        As solicitações exibidas são exemplos provisórios
        para visualização da tela.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },

  conteudo: {
    padding: 20,
    paddingBottom: 36,
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
  },

  identificacao: {
    color: '#2457C5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 20,
  },

  cabecalho: {
    marginBottom: 28,
  },

  titulo: {
    color: '#172B4D',
    fontSize: 32,
    fontWeight: '400',
    marginBottom: 8,
  },

  subtitulo: {
    color: '#667A98',
    fontSize: 16,
    lineHeight: 23,
    maxWidth: 520,
  },

  boasVindas: {
    color: '#7A8CA8',
    fontSize: 12,
    marginTop: 12,
  },

  tituloSecao: {
    color: '#1B2D49',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },

  gradeAtalhos: {
    gap: 12,
    marginBottom: 30,
  },

  cardAtalho: {
    minHeight: 88,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E1E8F1',
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#19365C',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },

  cardPressionado: {
    opacity: 0.75,
  },

  iconeAtalho: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },

  textoIcone: {
    color: '#2457C5',
    fontSize: 24,
    fontWeight: '700',
  },

  textosAtalho: {
    flex: 1,
  },

  tituloAtalho: {
    color: '#263B59',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },

  descricaoAtalho: {
    color: '#71829D',
    fontSize: 12,
  },

  seta: {
    color: '#8A9AB1',
    fontSize: 28,
    marginLeft: 8,
  },

  cabecalhoSolicitacoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  contador: {
    backgroundColor: '#FFF1D6',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
    marginBottom: 14,
  },

  textoContador: {
    color: '#A65B00',
    fontSize: 11,
    fontWeight: '700',
  },

  listaSolicitacoes: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E1E8F1',
    paddingHorizontal: 16,
  },

  cardSolicitacao: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1F6',
  },

  ultimaSolicitacao: {
    borderBottomWidth: 0,
  },

  iconeSolicitacao: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F0F5FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  textoIconeSolicitacao: {
    color: '#3974D8',
    fontSize: 18,
  },

  dadosSolicitacao: {
    flex: 1,
    paddingRight: 8,
  },

  tipoSolicitacao: {
    color: '#8291A8',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },

  tituloSolicitacao: {
    color: '#243752',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 3,
  },

  unidadeSolicitacao: {
    color: '#70819A',
    fontSize: 11,
  },

  quandoSolicitacao: {
    color: '#9AA7B9',
    fontSize: 10,
    marginTop: 4,
  },

  etiquetaStatus: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 4,
  },

  textoStatus: {
    fontSize: 10,
    fontWeight: '700',
  },

  statusPendente: {
    backgroundColor: '#FFF0D8',
  },

  textoPendente: {
    color: '#A45B00',
  },

  statusAprovado: {
    backgroundColor: '#DDF7EB',
  },

  textoAprovado: {
    color: '#16834E',
  },

  aviso: {
    color: '#96A3B5',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 14,
  },
});
