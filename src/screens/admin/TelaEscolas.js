import { useVisual } from '../../components/common/Preferencias';
import React, { useState } from 'react';
import { Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { CampoPesquisa } from '../../components/common/Campos';

import escolasData from '../../data/escolas.json';

export default function TelaEscolas({ navigation }) {
  const { visual } = useVisual();
  const [pesquisa, setPesquisa] = useState('');

  const escolasFiltradas = escolasData.filter((escola) =>
    escola.nome.toLowerCase().includes(pesquisa.toLowerCase().trim())
  );

  return (
    <ScrollView
      style={visual(styles.fundo)}
      contentContainerStyle={visual(styles.container)}
    >
      <Text style={visual(styles.descricao)}>
        Pesquise e selecione uma escola para visualizar seus dados.
      </Text>

      <CampoPesquisa value={pesquisa} onChangeText={setPesquisa} placeholder="Pesquisar pelo nome da escola..." style={visual({ marginBottom: 18 })} />

      <Text style={visual(styles.contagem)}>
        {escolasFiltradas.length} escolas encontradas
      </Text>

      {escolasFiltradas.length === 0 ? (
        <Text style={visual(styles.semResultado)}>
          Nenhuma escola encontrada.
        </Text>
      ) : (
        escolasFiltradas.map((escola) => (
          <Pressable
            key={escola.id}
            style={visual(styles.card)}
            onPress={() =>
              navigation.navigate('EscolaEspecifica', {
                escola: escola,
              })
            }
          >
            <Text style={visual(styles.nomeEscola)}>
              {escola.nome.trim()}
            </Text>

            <Text style={visual(styles.info)}>
              Código: {escola.codigo}
            </Text>

            <Text style={visual(styles.info)}>
              Cidade: {escola.cidade} - {escola.estado}
            </Text>

            <Text style={visual(styles.link)}>
              Visualizar escola
            </Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: '#F3F6FC',
  },
  container: {
    padding: 24,
    paddingTop: 30,
  },
  titulo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 10,
  },
  descricao: {
    fontSize: 15,
    color: '#555',
    marginBottom: 22,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D5DCE8',
    borderRadius: 10,
    padding: 15,
    fontSize: 15,
    marginBottom: 18,
  },
  contagem: {
    color: '#555',
    fontSize: 14,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E6EF',
  },
  nomeEscola: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 12,
  },
  info: {
    fontSize: 14,
    color: '#555',
    marginBottom: 7,
  },
  link: {
    color: '#2457C5',
    fontWeight: 'bold',
    marginTop: 12,
  },
  semResultado: {
    textAlign: 'center',
    color: '#777',
    marginTop: 30,
    fontSize: 16,
  },
});