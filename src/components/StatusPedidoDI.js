import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS_DI } from '../utils/pedidosEscolasDI';

export default function StatusPedidoDI({ status, pequeno = false }) {
  const categoria = CATEGORIAS_DI.find((item) => item.id === status);

  if (!categoria) return null;

  return (
    <View style={[styles.etiqueta, { backgroundColor: categoria.fundo }, pequeno && styles.pequena]}>
      <View style={[styles.ponto, { backgroundColor: categoria.cor }]} />
      <Text style={[styles.texto, { color: categoria.cor }, pequeno && styles.textoPequeno]}>
        {categoria.singular}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  etiqueta: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center',
    borderRadius: 18, paddingHorizontal: 12, paddingVertical: 7, gap: 6,
  },
  pequena: { paddingHorizontal: 9, paddingVertical: 5 },
  ponto: { width: 6, height: 6, borderRadius: 3 },
  texto: { fontSize: 13, fontWeight: '700' },
  textoPequeno: { fontSize: 11 },
});
