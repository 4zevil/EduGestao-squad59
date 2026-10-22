import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  FlatList, 
  TouchableOpacity, 
  SafeAreaView 
} from 'react-native';

// Importa os dados diretamente do ficheiro JSON
import turmasData from './data/turmas.json';

export default function MinhasTurmas({ navigation }) {
  const [busca, setBusca] = useState('');
  const [turmasFiltradas, setTurmasFiltradas] = useState([]);

  useEffect(() => {
    setTurmasFiltradas(turmasData);
  }, []);

  // Função para filtrar as turmas conforme o texto digitado
  const handleBusca = (texto) => {
    setBusca(texto);
    const termo = texto.toLowerCase();
    
    const filtradas = turmasData.filter((item) => 
      item.turma.toLowerCase().includes(termo) || 
      item.disciplina.toLowerCase().includes(termo)
    );
    
    setTurmasFiltradas(filtradas);
  };

  // Renderização de cada card individual
  const renderCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      activeOpacity={0.7}
      // Se usares React Navigation, navega para a tela Placeholder
      onPress={() => navigation?.navigate('TurmaPlaceholder', { turmaId: item.id })}
    >
      <Text style={styles.cardTitulo}>{item.turma} - {item.disciplina}</Text>
      
      <View style={styles.infoRow}>
        <Text style={styles.label}>Alunos:</Text>
        <Text style={styles.valor}>{item.alunos} alunos</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Dias de aula:</Text>
        <Text style={styles.valor}>{item.dias}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Sala:</Text>
        <Text style={styles.valor}>{item.sala}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Texto no topo */}
      <Text style={styles.titulo}>minhas turmas</Text>

      {/* Barra de pesquisa */}
      <TextInput
        style={styles.inputBusca}
        placeholder="pesquisar por turma ou disciplina..."
        placeholderTextColor="#8e8e93"
        value={busca}
        onChangeText={handleBusca}
      />

      {/* Lista de Cards */}
      <FlatList
        data={turmasFiltradas}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCard}
        contentContainerStyle={styles.listaContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma turma encontrada.</Text>
        }
      />
    </SafeAreaView>
  );
}

// Estilos Nativos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 16,
  },
  inputBusca: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
    marginBottom: 20,
  },
  listaContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    // Sombra no iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    // Sombra no Android
    elevation: 2,
  },
  cardTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  label: {
    fontWeight: 'bold',
    color: '#334155',
    marginRight: 6,
    fontSize: 14,
  },
  valor: {
    color: '#64748b',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 20,
    fontSize: 16,
  },
});