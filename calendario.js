import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function TelaCalendario({ onVoltar }) {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Calendário</Text>
      
      <Text style={styles.texto}>Esta tela está em construção.</Text>
      <Text style={styles.texto}>
        Em breve, você poderá visualizar o calendário acadêmico, datas de provas e eventos da instituição aqui.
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
    flex: 1, // Faz a tela ocupar todo o espaço disponível
    backgroundColor: '#F3F5F9', // Mesma cor de fundo dos cards para manter o padrão visual
    padding: 24,
    justifyContent: 'center', // Centraliza o conteúdo verticalmente
    alignItems: 'center', // Centraliza o conteúdo horizontalmente
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2457C5', // Azul escuro do seu projeto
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