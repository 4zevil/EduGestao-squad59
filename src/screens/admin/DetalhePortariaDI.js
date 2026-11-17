
import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import pedidosPrefeitura from '../../data/pedidosPrefeituraDI.json';

// Rascunhos temporários, mantidos durante a execução do aplicativo.
// Não são gravados permanentemente no JSON.
const rascunhos = {};
function mostrarMensagem(titulo, mensagem) {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
}

function formatarData(data) {
  if (!data) return 'Não informada';

  const partes = data.split('-');

  if (partes.length !== 3) return data;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function criarTextoInicial(pedido) {
  return (
    `PORTARIA Nº ____/2026\n\n` +
    `Dispõe sobre a autorização para criação de unidade escolar.\n\n` +
    `A DIRETORIA DE INSPEÇÃO, no âmbito de suas competências, ` +
    `considerando a solicitação encaminhada pela Prefeitura ` +
    `Municipal de ${pedido.municipio}, referente à criação da ` +
    `${pedido.nomeEscolaProposta}, resolve:\n\n` +
    `Art. 1º Autorizar, mediante cumprimento dos requisitos ` +
    `legais e administrativos aplicáveis, a criação da unidade ` +
    `escolar denominada ${pedido.nomeEscolaProposta}, ` +
    `localizada no município de ${pedido.municipio}/${pedido.uf}.\n\n` +
    `Art. 2º A unidade escolar deverá observar as normas ` +
    `educacionais vigentes e as orientações dos órgãos ` +
    `competentes.\n\n` +
    `Art. 3º Esta portaria entra em vigor na data de sua ` +
    `publicação.\n\n` +
    `${pedido.municipio}/${pedido.uf}, ____ de __________ de 2026.\n\n` +
    `________________________________\n` +
    `Autoridade responsável`
  );
}

export default function DetalhePortariaDI({ navigation, route }) {
  const pedidoId = route.params?.pedidoId;

  const pedido = pedidosPrefeitura.find(
    (item) => item.id === pedidoId
  );

  const [abaAtiva, setAbaAtiva] = useState('pedido');

  const [numero, setNumero] = useState(
    rascunhos[pedidoId]?.numero || ''
  );

  const [data, setData] = useState(
    rascunhos[pedidoId]?.data || ''
  );

  const [texto, setTexto] = useState(
    rascunhos[pedidoId]?.texto ||
      (pedido ? criarTextoInicial(pedido) : '')
  );

  if (!pedido) {
    return (
      <SafeAreaView style={styles.tela}>
        <View style={styles.naoEncontrado}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color="#8A9EB8"
          />

          <Text style={styles.titulo}>
            Pedido não encontrado
          </Text>

          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.linkVoltar}>
              Voltar à lista
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  function salvarRascunho() {
    if (!numero.trim()) {
      mostrarMensagem(
        'Campo obrigatório',
        'Informe o número da portaria.'
      );
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.trim())) {
     mostrarMensagem(
        'Data inválida',
        'Informe a data no formato AAAA-MM-DD.'
      );
      return;
    }

    const dataInformada = new Date(`${data.trim()}T12:00:00`);

    if (
      Number.isNaN(dataInformada.getTime()) ||
      dataInformada.toISOString().slice(0, 10) !== data.trim()
    ) {
      mostrarMensagem(
        'Data inválida',
        'Informe uma data existente.'
      );
      return;
    }

    if (!texto.trim()) {
      mostrarMensagem(
        'Campo obrigatório',
        'Escreva o texto da portaria.'
      );
      return;
    }

    rascunhos[pedidoId] = {
      numero: numero.trim(),
      data: data.trim(),
      texto: texto.trim(),
    };

    mostrarMensagem(
      'Rascunho guardado',
      'O documento foi guardado temporariamente nesta execução do aplicativo. Ele não foi publicado nem salvo no servidor.'
    );
  }

  return (
    <SafeAreaView
      style={styles.tela}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar à lista de portarias"
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color="#456186"
          />
        </Pressable>

        <View style={styles.cabecalhoTextos}>
          <Text style={styles.titulo}>
            Detalhes da solicitação
          </Text>

          <Text style={styles.subtitulo}>
            {pedido.id}
          </Text>
        </View>
      </View>

      <View style={styles.areaEscola}>
        <Text style={styles.nomeEscola}>
          {pedido.nomeEscolaProposta}
        </Text>

        <View style={styles.etiqueta}>
          <Ionicons
            name="time-outline"
            size={14}
            color="#9B7520"
          />

          <Text style={styles.etiquetaTexto}>
            Aguardando portaria
          </Text>
        </View>
      </View>

      <View style={styles.abas}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{
            selected: abaAtiva === 'pedido',
          }}
          onPress={() => setAbaAtiva('pedido')}
          style={[
            styles.aba,
            abaAtiva === 'pedido' && styles.abaAtiva,
          ]}
        >
          <Text
            style={[
              styles.textoAba,
              abaAtiva === 'pedido' && styles.textoAbaAtiva,
            ]}
          >
            Pedido recebido
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityState={{
            selected: abaAtiva === 'redacao',
          }}
          onPress={() => setAbaAtiva('redacao')}
          style={[
            styles.aba,
            abaAtiva === 'redacao' && styles.abaAtiva,
          ]}
        >
          <Text
            style={[
              styles.textoAba,
              abaAtiva === 'redacao' && styles.textoAbaAtiva,
            ]}
          >
            Redigir portaria
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.rolagem}
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {abaAtiva === 'pedido' ? (
          <>
            <Text style={styles.tituloSecao}>
              Informações da prefeitura
            </Text>

            <View style={styles.cartao}>
              <Text style={styles.rotulo}>
                Município solicitante
              </Text>

              <Text style={styles.valor}>
                {pedido.municipio}/{pedido.uf}
              </Text>

              <View style={styles.separador} />

              <Text style={styles.rotulo}>
                Assunto
              </Text>

              <Text style={styles.valor}>
                {pedido.assunto}
              </Text>

              <View style={styles.separador} />

              <Text style={styles.rotulo}>
                Data da solicitação
              </Text>

              <Text style={styles.valor}>
                {formatarData(pedido.dataSolicitacao)}
              </Text>
            </View>

            <Text style={styles.tituloSecao}>
              Texto encaminhado pela prefeitura
            </Text>

            <View style={styles.cartao}>
              <Text style={styles.textoDocumento}>
                {pedido.textoPrefeitura}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              style={styles.botaoPrincipal}
              onPress={() => setAbaAtiva('redacao')}
            >
              <Ionicons
                name="create-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.botaoPrincipalTexto}>
                Redigir portaria
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.tituloSecao}>
              Redação da portaria
            </Text>

            <View style={styles.cartao}>
              <Text style={styles.rotuloCampo}>
                Número da portaria
              </Text>

              
              <TextInput
                accessibilityLabel="Número da portaria"
                style={styles.campo}
                value={numero}
                onChangeText={(novoNumero) => {
                  const numeroAnterior = numero.trim();
                  const numeroAtual = novoNumero.trim();
              
                  setNumero(novoNumero);
              
                  setTexto((textoAnterior) => {
                    const linhas = textoAnterior.split('\n');
                    const primeiraLinha = linhas[0] || '';
              
                    const linhaEsperada = numeroAnterior
                      ? `PORTARIA Nº ${numeroAnterior}`
                      : 'PORTARIA Nº ____/2026';
              
                    if (primeiraLinha === linhaEsperada) {
                      linhas[0] = numeroAtual
                        ? `PORTARIA Nº ${numeroAtual}`
                        : 'PORTARIA Nº ____/2026';
              
                      return linhas.join('\n');
                    }
              
                    return textoAnterior;
                  });
                }}
                placeholder="Ex.: DI-102/2026"
                placeholderTextColor="#9AA8B9"
              />


              <Text style={styles.rotuloCampo}>
                Data de emissão
              </Text>

              <TextInput
                accessibilityLabel="Data de emissão"
                style={styles.campo}
                value={data}
                onChangeText={setData}
                placeholder="AAAA-MM-DD"
                placeholderTextColor="#9AA8B9"
                keyboardType="numbers-and-punctuation"
              />

              <Text style={styles.rotuloCampo}>
                Texto da portaria
              </Text>

              <TextInput
                accessibilityLabel="Texto da portaria"
                style={[
                  styles.campo,
                  styles.campoDocumento,
                ]}
                value={texto}
                onChangeText={setTexto}
                multiline
                textAlignVertical="top"
                placeholder="Escreva a portaria..."
                placeholderTextColor="#9AA8B9"
              />
            </View>

            <View style={styles.aviso}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#6683A5"
              />

              <Text style={styles.avisoTexto}>
                O texto é um modelo ilustrativo e deve ser
                revisado pela autoridade competente.
                Guardar o rascunho não representa
                autorização oficial.
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              style={styles.botaoPrincipal}
              onPress={salvarRascunho}
            >
              <Ionicons
                name="save-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.botaoPrincipalTexto}>
                Guardar rascunho
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F6F8FC',
  },

  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 12,
  },

  botaoVoltar: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7EDF4',
  },

  cabecalhoTextos: {
    flex: 1,
  },

  titulo: {
    color: '#213652',
    fontSize: 16,
    fontWeight: '800',
  },

  subtitulo: {
    color: '#93A1B3',
    fontSize: 12,
    marginTop: 3,
  },

  areaEscola: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },

  nomeEscola: {
    color: '#192C49',
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 27,
    marginBottom: 12,
  },

  etiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#FFF3D6',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 16,
  },

  etiquetaTexto: {
    color: '#9B7520',
    fontSize: 11,
    fontWeight: '700',
  },

  abas: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 4,
    backgroundColor: '#EAF0F8',
    marginBottom: 5,
  },

  aba: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center',
  },

  abaAtiva: {
    backgroundColor: '#FFFFFF',
    elevation: 1,
  },

  textoAba: {
    fontSize: 12,
    color: '#71849C',
    fontWeight: '700',
  },

  textoAbaAtiva: {
    color: '#2D5DA7',
  },

  rolagem: {
    flex: 1,
  },

  conteudo: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 35,
  },

  tituloSecao: {
    fontSize: 15,
    fontWeight: '800',
    color: '#293A52',
    marginBottom: 10,
    marginTop: 12,
  },

  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E4EAF2',
    padding: 16,
    marginBottom: 12,
  },

  rotulo: {
    fontSize: 12,
    color: '#8A98A8',
    marginBottom: 5,
  },

  valor: {
    fontSize: 14,
    fontWeight: '700',
    color: '#263C58',
    lineHeight: 20,
  },

  separador: {
    height: 1,
    backgroundColor: '#EFF3F7',
    marginVertical: 14,
  },

  textoDocumento: {
    fontSize: 14,
    color: '#50637E',
    lineHeight: 23,
  },

  rotuloCampo: {
    fontSize: 13,
    color: '#435974',
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 10,
  },

  campo: {
    borderWidth: 1,
    borderColor: '#DEE6F0',
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: '#263C58',
  },

  campoDocumento: {
    minHeight: 290,
    lineHeight: 22,
    paddingTop: 14,
  },

  aviso: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    backgroundColor: '#EEF3FC',
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 18,
  },

  avisoTexto: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: '#58718F',
  },

  botaoPrincipal: {
    backgroundColor: '#2D5DA7',
    borderRadius: 13,
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 10,
  },

  botaoPrincipalTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  naoEncontrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },

  linkVoltar: {
    color: '#2457C5',
    fontWeight: '800',
    padding: 12,
  },
});
