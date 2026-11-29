import { useVisual } from './Preferencias';
import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ModalFormulario({ visible, titulo, onFechar, children }) {
  const { visual, cor: corVisual } = useVisual();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onFechar}>
      <KeyboardAvoidingView style={visual(styles.fundo)} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView edges={['bottom']} style={visual(styles.folha)}>
          <View style={visual(styles.cabecalho)}>
            <Text accessibilityRole="header" style={visual(styles.titulo)}>{titulo}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar formulário" onPress={onFechar} style={visual(styles.fechar)}>
              <Ionicons name="close" size={24} color={corVisual("#2457C5")} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={visual(styles.conteudo)}>
            {children}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.5)' },
  folha: { maxHeight: '92%', backgroundColor: '#FFFFFF', borderTopLeftRadius: 18, borderTopRightRadius: 18, overflow: 'hidden' },
  cabecalho: { flexDirection: 'row', alignItems: 'center', paddingLeft: 18, paddingRight: 6, minHeight: 60, borderBottomWidth: 1, borderBottomColor: '#E3E9F2' },
  titulo: { flex: 1, color: '#172B4D', fontWeight: '700', fontSize: 18 },
  fechar: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  conteudo: { padding: 18, paddingBottom: 24 },
});
