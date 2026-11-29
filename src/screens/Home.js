import { useVisual } from '../components/common/Preferencias';
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

// O { navigation } permite que essa tela mude para outras telas
export default function Home({ navigation }) {
  const { visual } = useVisual();
  return (
    <View style={visual(styles.container)}>
      <Text style={visual(styles.titulo)}>Menu do Professor</Text>

      {/* Botão de exemplo para uma tela que já existe */}
      <TouchableOpacity
        style={visual(styles.botao)}
        onPress={() => navigation.navigate('Turmas')}
      >
        <Text style={visual(styles.textoBotao)}>Minhas Turmas</Text>
      </TouchableOpacity>

      {/* Botão direcionando para o Placeholder (Em Construção) */}
      <TouchableOpacity
        style={visual(styles.botaoIncompleto)}
        onPress={() => navigation.navigate('EmConstrucao')}
      >
        <Text style={visual(styles.textoBotao)}>Ementas (Em Breve)</Text>
      </TouchableOpacity>

      {/* Você pode copiar e colar esse botãoIncompleto para Avisos, Solicitações, etc */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5'
  },
  titulo: {
    fontSize: 24,
    marginBottom: 30,
    fontWeight: 'bold'
  },
  botao: {
    backgroundColor: '#007BFF',
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
    width: '80%',
    alignItems: 'center'
  },
  botaoIncompleto: {
    backgroundColor: '#6c757d', // Cor cinza para indicar que está em construção
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
    width: '80%',
    alignItems: 'center'
  },
  textoBotao: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold'
  }
});