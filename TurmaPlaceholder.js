import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';

export default function TurmaPlaceholder({ route, navigation }) {
  const turmaId = route?.params?.turmaId;

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Tela da Turma (Placeholder)</Text>
      <Text style={styles.subtitulo}>ID da Turma Selecionada: {turmaId || 'N/A'}</Text>
      
      <TouchableOpacity 
        style={styles.botaoVoltar}
        onPress={() => navigation?.goBack()}
      >
        <Text style={styles.textoBotao}>← Voltar para Minhas Turmas</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f4f6f9',
    padding: 20,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 10,
  },
  subtitulo: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 20,
  },
  botaoVoltar: {
    padding: 12,
    backgroundColor: '#2563eb',
    borderRadius: 8,
  },
  textoBotao: {
    color: '#ffffff',
    fontWeight: '600',
  },
});