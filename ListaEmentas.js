import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

// Importa as ementas cadastradas no arquivo JSON.
import ementasData from './data/ementas.json';

// Importa os dados das disciplinas para encontrar seus nomes.
import disciplinasData from './data/disciplinas.json';

// Importa os dados das turmas para encontrar seus nomes.
import turmasData from './data/turmas.json';

export default function ListaEmentas({ navigation }) {
  // Abre a tela de detalhes da ementa selecionada.
  function abrirEmenta(ementa) {
    navigation.navigate('TelaEmentaEspecifica', {
      ementa: ementa,
    });
  }

  return (
    <View style={styles.container}>
      {/* Título da tela. */}
      <Text style={styles.titulo}>Ementas</Text>

      {/* Lista todas as ementas cadastradas no JSON. */}
      <FlatList
        data={ementasData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          // Procura o nome da disciplina correspondente.
          const disciplina = disciplinasData.find(
            (disc) => disc.id === item.disciplinaId
          );

          // Procura a turma correspondente.
          const turma = turmasData.find(
            (t) => t.id === item.turmaId
          );

          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => abrirEmenta(item)}
            >
              {/* Mostra o nome da disciplina. */}
              <Text style={styles.nome}>
                {disciplina?.nome || item.nome || 'Disciplina não encontrada'}
              </Text>

              {/* Mostra a turma associada à ementa. */}
              <Text style={styles.detalhe}>
                Turma: {turma?.nome || item.turmaId || 'Não informada'}
              </Text>

              {/* Mostra o status atual da ementa. */}
              <Text style={styles.status}>
                Status: {item.status || 'Não informado'}
              </Text>

              <Text style={styles.acao}>Ver ementa {'>'}</Text>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.vazio}>
            Nenhuma ementa cadastrada.
          </Text>
        }
      />
    </View>
  );
}

// Estilos básicos da tela.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    padding: 16,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#222222',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  nome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222222',
  },
  detalhe: {
    fontSize: 14,
    marginTop: 8,
    color: '#555555',
  },
  status: {
    fontSize: 14,
    marginTop: 4,
    color: '#555555',
  },
  acao: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 12,
    color: '#2457C5',
  },
  vazio: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    marginTop: 24,
  },
});