import { useVisual } from './Preferencias';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { MASCARAS } from '../../utils/inputMask';

export const CORES_CAMPO = {
  texto: '#1E293B',
  rotulo: '#334155',
  ajuda: '#64748B',
  borda: '#CBD5E1',
  fundo: '#FFFFFF',
  foco: '#2457C5',
  erro: '#B42318',
  placeholder: '#94A3B8',
};

// Campo de texto padrão do aplicativo: rótulo em cima, caixa com borda e,
// quando há máscara (cpf, data, hora, numero), formatação automática.
export function CampoTexto({
  rotulo,
  obrigatorio = false,
  mascara,
  value,
  onChangeText,
  placeholder,
  ajuda,
  erro,
  multiline = false,
  style,
  onFocus,
  onBlur,
  maxLength,
  ...resto
}) {
  const { visual, cor: corVisual } = useVisual();
  const [focado, setFocado] = React.useState(false);
  const config = mascara ? MASCARAS[mascara] : null;

  return (
    <View style={visual([estilos.grupo, style])}>
      {rotulo ? (
        <Text style={visual(estilos.rotulo)}>
          {rotulo}
          {obrigatorio ? <Text style={visual(estilos.obrigatorio)}> *</Text> : null}
        </Text>
      ) : null}
      <TextInput
        accessibilityLabel={rotulo}
        value={value}
        onChangeText={(texto) => onChangeText?.(config ? config.formatar(texto) : texto)}
        placeholder={placeholder ?? config?.exemplo}
        placeholderTextColor={corVisual(CORES_CAMPO.placeholder)}
        keyboardType={config?.teclado ?? 'default'}
        maxLength={config ? config.maximo : (maxLength ?? (multiline ? 10000 : 200))}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        onFocus={(evento) => { setFocado(true); onFocus?.(evento); }}
        onBlur={(evento) => { setFocado(false); onBlur?.(evento); }}
        style={visual([
          estilos.caixa,
          Platform.OS === 'web' && { outlineStyle: 'none' },
          multiline && estilos.caixaMultilinha,
          focado && estilos.caixaFocada,
          erro && estilos.caixaErro,
        ])}
        {...resto}
      />
      {erro ? (
        <Text style={visual(estilos.erro)}>{erro}</Text>
      ) : ajuda ? (
        <Text style={visual(estilos.ajuda)}>{ajuda}</Text>
      ) : null}
    </View>
  );
}

// Barra de pesquisa padrão: ícone de lupa e botão para limpar.
export function CampoPesquisa({ value, onChangeText, placeholder = 'Pesquisar...', style }) {
  const { visual, cor: corVisual } = useVisual();
  return (
    <View style={visual([estilos.pesquisa, style])}>
      <Ionicons name="search-outline" size={20} color={corVisual(CORES_CAMPO.ajuda)} />
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={corVisual(CORES_CAMPO.placeholder)}
        style={visual([estilos.textoPesquisa, Platform.OS === 'web' && { outlineStyle: 'none' }])}
        returnKeyType="search"
        maxLength={200}
        autoCorrect={false}
        autoCapitalize="none"
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Limpar pesquisa"
          hitSlop={10}
          onPress={() => onChangeText('')}
        >
          <Ionicons name="close-circle" size={20} color={corVisual(CORES_CAMPO.placeholder)} />
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: {
    marginBottom: 14,
    minWidth: 0,
  },
  rotulo: {
    fontSize: 14,
    fontWeight: '600',
    color: CORES_CAMPO.rotulo,
    marginBottom: 6,
  },
  obrigatorio: {
    color: CORES_CAMPO.erro,
  },
  caixa: {
    minHeight: 48,
    width: '100%',
    backgroundColor: CORES_CAMPO.fundo,
    borderWidth: 1,
    borderColor: CORES_CAMPO.borda,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: CORES_CAMPO.texto,
  },
  caixaMultilinha: {
    minHeight: 96,
  },
  caixaFocada: {
    borderColor: CORES_CAMPO.foco,
    borderWidth: 1.5,
  },
  caixaErro: {
    borderColor: CORES_CAMPO.erro,
  },
  ajuda: {
    fontSize: 12.5,
    color: CORES_CAMPO.ajuda,
    marginTop: 5,
  },
  erro: {
    fontSize: 12.5,
    color: CORES_CAMPO.erro,
    marginTop: 5,
  },
  pesquisa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    backgroundColor: CORES_CAMPO.fundo,
    borderWidth: 1,
    borderColor: CORES_CAMPO.borda,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  textoPesquisa: {
    flex: 1,
    fontSize: 16,
    color: CORES_CAMPO.texto,
    minWidth: 0,
    paddingVertical: 10,
  },
});
