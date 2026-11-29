import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Botão "Sair" usado no canto direito do cabeçalho das telas iniciais.
export default function BotaoSair({ onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Sair da conta"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [estilos.botao, pressed && estilos.pressionado]}
    >
      <Ionicons name="log-out-outline" size={20} color="#B42318" />
      <Text style={estilos.texto}>Sair</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 8,
  },
  pressionado: {
    backgroundColor: '#FDE9E7',
  },
  texto: {
    color: '#B42318',
    fontSize: 15,
    fontWeight: '600',
  },
});
