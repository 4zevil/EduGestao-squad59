import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  FlatList,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';

// Opções pré-definidas para os seletores
const PROCESSOS_DISPONIVEIS = [
  'Processo Administrativo 2026/00481',
  'Processo Administrativo 2026/00495',
  'Processo de Inspeção 2026/00112',
  'Processo de Regularização 2026/00304',
];

const ORGAOS_EMISSORES = [
  'Departamento de Inspeção (DI)',
  'Direção Institucional de Educação',
  'Coordenação de Supervisão Escolar',
  'Secretaria Municipal de Educação',
];

export default function NovaPortariaDI({ navigation }) {
  // Estados principais do formulário
  const [processoRelacionado, setProcessoRelacionado] = useState(
    'Processo Administrativo 2026/00481'
  );
  const [numeroPortaria, setNumeroPortaria] = useState('184/2026');
  const [orgaoEmissor, setOrgaoEmissor] = useState(
    'Departamento de Inspeção (DI)'
  );
  const [dataEmissao, setDataEmissao] = useState('29/09/2026');
  const [dataVigencia, setDataVigencia] = useState('01/01/2027');
  const [ementa, setEmenta] = useState(
    'Autoriza o funcionamento da Escola Municipal Jardim das Flores e dá outras providências.'
  );
  const [textoLegal, setTextoLegal] = useState(
    'O DEPARTAMENTO DE INSPEÇÃO, no uso das suas atribuições legais e considerando o Processo Administrativo n.º 2026/00481, RESOLVE: Art. 1.º Autorizar o funcionamento da Escola Municipal Jardim das Flores...'
  );

  // Estados de controle dos Modais
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTipo, setModalTipo] = useState(null); // 'processo' | 'orgao'
  const [jsonModalVisible, setJsonModalVisible] = useState(false);
  const [jsonGerado, setJsonGerado] = useState('');

  // Função para formatar data automaticamente (DD/MM/AAAA)
  const formatarData = (texto, setter) => {
    const numeros = texto.replace(/\D/g, '');
    let formatado = numeros;
    if (numeros.length > 2) {
      formatado = `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    }
    if (numeros.length > 4) {
      formatado = `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4, 8)}`;
    }
    setter(formatado);
  };

  // Monta o payload JSON padronizado
  const gerarObjetoJSON = (statusRegistro = 'RASCUNHO') => {
    return {
      departamento: 'DI',
      etapaAtual: 3,
      totalEtapas: 4,
      status: statusRegistro,
      criadoEm: new Date().toISOString(),
      dadosPortaria: {
        processoRelacionado: processoRelacionado.trim(),
        numero: numeroPortaria.trim(),
        orgaoEmissor: orgaoEmissor.trim(),
        datas: {
          emissao: dataEmissao.trim(),
          vigencia: dataVigencia.trim(),
        },
        conteudo: {
          ementa: ementa.trim(),
          textoLegalIntegral: textoLegal.trim(),
        },
      },
    };
  };

  // Validação básica antes de avançar/salvar
  const validarCampos = () => {
    if (!processoRelacionado || !numeroPortaria || !orgaoEmissor) {
      Alert.alert(
        'Campos obrigatórios',
        'Preencha o processo relacionado, o número da portaria e o órgão emissor.'
      );
      return false;
    }
    if (dataEmissao.length < 10 || dataVigencia.length < 10) {
      Alert.alert(
        'Data inválida',
        'Informe as datas de emissão e vigência no formato DD/MM/AAAA.'
      );
      return false;
    }
    if (!ementa.trim() || !textoLegal.trim()) {
      Alert.alert(
        'Texto incompleto',
        'A ementa e o texto legal integral devem ser preenchidos.'
      );
      return false;
    }
    return true;
  };

  // Ação do botão "Guardar" (salva rascunho em JSON)
  const handleGuardarRascunho = () => {
    const payload = gerarObjetoJSON('RASCUNHO_SALVO');
    const jsonString = JSON.stringify(payload, null, 2);
    setJsonGerado(jsonString);
    console.log('JSON Rascunho Salvo:', jsonString);
    Alert.alert(
      'Rascunho Guardado',
      'Os dados da portaria foram estruturados em JSON com sucesso.',
      [{ text: 'Visualizar JSON', onPress: () => setJsonModalVisible(true) }, { text: 'OK' }]
    );
  };

  // Ação do botão principal "Rever portaria"
  const handleReverPortaria = () => {
    if (!validarCampos()) return;
    const payload = gerarObjetoJSON('AGUARDANDO_REVISAO');
    const jsonString = JSON.stringify(payload, null, 2);
    setJsonGerado(jsonString);
    console.log('JSON Enviado para Revisão:', jsonString);
    setJsonModalVisible(true);
  };

  const abrirSeletor = (tipo) => {
    setModalTipo(tipo);
    setModalVisible(true);
  };

  const selecionarItemModal = (item) => {
    if (modalTipo === 'processo') {
      setProcessoRelacionado(item);
    } else if (modalTipo === 'orgao') {
      setOrgaoEmissor(item);
    }
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Cabeçalho Superior */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack && navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={22} color="#1E293B" />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Nova portaria</Text>
          <Text style={styles.headerSubtitle}>Departamento de Inspeção • Etapa 3 de 4</Text>
        </View>

        <TouchableOpacity onPress={handleGuardarRascunho} activeOpacity={0.7}>
          <Text style={styles.saveDraftText}>Guardar</Text>
        </TouchableOpacity>
      </View>

      {/* Barra de Progresso (Stepper) */}
      <View style={styles.stepperContainer}>
        <View style={styles.stepItem}>
          <View style={[styles.stepBar, styles.stepBarCompleted]} />
          <Text style={styles.stepTextCompleted}>Processo</Text>
        </View>
        <View style={styles.stepItem}>
          <View style={[styles.stepBar, styles.stepBarCompleted]} />
          <Text style={styles.stepTextCompleted}>Dados</Text>
        </View>
        <View style={styles.stepItem}>
          <View style={[styles.stepBar, styles.stepBarActive]} />
          <Text style={styles.stepTextActive}>Texto legal</Text>
        </View>
        <View style={styles.stepItem}>
          <View style={styles.stepBar} />
          <Text style={styles.stepText}>Revisão</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner Informativo */}
        <View style={styles.infoBanner}>
          <Feather name="file-text" size={20} color="#2B4C7E" style={styles.infoIcon} />
          <Text style={styles.infoText}>
            Toda portaria do Departamento de Inspeção deve estar vinculada a um documento ou processo institucional válido.
          </Text>
        </View>

        {/* Campo: Documento ou processo relacionado */}
        <Text style={styles.label}>Documento ou processo relacionado</Text>
        <TouchableOpacity
          style={styles.selectorBox}
          onPress={() => abrirSeletor('processo')}
          activeOpacity={0.7}
        >
          <Feather name="paperclip" size={18} color="#64748B" style={styles.inputIcon} />
          <Text style={styles.selectorText} numberOfLines={1}>
            {processoRelacionado}
          </Text>
          <Feather name="chevron-down" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* Campo: Número (Full Width, sem o segundo campo riscado) */}
        <Text style={styles.label}>Número</Text>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.textInput}
            value={numeroPortaria}
            onChangeText={setNumeroPortaria}
            placeholder="Ex: 184/2026"
            placeholderTextColor="#94A3B8"
          />
        </View>

        {/* Campo: Órgão emissor */}
        <Text style={styles.label}>Órgão emissor</Text>
        <TouchableOpacity
          style={styles.selectorBox}
          onPress={() => abrirSeletor('orgao')}
          activeOpacity={0.7}
        >
          <Text style={styles.selectorText} numberOfLines={1}>
            {orgaoEmissor}
          </Text>
          <Feather name="chevron-down" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* Campos lado a lado: Emissão e Vigência */}
        <View style={styles.rowContainer}>
          <View style={styles.halfColumn}>
            <Text style={styles.label}>Emissão</Text>
            <View style={styles.inputBox}>
              <Feather name="calendar" size={17} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={dataEmissao}
                onChangeText={(txt) => formatarData(txt, setDataEmissao)}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
          </View>

          <View style={styles.halfColumn}>
            <Text style={styles.label}>Vigência</Text>
            <View style={styles.inputBox}>
              <Feather name="calendar" size={17} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={dataVigencia}
                onChangeText={(txt) => formatarData(txt, setDataVigencia)}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
          </View>
        </View>

        {/* Campo: Ementa */}
        <Text style={styles.label}>Ementa</Text>
        <View style={[styles.inputBox, styles.textAreaEmenta]}>
          <TextInput
            style={[styles.textInput, styles.textAreaInput]}
            value={ementa}
            onChangeText={setEmenta}
            placeholder="Descreva resumidamente o objeto da portaria..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Campo: Texto legal integral */}
        <Text style={styles.label}>Texto legal integral</Text>
        <View style={[styles.inputBox, styles.textAreaLegal]}>
          <TextInput
            style={[styles.textInput, styles.textAreaInput]}
            value={textoLegal}
            onChangeText={setTextoLegal}
            placeholder="Redija o texto completo da portaria..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>
        <Text style={styles.helperText}>
          Escreva o teor completo, incluindo considerandos, artigos, vigência e assinatura.
        </Text>
      </ScrollView>

      {/* Rodapé Fixo com Botão Principal */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleReverPortaria}
          activeOpacity={0.85}
        >
          <Feather name="arrow-right" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.primaryButtonText}>Rever portaria</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de Seleção (Processo / Órgão Emissor) */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalTipo === 'processo'
                  ? 'Selecionar Processo'
                  : 'Selecionar Órgão Emissor'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#475569" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={modalTipo === 'processo' ? PROCESSOS_DISPONIVEIS : ORGAOS_EMISSORES}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const selecionado =
                  (modalTipo === 'processo' && item === processoRelacionado) ||
                  (modalTipo === 'orgao' && item === orgaoEmissor);

                return (
                  <TouchableOpacity
                    style={[
                      styles.modalOption,
                      selecionado && styles.modalOptionSelected,
                    ]}
                    onPress={() => selecionarItemModal(item)}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        selecionado && styles.modalOptionTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                    {selecionado && (
                      <Ionicons name="checkmark-circle" size={20} color="#264673" />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Modal de Visualização do JSON Salvo */}
      <Modal
        visible={jsonModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setJsonModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Payload JSON Gerado (DI)</Text>
              <TouchableOpacity onPress={() => setJsonModalVisible(false)}>
                <Ionicons name="close" size={24} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.jsonBox}>
              <Text style={styles.jsonText}>{jsonGerado}</Text>
            </ScrollView>

            <TouchableOpacity
              style={[styles.primaryButton, { marginTop: 14 }]}
              onPress={() => setJsonModalVisible(false)}
            >
              <Text style={styles.primaryButtonText}>Confirmar e Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 16 : 8,
    paddingBottom: 12,
    backgroundColor: '#F8FAFC',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  saveDraftText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#264673',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  stepperContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 8,
  },
  stepItem: {
    flex: 1,
  },
  stepBar: {
    height: 3,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    marginBottom: 6,
  },
  stepBarCompleted: {
    backgroundColor: '#94A3B8',
  },
  stepBarActive: {
    backgroundColor: '#264673',
  },
  stepText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  stepTextCompleted: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  stepTextActive: {
    fontSize: 11,
    color: '#264673',
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2F8',
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#DCE4F0',
  },
  infoIcon: {
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
    marginTop: 4,
  },
  selectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 14,
  },
  selectorText: {
    flex: 1,
    fontSize: 14,
    color: '#1E293B',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#1E293B',
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfColumn: {
    flex: 1,
  },
  textAreaEmenta: {
    height: 92,
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
  textAreaLegal: {
    height: 150,
    paddingVertical: 10,
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  textAreaInput: {
    height: '100%',
    lineHeight: 20,
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginBottom: 12,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: '#264673',
    height: 50,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '65%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
  },
  modalOptionSelected: {
    backgroundColor: '#EEF2F8',
  },
  modalOptionText: {
    fontSize: 14,
    color: '#334155',
    flex: 1,
  },
  modalOptionTextSelected: {
    fontWeight: '600',
    color: '#264673',
  },
  jsonBox: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 14,
  },
  jsonText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: '#38BDF8',
    lineHeight: 18,
  },
});