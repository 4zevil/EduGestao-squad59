import { Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { useState } from 'react'; // Permite controlar qual tela será exibida.

// Importação dos dados (JSON)
import aulas from './data/aulas.json'; // Contém as aulas cadastradas.
import turmas from './data/turmas.json'; // Contém os nomes e dados das turmas.
import disciplinas from './data/disciplinas.json'; // Contém os nomes das disciplinas.
import professores from './data/professores.json'; // Relaciona o professor ao seu código.
import diarios from './data/diarios.json'; // Relaciona o professor ao seu código.

// Importação das telas de placeholder (Acesso Rápido)
import TelaCalendario from './telas/TelaCalendario';
import TelaTurmas from './telas/TelaTurmas';
import TelaEmentas from './telas/TelaEmentas';
import TelaDiario from './telas/TelaDiario';
import TelaSolicitacoes from './telas/TelaSolicitacoes';
import TelaAvisos from './telas/TelaAvisos';




function obterProximaAula(codigoProfessor) {
  const agora = new Date();

  // Mantém apenas as aulas desse professor que ainda não começaram.
  const aulasFuturas = aulas
    .filter((aula) => {
      const dataHoraAula = new Date(
        `${aula.data}T${aula.horario}:00`
      );

      return (
        aula.professorId === codigoProfessor &&
        aula.status === 'agendada' &&
        dataHoraAula > agora
      );
    })
    // Ordena as aulas da mais próxima para a mais distante.
    .sort((a, b) => {
      const dataA = new Date(`${a.data}T${a.horario}:00`);
      const dataB = new Date(`${b.data}T${b.horario}:00`);

      return dataA - dataB;
    });

  // Retorna a primeira aula futura ou null se não houver nenhuma.
  return aulasFuturas.length > 0 ? aulasFuturas[0] : null;
}


/**
 * Busca os dados completos da aula:
 * nome da disciplina, nome da turma e horário.
 */
function obterDadosAula(aula) {
  // Se não houver próxima aula, não há dados para buscar.
  if (!aula) {
    return null;
  }
  // Calcula quantos minutos faltam para a aula começar.
  const dataHoraAula = new Date(
    `${aula.data}T${aula.horario}:00`
  );

  const minutosRestantes = Math.ceil(
    (dataHoraAula - new Date()) / (1000 * 60)
  );

  // Procura a disciplina correspondente ao ID da aula.
  const disciplina = disciplinas.find(
    (item) => item.id === aula.disciplinaId
  );

  // Procura a turma correspondente ao ID da aula.
  const turma = turmas.find(
    (item) => item.id === aula.turmaId
  );

  // Retorna os dados reunidos em um único objeto.
  return {
    ...aula,
    nomeDisciplina: disciplina
      ? disciplina.nome
      : 'Disciplina não encontrada',
    nomeTurma: turma
      ? turma.nome
      : 'Turma não encontrada',
      minutosRestantes,
  };
}


function obterDataAtual() {
  const hoje = new Date(); // Obtém a data atual do dispositivo.

  return hoje.toLocaleDateString('pt-BR', {
    weekday: 'long', // Exibe o dia da semana.
    day: 'numeric', // Exibe o número do dia.
    month: 'long', // Exibe o nome do mês.
  });
}


export default function TelaProfessor({ nome,codigoProfessor, onSair }) {
  const [mostrarNotificacoes, setMostrarNotificacoes] = useState(false);

  // Busca a próxima aula usando o código do professor autenticado.
const proximaAula = obterProximaAula(codigoProfessor);

// Completa os dados com os nomes da disciplina e da turma.
const dadosProximaAula = obterDadosAula(proximaAula);


  // Obtém a data de hoje no formato AAAA-MM-DD.
  const hoje = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, '0'),
    String(new Date().getDate()).padStart(2, '0'),
  ].join('-');

  // Conta as aulas agendadas do professor para hoje.
  const quantidadeAulasHoje = aulas.filter(
    (aula) =>
      aula.professorId === codigoProfessor &&
      aula.data === hoje &&
      aula.status === 'agendada'
  ).length;

  
  // Obtém a lista de aulas agendadas para hoje.
  const aulasDeHoje = aulas
    .filter(
      (aula) =>
        aula.professorId === codigoProfessor &&
        aula.data === hoje &&
        aula.status === 'agendada'
    )
    .sort((a, b) => a.horario.localeCompare(b.horario));


  
  // Conta os diários que ainda precisam ser preenchidos.
  const quantidadeDiariosPendentes = diarios.filter(
    (diario) =>
      diario.professorId === codigoProfessor &&
      diario.status === 'pendente'
  ).length;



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
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <View style={styles.cabecalho}>
        <View style={styles.informacoesProfessor}>
          <Text style={styles.message}>Olá, {nome}</Text>
          <Text style={styles.data}> {obterDataAtual()} </Text>
        </View>
      </View>
      

      <Pressable accessibilityRole="button" accessibilityLabel="Abrir notificações" style={styles.botaoNotificacoes} onPress={() => setMostrarNotificacoes(true)}>
        <Text style={styles.iconeNotificacoes}>♧</Text>
      </Pressable>

      
{/* Card com informações da próxima aula. */}
<View style={styles.cardProximaAula}>
  <Text style={styles.tituloCard}>Próxima aula</Text>

  {dadosProximaAula ? (
    <>

      <Text style={styles.textoCard}>
  {dadosProximaAula.minutosRestantes > 60
    ? `Faltam ${Math.floor(dadosProximaAula.minutosRestantes / 60)}h ${dadosProximaAula.minutosRestantes % 60}min para a aula`
    : `Faltam ${dadosProximaAula.minutosRestantes} minutos para a aula`}
</Text>

      <Text style={styles.nomeDisciplina}>
        {dadosProximaAula.nomeDisciplina}
      </Text>

      <Text style={styles.textoCard}>
        Turma: {dadosProximaAula.nomeTurma}
      </Text>

      <Text style={styles.textoCard}>
        Horário: {dadosProximaAula.horario}
      </Text>

      <Text style={styles.textoCard}>
        Sala: {dadosProximaAula.sala}
      </Text>
    </>
  ) : (
    <Text style={styles.textoCard}>
      Não há aulas futuras agendadas.
    </Text>
  )}
