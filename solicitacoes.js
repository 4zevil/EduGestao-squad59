import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function TelaSolicitacoes({ onVoltar }) {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Solicitações</Text>
      
      <Text style={styles.texto}>Esta tela está em construção.</Text>
      <Text style={styles.texto}>
        Aqui você poderá gerenciar requerimentos de alunos, enviar atestados, e acompanhar o status de pedidos feitos à secretaria ou coordenação.
      </Text>

      {/* Botão para voltar ao Dashboard */}
      <Pressable style={styles.botaoVoltar} onPress={onVoltar}>
        <Text style={styles.textoBotao}>Voltar ao Início</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    backgroundColor: '#F3F5F9',
    padding: 24,
    justifyContent: 'center', 
    alignItems: 'center', 
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 16,
  },
  texto: {
    fontSize: 16,
    color: '#444',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  botaoVoltar: {
    backgroundColor: '#2457C5',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    marginTop: 32,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});