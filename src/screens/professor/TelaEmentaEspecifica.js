// Importa o React para criar a tela.
import React from 'react';

// Importa os componentes visuais do React Native.
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Dados demonstrativos da ementa.
// Posteriormente, poderemos buscar essas informações em ementas.json.
const ementa = {
  disciplina: 'Matemática',
  turma: '8.º A',
  anoLetivo: 2026,
  status: 'EMENTA APROVADA',
  descricao:
    'Estudo de números reais, linguagem algébrica, proporcionalidade, geometria plana, estatística e probabilidade em situações do cotidiano.',
  cargaHoraria: 200,
  aulasSemanais: 5,

  objetivos: [
    'Resolver problemas com números reais e porcentagens.',
    'Modelar relações por expressões e equações.',
    'Interpretar dados, tabelas e gráficos com senso crítico.',
  ],

  unidades: [
    {
      numero: '01',
      titulo: 'Números e operações',
      descricao:
        'Conjuntos numéricos, potências, raízes e notação científica.',
    },
    {
      numero: '02',
      titulo: 'Álgebra e proporcionalidade',
      descricao:
        'Equações, sistemas, razão, proporção e porcentagens.',
    },
    {
      numero: '03',
      titulo: 'Geometria e medidas',
      descricao:
        'Ângulos, polígonos, áreas e transformações geométricas.',
    },
  ],

  progresso: 62,
  aulasMinistradas: 78,
  totalAulas: 126,
  conteudoMinistrado: 'Equações do 1.º grau',
  proximoConteudo: 'Sistemas de equações',
};

// Componente responsável por apresentar a ementa selecionada.
export default function EmentaEspecifica({ navigation, route }) {
  // Permite receber dados de outra tela no futuro.
  // Enquanto ela não existe, usamos a ementa demonstrativa.
  const ementaSelecionada = route?.params?.ementa || ementa;

  // Calcula a largura percentual da barra de progresso.
  const progresso = Math.max(
    0,
    Math.min(100, ementaSelecionada.progresso || 0)
  );

  return (
    // Permite rolar a tela quando o conteúdo ultrapassa sua altura.
    <ScrollView
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
    >
      {/* Cabeçalho com botão de voltar, disciplina e exportação. */}
      <View style={styles.cabecalho}>
        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => navigation?.goBack()}
          accessibilityLabel="Voltar"
        >
          <Text style={styles.iconeVoltar}>‹</Text>
        </TouchableOpacity>

        <View style={styles.informacoesCabecalho}>
          <Text style={styles.tituloPrincipal}>
            {ementaSelecionada.disciplina}
          </Text>

          <Text style={styles.subtituloPrincipal}>
            {ementaSelecionada.turma} · Ano letivo{' '}
            {ementaSelecionada.anoLetivo}
          </Text>
        </View>

        {/* Botão visual de exportação; a exportação será implementada depois. */}
        <TouchableOpacity
          style={styles.botaoExportar}
          onPress={() =>
            console.log('Exportação da ementa será implementada depois.')
          }
          accessibilityLabel="Exportar ementa"
        >
          <Ionicons name="download-outline" size={18} style={styles.iconeExportar} />
        </TouchableOpacity>
      </View>

      {/* Cartão com a descrição e os dados gerais da ementa. */}
      <View style={styles.cartaoAprovada}>
        <Text style={styles.etiquetaAprovada}>
          {ementaSelecionada.status}
        </Text>

        <Text style={styles.descricao}>
          {ementaSelecionada.descricao}
        </Text>

        <View style={styles.divisor} />

        <View style={styles.dadosGerais}>
          <View style={styles.dado}>
            <Ionicons name="time-outline" size={18} style={styles.iconeDado} />

            <View style={styles.dadoTexto}>
              <Text style={styles.rotulo}>Carga horária</Text>
              <Text style={styles.valor}>
                {ementaSelecionada.cargaHoraria} horas
              </Text>
            </View>
          </View>

          <View style={styles.dado}>
            <Ionicons name="grid-outline" size={18} style={styles.iconeDado} />

            <View style={styles.dadoTexto}>
              <Text style={styles.rotulo}>Aulas semanais</Text>
              <Text style={styles.valor}>
                {ementaSelecionada.aulasSemanais} aulas
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Seção com os objetivos de aprendizagem. */}
      <Text style={styles.tituloSecao}>
        Objetivos de aprendizagem
      </Text>

      <View style={styles.cartao}>
        {ementaSelecionada.objetivos.map((objetivo, indice) => (
          <View key={indice} style={styles.linhaObjetivo}>
            <Text style={styles.marcador}>•</Text>

            <Text style={styles.textoObjetivo}>
              {objetivo}
            </Text>
          </View>
        ))}
      </View>

      {/* Seção com as unidades e os respectivos tópicos. */}
      <Text style={styles.tituloSecao}>
        Unidades e tópicos
      </Text>

      <View style={styles.cartao}>
        {ementaSelecionada.unidades.map((unidade, indice) => (
          <View key={unidade.numero}>
            <View style={styles.linhaUnidade}>
              <View style={styles.numeroUnidade}>
                <Text style={styles.textoNumero}>
                  {unidade.numero}
                </Text>
              </View>

              <View style={styles.informacoesUnidade}>
                <Text style={styles.tituloUnidade}>
                  {unidade.titulo}
                </Text>

                <Text style={styles.descricaoUnidade}>
                  {unidade.descricao}
                </Text>
              </View>
            </View>

            {/* Evita desenhar uma linha depois da última unidade. */}
            {indice < ementaSelecionada.unidades.length - 1 && (
              <View style={styles.divisorUnidade} />
            )}
          </View>
        ))}
      </View>

      {/* Seção que apresenta o andamento do conteúdo. */}
      <Text style={styles.tituloSecao}>
        Progresso do conteúdo
      </Text>

      <View style={styles.cartao}>
        <View style={styles.linhaProgresso}>
          <Text style={styles.percentual}>
            {progresso}% ministrado
          </Text>

          <Text style={styles.contagemAulas}>
            {ementaSelecionada.aulasMinistradas} de{' '}
            {ementaSelecionada.totalAulas} aulas
          </Text>
        </View>

        {/* Barra visual que representa o percentual ministrado. */}
        <View style={styles.fundoBarra}>
          <View
            style={[
              styles.barraPreenchida,
              { width: `${progresso}%` },
            ]}
          />
        </View>

        {/* Indica o último conteúdo ministrado. */}
        <View style={styles.etiquetaMinistrado}>
          <Text style={styles.textoMinistrado}>
            Ministrado: {ementaSelecionada.conteudoMinistrado}
          </Text>
        </View>

        {/* Indica o conteúdo previsto para as próximas aulas. */}
        <View style={styles.etiquetaPrevisto}>
          <Text style={styles.textoPrevisto}>
            Previsto: {ementaSelecionada.proximoConteudo}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

