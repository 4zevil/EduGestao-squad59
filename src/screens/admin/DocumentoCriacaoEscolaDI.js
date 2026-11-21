import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const NOMES = [
  'Centro Educacional Nova Esperança',
  'Escola Estadual Rio Cotinguiba',
  'Centro de Ensino Serra Azul',
  'Unidade Escolar Campo Verde',
  'Escola Estadual Beira-Mar',
];

const ENDERECOS = [
  'Rua da Conceição, 120 · Centro · Aracaju/SE',
  'Av. Coelho e Campos, 450 · São José · Aracaju/SE',
  'Praça Fausto Cardoso, s/n · Centro · Itabaiana/SE',
  'Rua Lagarto, 88 · Centro · Lagarto/SE',
  'Av. Paulo Barreto de Menezes, 210 · Rosa Elze · São Cristóvão/SE',
];

const SERIES = [
  '1º ano',
  '2º ano',
  '3º ano',
  '4º ano',
  '5º ano',
  '6º ano',
  '7º ano',
  '8º ano',
  '9º ano',
  '1ª série',
  '2ª série',
  '3ª série',
];

const MATERIAS = [
  'Língua Portuguesa',
  'Matemática',
  'História',
  'Geografia',
  'Ciências',
  'Educação Física',
  'Arte',
  'Língua Inglesa',
];

const PROFESSORES = [
  'Carlos Silva',
  'Ana Maria',
  'Helena Souza',
  'Marcos Andrade',
  'Patrícia Nunes',
];

const REDES = ['Estadual', 'Municipal'];
const DIRETORIAS = ['DEA', 'DEI', 'DEM'];
const TURNOS = ['Matutino', 'Vespertino', 'Noturno', 'Integral'];
const MODALIDADES = ['Regular', 'Tempo integral', 'EJA'];
const DEPENDENCIAS = [
  'Biblioteca',
  'Laboratório de ciências',
  'Laboratório de informática',
  'Quadra',
  'Refeitório',
  'Acessibilidade',
];

const MOTIVO_NEGACAO = 'Projeto não aprovado. É necessário revisar o cronograma e detalhar a distribuição de recursos antes de reenviar.';

function alternar(lista, valor) {
  return lista.includes(valor)
    ? lista.filter((item) => item !== valor)
    : [...lista, valor];
}

function Opcao({ rotulo, selecionada, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: selecionada }}
      accessibilityLabel={rotulo}
      onPress={onPress}
      style={[styles.opcao, selecionada && styles.opcaoSelecionada]}
    >
      <Text style={[styles.textoOpcao, selecionada && styles.textoOpcaoSelecionada]}>
        {rotulo}
      </Text>
    </Pressable>
  );
}

function Secao({ titulo, dica, children }) {
  return (
    <View style={styles.secao}>
      <Text style={styles.tituloSecao}>{titulo}</Text>
      <Text style={styles.dicaSecao}>{dica}</Text>
      <View style={styles.opcoes}>{children}</View>
    </View>
  );
}

