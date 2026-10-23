import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react'; // Permite controlar qual tela será exibida.

import aulas from './data/aulas.json'; // Contém as aulas cadastradas.
import turmas from './data/turmas.json'; // Contém os nomes e dados das turmas.
import disciplinas from './data/disciplinas.json'; // Contém os nomes das disciplinas.
import professores from './data/professores.json'; // Relaciona o professor ao seu código.


function obterDataAtual() {
  const hoje = new Date(); // Obtém a data atual do dispositivo.

  return hoje.toLocaleDateString('pt-BR', {
    weekday: 'long', // Exibe o dia da semana.
    day: 'numeric', // Exibe o número do dia.
    month: 'long', // Exibe o nome do mês.
  });
}


export default function TelaProfessor({ nome, onSair }) {
  const [mostrarNotificacoes, setMostrarNotificacoes] = useState(false);

  if (mostrarNotificacoes) {
  return (
    <View style={styles.container}>
      {/* Tela provisória de notificações. */}
      <Text style={styles.message}>Notificações</Text>
      <Text>Suas notificações aparecerão aqui.</Text>

      {/* Retorna ao Dashboard do professor. */}
      <Pressable
        style={styles.button}
        onPress={() => setMostrarNotificacoes(false)}
      >
        <Text style={styles.buttonText}>Voltar</Text>
      </Pressable>
    </View>
  );
}
  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <View style={styles.informacoesProfessor}>
          <Text style={styles.message}>Olá, {nome}</Text>
          <Text style={styles.data}> {obterDataAtual()} </Text>
        </View>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="Abrir notificações" style={styles.botaoNotificacoes} onPress={() => setMostrarNotificacoes(true)}>
        <Text style={styles.iconeNotificacoes}>♧</Text>
      </Pressable>

      <Pressable accessibilityRole="button" style={styles.button} onPress={onSair}>
        <Text style={styles.buttonText}>Sair</Text>
      </Pressable>
      
    </View>
  );
}

const styles = StyleSheet.create({
 
container: {
  flex: 1, // Ocupa a tela inteira.
  backgroundColor: '#fff',
  padding: 24,
},
cabecalho: {
  marginTop: 40,
  flexDirection: 'row', // Coloca saudação e botão lado a lado.
  justifyContent: 'space-between', // Separa os elementos.
  alignItems: 'center',
},

informacoesProfessor: {
  flex: 1, // Reserva o espaço disponível para o nome e a data.
},

botaoNotificacoes: {
  backgroundColor: '#E8EEFA',
  padding: 14,
  borderRadius: 12,
  marginLeft: 12,
},

iconeNotificacoes: {
  fontSize: 22,
  color: '#2457C5',
},

data: {
  fontSize: 16,
  color: '#666',
  marginTop: 8,
},

  message: {
    fontSize: 26,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2457C5',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 10,
    marginTop: 28,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
