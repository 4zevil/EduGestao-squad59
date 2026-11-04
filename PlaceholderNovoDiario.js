import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PlaceholderNovoDiario() {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Novo diário</Text>
      <Text style={styles.texto}>
        Tela placeholder de criação de solicitação.
      </Text>
      <Text style={styles.texto}>
        Em breve será possível registrar um novo diário eletrônico por aqui.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 24,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 16,
    textAlign: 'center',
  },
  texto: {
    fontSize: 16,
    color: '#444',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
});
