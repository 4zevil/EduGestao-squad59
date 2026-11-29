import { useVisual } from './Preferencias';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function DetalhesRecolhiveis({ titulo, children }) {
  const { visual, cor: corVisual } = useVisual();
  const [aberto, setAberto] = useState(false);
  return (
    <View style={visual(styles.grupo)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={titulo}
        accessibilityState={{ expanded: aberto }}
        onPress={() => setAberto(!aberto)}
        style={visual(styles.botao)}
      >
        <Text style={visual(styles.titulo)}>{titulo}</Text>
        <Ionicons name={aberto ? 'chevron-up' : 'chevron-down'} size={20} color={corVisual("#2457C5")} />
      </Pressable>
      {aberto ? <View style={visual(styles.conteudo)}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { marginVertical: 6 },
  botao: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  titulo: { flex: 1, color: '#2457C5', fontSize: 15, fontWeight: '600' },
  conteudo: { paddingBottom: 8 },
});
