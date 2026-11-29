import { useVisual } from '../../components/common/Preferencias';
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';

export default function TelaEscolaEspecifica({ route, navigation }) {
  const { visual } = useVisual();

  // Recebe os dados da escola selecionada na tela anterior
  const escola = route.params?.escola;

  // Verifica se os dados da escola foram recebidos
  if (!escola) {
    return (
      <View style={visual(styles.container)}>
        <Text style={visual(styles.titulo)}>
          Escola não encontrada.
        </Text>

        <Pressable
          style={visual(styles.botao)}
          onPress={() => navigation.goBack()}
        >
          <Text style={visual(styles.textoBotao)}>Voltar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={visual(styles.fundo)}
      contentContainerStyle={visual(styles.container)}
    >

      <Text style={visual(styles.titulo)}>
        Dados da escola
      </Text>

      <Text style={visual(styles.descricao)}>
        Confira as informações da escola selecionada.
      </Text>

      <View style={visual(styles.card)}>

        <Text style={visual(styles.rotulo)}>Nome da escola</Text>
        <Text style={visual(styles.valor)}>{escola.nome.trim()}</Text>

        <View style={visual(styles.divisor)} />

        <Text style={visual(styles.rotulo)}>Identificação</Text>
        <Text style={visual(styles.valor)}>{escola.id}</Text>

        <View style={visual(styles.divisor)} />

        <Text style={visual(styles.rotulo)}>Código da escola</Text>
        <Text style={visual(styles.valor)}>{escola.codigo}</Text>

        <View style={visual(styles.divisor)} />

        <Text style={visual(styles.rotulo)}>Endereço</Text>
        <Text style={visual(styles.valor)}>{escola.endereco}</Text>

        <View style={visual(styles.divisor)} />

        <Text style={visual(styles.rotulo)}>Cidade</Text>
        <Text style={visual(styles.valor)}>{escola.cidade}</Text>

        <View style={visual(styles.divisor)} />

        <Text style={visual(styles.rotulo)}>Estado</Text>
        <Text style={visual(styles.valor)}>{escola.estado}</Text>

      </View>

      <View style={visual(styles.cardFuturo)}>
        <Text style={visual(styles.tituloFuturo)}>
          Funcionalidades futuras
        </Text>

        <Text style={visual(styles.textoFuturo)}>
          Aqui poderão ser adicionadas funcionalidades para
          gerenciar alunos, professores, turmas e outras
          informações relacionadas à escola.
        </Text>
      </View>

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
    color: '#666',
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },

  rotulo: {
    fontSize: 14,
    color: '#777',
    marginBottom: 6,
  },

  valor: {
    fontSize: 17,
    color: '#222',
    fontWeight: '500',
  },

  divisor: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 15,
  },

  cardFuturo: {
    backgroundColor: '#E8EEFC',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
  },

  tituloFuturo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 10,
  },

  textoFuturo: {
    fontSize: 14,
    color: '#444',
    lineHeight: 21,
  },

  botao: {
    backgroundColor: '#2457C5',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

});