</View>


{/* Card com a quantidade de aulas de hoje. */}
<View style={styles.cardResumo}>
  <Text style={styles.tituloResumo}>Aulas de hoje</Text>

  <Text style={styles.numeroResumo}>
    {quantidadeAulasHoje}
  </Text>

  <Text style={styles.textoCard}>
    {quantidadeAulasHoje === 1
      ? 'aula agendada'
      : 'aulas agendadas'}
  </Text>
</View>



{/* Card com a quantidade de diários pendentes. */}
<View style={styles.cardResumo}>
  <Text style={styles.tituloResumo}>Diários pendentes</Text>

  <Text style={styles.numeroResumo}>
    {quantidadeDiariosPendentes}
  </Text>

  
{/* Atalhos para as funcionalidades do professor. */}
<View style={styles.secaoAcessoRapido}>
  <Text style={styles.tituloSecao}>Acesso rápido</Text>

  <View style={styles.gradeAtalhos}>
    {[
      'Calendário',
      'Turmas',
      'Ementas',
      'Diário',
      'Solicitações',
      'Avisos',
    ].map((item) => (
      <Pressable
        key={item}
        style={styles.botaoAtalho}
        onPress={() => {}}
      >
        <Text style={styles.textoAtalho}>{item}</Text>
      </Pressable>
    ))}
  </View>
</View>


{/* Lista de aulas agendadas para hoje. */}
<View style={styles.secaoHoje}>
  <Text style={styles.tituloSecao}>Hoje</Text>

  {aulasDeHoje.length === 0 ? (
    <Text style={styles.textoCard}>
      Você não tem aulas agendadas para hoje.
    </Text>
  ) : (
    aulasDeHoje.map((aula) => {
      const dadosAula = obterDadosAula(aula);

      return (
        <View key={aula.id} style={styles.cardAula}>
          <Text style={styles.nomeDisciplina}>
            {dadosAula.nomeDisciplina}
          </Text>

          <Text style={styles.textoCard}>
            Turma: {dadosAula.nomeTurma}
          </Text>

          <Text style={styles.textoCard}>
            Horário: {aula.horario}
          </Text>

          <Text style={styles.textoCard}>
            Sala: {aula.sala}
          </Text>
        </View>
      );
    })
  )}
</View>

  <Text style={styles.textoCard}>
    {quantidadeDiariosPendentes === 1
      ? 'diário para preencher'
      : 'diários para preencher'}
  </Text>
</View>




      <Pressable accessibilityRole="button" style={styles.button} onPress={onSair}>
        <Text style={styles.buttonText}>Sair</Text>
      </Pressable>
      
    </ScrollView>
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

  
cardProximaAula: {
  backgroundColor: '#E8EEFA',
  padding: 18,
  borderRadius: 14,
  marginTop: 28,
},
tituloCard: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#2457C5',
  marginBottom: 12,
},
nomeDisciplina: {
  fontSize: 22,
  fontWeight: 'bold',
  color: '#222',
  marginBottom: 8,
},
textoCard: {
  fontSize: 16,
  color: '#444',
  marginBottom: 6,
},


cardResumo: {
  backgroundColor: '#F3F5F9',
  padding: 18,
  borderRadius: 14,
  marginTop: 16,
},
tituloResumo: {
  fontSize: 16,
  fontWeight: 'bold',
  color: '#444',
},
numeroResumo: {
  fontSize: 32,
  fontWeight: 'bold',
  color: '#2457C5',
  marginTop: 8,
},



secaoHoje: {
  marginTop: 28,
  marginBottom: 24,
},
tituloSecao: {
  fontSize: 22,
  fontWeight: 'bold',
  color: '#222',
  marginBottom: 14,
},
cardAula: {
  backgroundColor: '#F3F5F9',
  padding: 16,
  borderRadius: 12,
  marginBottom: 12,
},


secaoAcessoRapido: {
  marginTop: 28,
},
gradeAtalhos: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
},
botaoAtalho: {
  width: '48%',
  backgroundColor: '#E8EEFA',
  paddingVertical: 18,
  paddingHorizontal: 10,
  borderRadius: 12,
  marginBottom: 12,
  alignItems: 'center',
  justifyContent: 'center',
},
textoAtalho: {
  color: '#2457C5',
  fontSize: 15,
  fontWeight: 'bold',
  textAlign: 'center',
},

});