// Estilos da tela, organizados para se aproximar da imagem de referência.
const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },

  conteudo: {
    padding: 14,
    paddingBottom: 30,
  },

  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconeVoltar: {
    color: '#334155',
    fontSize: 32,
    lineHeight: 36,
  },

  informacoesCabecalho: {
    flex: 1,
    marginLeft: 10,
  },

  tituloPrincipal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  subtituloPrincipal: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
  },

  botaoExportar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  iconeExportar: {
    color: '#2563EB',
    fontSize: 27,
  },

  cartaoAprovada: {
    backgroundColor: '#EAF1FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  etiquetaAprovada: {
    alignSelf: 'flex-start',
    backgroundColor: '#D5E4FF',
    color: '#315786',
    fontWeight: 'bold',
    fontSize: 11,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
    overflow: 'hidden',
    marginBottom: 12,
  },

  descricao: {
    color: '#263244',
    fontSize: 14,
    lineHeight: 21,
  },

  divisor: {
    height: 1,
    backgroundColor: '#D4DFF1',
    marginVertical: 15,
  },

  dadosGerais: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  dado: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconeDado: {
    fontSize: 25,
    color: '#647F9F',
    marginRight: 9,
  },

  dadoTexto: {
    flex: 1,
  },

  rotulo: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 3,
  },

  valor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  tituloSecao: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 10,
  },

  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E7EAF1',
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  linhaObjetivo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },

  marcador: {
    color: '#2563EB',
    fontSize: 18,
    marginRight: 8,
    lineHeight: 21,
  },

  textoObjetivo: {
    flex: 1,
    color: '#334155',
    fontSize: 13,
    lineHeight: 20,
  },

  linhaUnidade: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },

  numeroUnidade: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E7EFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  textoNumero: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#416AAB',
  },

  informacoesUnidade: {
    flex: 1,
  },

  tituloUnidade: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 4,
  },

  descricaoUnidade: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },

  divisorUnidade: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },

  linhaProgresso: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  percentual: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#334155',
  },

  contagemAulas: {
    fontSize: 10,
    color: '#64748B',
  },

  fundoBarra: {
    height: 7,
    borderRadius: 5,
    backgroundColor: '#DCE3EE',
    overflow: 'hidden',
    marginBottom: 14,
  },

  barraPreenchida: {
    height: '100%',
    backgroundColor: '#4381D6',
    borderRadius: 5,
  },

  etiquetaMinistrado: {
    alignSelf: 'flex-start',
    backgroundColor: '#DDF3E6',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
  },

  textoMinistrado: {
    color: '#356C50',
    fontSize: 11,
  },

  etiquetaPrevisto: {
    alignSelf: 'flex-start',
    backgroundColor: '#E4EDFF',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  textoPrevisto: {
    color: '#42699E',
    fontSize: 11,
  },
});