import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

// Tela inicial para selecionar o tipo de acesso.
export default function TelaInicial({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>EduGestao</Text>

      <Text style={styles.subtitulo}>
        Selecione seu perfil de acesso
      </Text>

      {/* Encaminha para o login do professor. */}
      <Pressable
        style={styles.botao}
        onPress={() => navigation.navigate('LoginProfessor')}
      >
        <Text style={styles.textoBotao}>Professor</Text>
      </Pressable>

      {/* Encaminha para o login do administrador. */}
      <Pressable
        style={styles.botao}
        onPress={() => navigation.navigate('LoginAdm')}
      >
        <Text style={styles.textoBotao}>Administrador</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  titulo: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subtitulo: {
    fontSize: 16,
    marginBottom: 32,
    color: '#555555',
  },
  botao: {
    width: '100%',
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: '#2457A6',
    alignItems: 'center',
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});