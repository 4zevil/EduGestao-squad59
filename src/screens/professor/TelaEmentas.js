import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet
} from 'react-native';

import { Picker } from '@react-native-picker/picker';

import ementasData from '../../data/ementas.json';
import turmasData from '../../data/turmas.json';
import disciplinasData from '../../data/disciplinas.json';
import professoresData from '../../data/professores.json';
import professorTurmasData from '../../data/professorTurmas.json';

export default function MinhasEmentas({ navigation, route }) {

  const nomeProfessorLogado = route.params?.nomeProfessor;
  const [pesquisa, setPesquisa] = useState('');
  const [turmaSelecionada, setTurmaSelecionada] = useState('Todas');
  const [materiaSelecionada, setMateriaSelecionada] = useState('Todas');

  const ementasCompletas = ementasData.map(ementa => {

    const turma = turmasData.find(
      item => item.id === ementa.turmaId
    );

    const disciplina = disciplinasData.find(
      item => item.id === ementa.disciplinaId
    );

    const vinculo = professorTurmasData.find(
      item =>
        item.turmaId === ementa.turmaId &&
        item.disciplinaId === ementa.disciplinaId
    );

    const professor = vinculo
      ? professoresData.find(item => item.codigo === vinculo.professorId)
      : null;

    return {
      ...ementa,

      nomeTurma: turma ? turma.turma : 'Turma não encontrada',
      sala: turma ? turma.sala : 'Não informada',
      nomeMateria: disciplina ? disciplina.nome : 'Matéria não encontrada',
      nomeProfessor: professor ? professor.nome : 'Professor não encontrado'
    };

  });

  const ementasDoProfessor = ementasCompletas.filter(item =>
    item.nomeProfessor === nomeProfessorLogado
  );

  const turmas = [
    'Todas',
    ...new Set(ementasDoProfessor.map(item => item.nomeTurma))
  ];

  const materias = [
    'Todas',
    ...new Set(disciplinasData.map(item => item.nome))
  ];

  const ementasFiltradas = ementasDoProfessor.filter(item => {

    const termo = pesquisa.toLowerCase().trim();

    const correspondePesquisa =
      (item.nome || '').toLowerCase().includes(termo) ||
      item.nomeTurma.toLowerCase().includes(termo) ||
      item.nomeMateria.toLowerCase().includes(termo) ||
      item.nomeProfessor.toLowerCase().includes(termo);

    const correspondeTurma =
      turmaSelecionada === 'Todas' ||
      item.nomeTurma === turmaSelecionada;

    const correspondeMateria =
      materiaSelecionada === 'Todas' ||
      item.nomeMateria === materiaSelecionada;

    return (
      correspondePesquisa &&
      correspondeTurma &&
      correspondeMateria
    );

  });

  return (

    <View style={styles.container}>

      {/* Título */}
      <Text style={styles.titulo}>
        Minhas Ementas
      </Text>

      <Text style={styles.descricao}>
        Consulte suas ementas cadastradas
      </Text>

      {/* Barra de pesquisa */}
      <TextInput
        style={styles.pesquisa}
        placeholder="Pesquisar por ementa"
        placeholderTextColor="#888"
        value={pesquisa}
        onChangeText={setPesquisa}
      />

      {/* Filtros */}
      <View style={styles.filtros}>

        <View style={styles.filtro}>
          <Text style={styles.label}>
            Filtrar por turma
          </Text>

          <Picker
            selectedValue={turmaSelecionada}
            onValueChange={setTurmaSelecionada}
            style={styles.picker}
          >
            {turmas.map(turma => (
              <Picker.Item
                key={turma}
                label={turma}
                value={turma}
              />
            ))}
          </Picker>
        </View>

        <View style={styles.filtro}>
          <Text style={styles.label}>
            Filtrar por matéria
          </Text>

          <Picker
            selectedValue={materiaSelecionada}
            onValueChange={setMateriaSelecionada}
            style={styles.picker}
          >
            {materias.map(materia => (
              <Picker.Item
                key={materia}
                label={materia}
                value={materia}
              />
            ))}
          </Picker>
        </View>

      </View>

      {/* Lista de ementas */}
      <Text style={styles.subtitulo}>
        Ementas cadastradas
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>

        {ementasFiltradas.length > 0 ? (

          ementasFiltradas.map(item => (

            <Pressable
              key={item.id}
              style={styles.card}
              onPress={() =>
                // TelaEmentaEspecifica lê os campos "disciplina" e "turma"
                navigation.navigate('EmentaEspecifica', {
                  ementa: {
                    ...item,
                    disciplina: item.nomeMateria,
                    turma: item.nomeTurma
                  }
                })
              }
            >

              <View style={styles.cardTopo}>

                <Text style={styles.turma}>
                  {item.nomeTurma}
                </Text>

                <Text style={styles.identificacao}>
                  {item.id}
                </Text>

              </View>

              <Text style={styles.materia}>
                {item.nomeMateria}
              </Text>

              <Text style={styles.nomeEmenta}>
                Status: {item.status || 'Não informado'}
              </Text>

              <Text style={styles.informacao}>
                Professor: {item.nomeProfessor}
              </Text>

              <Text style={styles.informacao}>
                Sala: {item.sala}
              </Text>

              <Text style={styles.visualizar}>
                Visualizar ementa →
              </Text>

            </Pressable>

          ))

        ) : (

          <Text style={styles.semResultados}>
            Nenhuma ementa encontrada.
          </Text>

        )}

      </ScrollView>

    </View>

  );

}

// Estilização
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
    padding: 20,
    paddingTop: 55
  },

  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 5
  },

  descricao: {
    fontSize: 14,
    color: '#777',
    marginBottom: 20
  },

  pesquisa: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#DDD',
    fontSize: 14
  },

  filtros: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20
  },

  filtro: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 5
  },

  label: {
    fontSize: 11,
    color: '#555',
    paddingTop: 8,
    paddingLeft: 8
  },

  picker: {
    height: 50
  },

  subtitulo: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333'
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3
  },

  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10
  },

  turma: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2457C5'
  },

  identificacao: {
    fontSize: 12,
    color: '#888'
  },

  materia: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5
  },

  nomeEmenta: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12
  },

  informacao: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8
  },

  visualizar: {
    color: '#2457C5',
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 10
  },

  semResultados: {
    textAlign: 'center',
    color: '#777',
    marginTop: 30,
    fontSize: 15
  }

});