export default function DocumentoCriacaoEscolaDI({ navigation }) {
  const [nome, setNome] = useState('');
  const [endereco, setEndereco] = useState('');
  const [series, setSeries] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [professores, setProfessores] = useState([]);
  const [rede, setRede] = useState('');
  const [diretoria, setDiretoria] = useState('');
  const [turno, setTurno] = useState('');
  const [modalidade, setModalidade] = useState('');
  const [dependencias, setDependencias] = useState([]);

  function enviar() {
    const faltando = [
      !nome && 'nome',
      !endereco && 'endereço',
      series.length === 0 && 'séries',
      materias.length === 0 && 'matérias',
      professores.length === 0 && 'professores',
      !rede && 'rede de ensino',
      !diretoria && 'diretoria regional',
      !turno && 'turno',
      !modalidade && 'modalidade',
    ].filter(Boolean);

    if (faltando.length > 0) {
      Alert.alert(
        'Seleção incompleta',
        `Selecione ${faltando.join(', ')} antes de enviar.`,
      );
      return;
    }

    Alert.alert(
      'Solicitação reenviada',
      'O reenvio é apenas demonstrativo e não altera os pedidos salvos do D.I.',
    );
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para a área do D.I."
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={22} color="#456186" />
        </Pressable>
        <View style={styles.cabecalhoTextos}>
          <Text style={styles.cabecalhoTitulo}>Solicitação negada</Text>
          <Text style={styles.cabecalhoSubtitulo}>Criação de escola</Text>
        </View>
      </View>

      <ScrollView
        style={styles.rolagem}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.documento}>
          <Text style={styles.seloDocumento}>DIRETORIA DE INSPEÇÃO</Text>
          <Text style={styles.tituloDocumento}>
            Documento de criação de novas escolas do D.I.
          </Text>
          <Text style={styles.metaDocumento}>DI-CRI/2026 · 17/11/2026 · processo ilustrativo</Text>
          <Text style={styles.textoDocumento}>
            Este documento registra a abertura de uma nova unidade na rede.
            Selecione o nome, o endereço, as séries, as matérias, os professores
            e os demais dados da escola. As opções são de demonstração e não
            constituem ato oficial da Diretoria de Inspeção.
          </Text>
        </View>

        <View style={styles.negacao}>
          <View style={styles.linhaNegacao}>
            <Ionicons name="alert-circle-outline" size={20} color="#B42318" />
            <Text style={styles.tituloNegacao}>Motivo da negação</Text>
          </View>
          <Text style={styles.textoNegacao}>{MOTIVO_NEGACAO}</Text>
          <Text style={styles.dataNegacao}>Parecer do D.I. em 05/11/2026 · processo ilustrativo</Text>
        </View>

        <Secao titulo="Nome" dica="Selecione o nome da nova escola">
          {NOMES.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={nome === item}
              onPress={() => setNome(item)}
            />
          ))}
        </Secao>

        <Secao titulo="Endereço" dica="Selecione o endereço da unidade">
          {ENDERECOS.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={endereco === item}
              onPress={() => setEndereco(item)}
            />
          ))}
        </Secao>

        <Secao titulo="Séries" dica="Selecione uma ou mais séries">
          {SERIES.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={series.includes(item)}
              onPress={() => setSeries((atual) => alternar(atual, item))}
            />
          ))}
        </Secao>

        <Secao titulo="Matérias" dica="Selecione uma ou mais matérias">
          {MATERIAS.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={materias.includes(item)}
              onPress={() => setMaterias((atual) => alternar(atual, item))}
            />
          ))}
        </Secao>

        <Secao titulo="Professores" dica="Selecione um ou mais professores">
          {PROFESSORES.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={professores.includes(item)}
              onPress={() => setProfessores((atual) => alternar(atual, item))}
            />
          ))}
        </Secao>

        <Secao titulo="Rede de ensino" dica="Selecione a rede">
          {REDES.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={rede === item}
              onPress={() => setRede(item)}
            />
          ))}
        </Secao>

        <Secao titulo="Diretoria regional" dica="Selecione a diretoria">
          {DIRETORIAS.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={diretoria === item}
              onPress={() => setDiretoria(item)}
            />
          ))}
        </Secao>

        <Secao titulo="Turno" dica="Selecione o turno de funcionamento">
          {TURNOS.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={turno === item}
              onPress={() => setTurno(item)}
            />
          ))}
        </Secao>

        <Secao titulo="Modalidade" dica="Selecione a modalidade de ensino">
          {MODALIDADES.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={modalidade === item}
              onPress={() => setModalidade(item)}
            />
          ))}
        </Secao>

        <Secao titulo="Dependências" dica="Selecione os espaços da unidade, se houver">
          {DEPENDENCIAS.map((item) => (
            <Opcao
              key={item}
              rotulo={item}
              selecionada={dependencias.includes(item)}
              onPress={() => setDependencias((atual) => alternar(atual, item))}
            />
          ))}
        </Secao>
      </ScrollView>

      <View style={styles.rodape}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar documento de criação de escola"
          style={({ pressed }) => [styles.botaoEnviar, pressed && styles.botaoPressionado]}
          onPress={enviar}
        >
          <Text style={styles.textoEnviar}>Enviar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F6F8FC' },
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
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E7EDF4',
  },
  cabecalhoTextos: { flex: 1 },
  cabecalhoTitulo: { color: '#213652', fontSize: 16, fontWeight: '800' },
  cabecalhoSubtitulo: { color: '#93A1B3', fontSize: 12, marginTop: 2 },
  rolagem: { flex: 1 },
  conteudo: { paddingHorizontal: 20, paddingBottom: 20 },
  documento: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4EAF2',
    padding: 16,
    marginBottom: 8,
  },
  seloDocumento: {
    color: '#2457C5',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  tituloDocumento: {
    color: '#192C49',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 26,
  },
  metaDocumento: { color: '#8B9BAD', fontSize: 12, marginTop: 8 },
  textoDocumento: { color: '#50637E', fontSize: 13.5, lineHeight: 21, marginTop: 12 },
  negacao: {
    backgroundColor: '#FDE9E7',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3C7C3',
    padding: 16,
    marginTop: 12,
  },
  linhaNegacao: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tituloNegacao: { color: '#B42318', fontSize: 14, fontWeight: '800' },
  textoNegacao: { color: '#7A2E28', fontSize: 13.5, lineHeight: 21, marginTop: 10 },
  dataNegacao: { color: '#A15B55', fontSize: 12, marginTop: 8 },
  secao: { marginTop: 18 },
  tituloSecao: { color: '#293A52', fontSize: 15, fontWeight: '800' },
  dicaSecao: { color: '#8290A2', fontSize: 12, marginTop: 3, marginBottom: 10 },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E3E9F1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxWidth: '100%',
  },
  opcaoSelecionada: { backgroundColor: '#E8EFFD', borderColor: '#2457C5' },
  textoOpcao: { color: '#304562', fontSize: 13, fontWeight: '600' },
  textoOpcaoSelecionada: { color: '#2457C5', fontWeight: '800' },
  rodape: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#E7EDF4',
    backgroundColor: '#F6F8FC',
  },
  botaoEnviar: {
    height: 50,
    borderRadius: 14,
    backgroundColor: '#2457C5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoPressionado: { backgroundColor: '#1B3F8B' },
  textoEnviar: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
