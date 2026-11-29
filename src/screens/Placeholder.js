import { useVisual } from '../components/common/Preferencias';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Placeholder() {
  const { visual } = useVisual();
  return (
    <View style={visual(styles.container)}>
      <Text style={visual(styles.titulo)}>Em construção</Text>
      <Text>Esta funcionalidade do diário logo estará disponível.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  titulo: {
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 10
  }
});