import { Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { useState } from 'react'; 
import { useNavigation } from '@react-navigation/native'; // 🟢 NOVO: Importação da navegação

// Importação dos dados (JSON)
import aulas from './data/aulas.json'; 
import turmas from './data/turmas.json'; 
import disciplinas from './data/disciplinas.json'; 
import professores from './data/professores.json'; 
import diarios from './data/diarios.json'; 

// Importação das telas de placeholder (Acesso Rápido)
import TelaCalendario from './TelaCalendario';
import TelaTurmas from './TelaTurmas';
import TelaEmentas from './TelaEmentas';
import TelaDiario from './TelaDiario';
import TelaSolicitacoes from './TelaSolicitacoes';
import TelaAvisos from './TelaAvisos';

function obterProximaAula(codigoProfessor) {
  const agora = new Date();
  const aulasFuturas = aulas
    .filter((aula) => {
      const dataHoraAula = new Date(`${aula.data}T${aula.horario}:00`);
      return (
        aula.professorId === codigoProfessor &&
        aula.status === 'agendada' &&
        dataHoraAula > agora
      );
    })
    .sort((a, b) => {
      const dataA = new Date(`${a.data}T${a.horario}:00`);
      const dataB = new Date(`${b.data}T${b.horario}:00`);
      return dataA - dataB;
    });

  return aulasFuturas.length > 0 ? aulasFuturas[0] : null;
}

function obterDadosAula(aula) {
  if (!aula) return null;
  
  const dataHoraAula = new Date(`${aula.data}T${aula.horario}:00`);
  const minutosRestantes = Math.ceil((dataHoraAula - new Date()) / (1000 * 60));

  const disciplina = disciplinas.find((item) => item.id === aula.disciplinaId);
  const turma = turmas.find((item) => item.id === aula.turmaId);

  return {
    ...aula,
    nomeDisciplina: disciplina ? disciplina.nome : 'Disciplina não encontrada',
    nomeTurma: turma ? turma.nome : 'Turma não encontrada',
    minutosRestantes,
  };
}

function obterDataAtual() {
  const hoje = new Date(); 
  return hoje.toLocaleDateString('pt-BR', {
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
  });
}

export default function TelaProfessor({ nome, codigoProfessor, onSair }) {
  const navigation = useNavigation(); // 🟢 NOVO: Ativando a navegação nesta tela
  const [mostrarNotificacoes, setMostrarNotificacoes] = useState(false);

  const proximaAula = obterProximaAula(codigoProfessor);
  const dadosProximaAula = obterDadosAula(proximaAula);

  const hoje = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, '0'),
    String(new Date().getDate()).padStart(2, '0'),
  ].join('-');

  const quantidadeAulasHoje = aulas.filter(
    (aula) => aula.professorId === codigoProfessor && aula.data === hoje && aula.status === 'agendada'
  ).length;

  const aulasDeHoje = aulas
    .filter(
      (aula) => aula.professorId === codigoProfessor && aula.data === hoje && aula.status === 'agendada'
    )
    .sort((a, b) => a.horario.localeCompare(b.horario));

  const quantidadeDiariosPendentes = diarios.filter(
    (diario) => diario.professorId === codigoProfessor && diario.status === 'pendente'
  ).length;

  // 🟢 NOVO: Criamos uma lista inteligente que liga o nome do botão com a rota dele lá no App.js
  const atalhosNavegacao = [
    { titulo: 'Calendário', rota: 'EmConstrucao' },
    { titulo: 'Turmas', rota: 'Turmas' },
    { titulo: 'Ementas', rota: 'EmConstrucao' },
    { titulo: 'Diário', rota: 'Diario' },
    { titulo: 'Solicitações', rota: 'EmConstrucao' },
    { titulo: 'Avisos', rota: 'EmConstrucao' },
  ];

  if (mostrarNotificacoes) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Notificações</Text>
        <Text>Suas notificações aparecerão aqui.</Text>
        <Pressable style={styles.button} onPress={() => setMostrarNotificacoes(false)}>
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

      <View style={styles.cardProximaAula}>
        <Text style={styles.tituloCard}>Próxima aula</Text>
        {dadosProximaAula ? (
          <>
            <Text style={styles.textoCard}>
              {dadosProximaAula.minutosRestantes > 60
                ? `Faltam ${Math.floor(dadosProximaAula.minutosRestantes / 60)}h ${dadosProximaAula.minutosRestantes % 60}min para a aula`
                : `Faltam ${dadosProximaAula.minutosRestantes} minutos para a aula`}
            </Text>
            <Text style={styles.nomeDisciplina}>{dadosProximaAula.nomeDisciplina}</Text>
            <Text style={styles.textoCard}>Turma: {dadosProximaAula.nomeTurma}</Text>
            <Text style={styles.textoCard}>Horário: {dadosProximaAula.horario}</Text>
            <Text style={styles.textoCard}>Sala: {dadosProximaAula.sala}</Text>
          </>
        ) : (
          <Text style={styles.textoCard}>Não há aulas futuras agendadas.</Text>
        )}
      </View>

      <View style={styles.cardResumo}>
        <Text style={styles.tituloResumo}>Aulas de hoje</Text>
        <Text style={styles.numeroResumo}>{quantidadeAulasHoje}</Text>
        <Text style={styles.textoCard}>
          {quantidadeAulasHoje === 1 ? 'aula agendada' : 'aulas agendadas'}
        </Text>
      </View>

      <View style={styles.cardResumo}>
        <Text style={styles.tituloResumo}>Diários pendentes</Text>
        <Text style={styles.numeroResumo}>{quantidadeDiariosPendentes}</Text>

        <View style={styles.secaoAcessoRapido}>
          <Text style={styles.tituloSecao}>Acesso rápido</Text>
          <View style={styles.gradeAtalhos}>
            
            {/* 🟢 NOVO: Aqui o botão lê a nossa lista inteligente e navega para a rota correta */}
            {atalhosNavegacao.map((item) => (
              <Pressable
                key={item.titulo}
                style={styles.botaoAtalho}
                onPress={() => navigation.navigate(item.rota)}
              >
                <Text style={styles.textoAtalho}>{item.titulo}</Text>
              </Pressable>
            ))}

          </View>
        </View>

        <View style={styles.secaoHoje}>
          <Text style={styles.tituloSecao}>Hoje</Text>
          {aulasDeHoje.length === 0 ? (
            <Text style={styles.textoCard}>Você não tem aulas agendadas para hoje.</Text>
          ) : (
            aulasDeHoje.map((aula) => {
              const dadosAula = obterDadosAula(aula);
              return (
                <View key={aula.id} style={styles.cardAula}>
                  <Text style={styles.nomeDisciplina}>{dadosAula.nomeDisciplina}</Text>
                  <Text style={styles.textoCard}>Turma: {dadosAula.nomeTurma}</Text>
                  <Text style={styles.textoCard}>Horário: {aula.horario}</Text>
                  <Text style={styles.textoCard}>Sala: {aula.sala}</Text>
                </View>
              );
            })
          )}
        </View>

        <Text style={styles.textoCard}>
          {quantidadeDiariosPendentes === 1 ? 'diário para preencher' : 'diários para preencher'}
        </Text>
      </View>

      <Pressable accessibilityRole="button" style={styles.button} onPress={onSair}>
        <Text style={styles.buttonText}>Sair</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  cabecalho: { marginTop: 40, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  informacoesProfessor: { flex: 1 },
  botaoNotificacoes: { backgroundColor: '#E8EEFA', padding: 14, borderRadius: 12, marginLeft: 12 },
  iconeNotificacoes: { fontSize: 22, color: '#2457C5' },
  data: { fontSize: 16, color: '#666', marginTop: 8 },
  message: { fontSize: 26, textAlign: 'center' },
  button: { backgroundColor: '#2457C5', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 10, marginTop: 28, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cardProximaAula: { backgroundColor: '#E8EEFA', padding: 18, borderRadius: 14, marginTop: 28 },
  tituloCard: { fontSize: 18, fontWeight: 'bold', color: '#2457C5', marginBottom: 12 },
  nomeDisciplina: { fontSize: 22, fontWeight: 'bold', color: '#222', marginBottom: 8 },
  textoCard: { fontSize: 16, color: '#444', marginBottom: 6 },
  cardResumo: { backgroundColor: '#F3F5F9', padding: 18, borderRadius: 14, marginTop: 16 },
  tituloResumo: { fontSize: 16, fontWeight: 'bold', color: '#444' },
  numeroResumo: { fontSize: 32, fontWeight: 'bold', color: '#2457C5', marginTop: 8 },
  secaoHoje: { marginTop: 28, marginBottom: 24 },
  tituloSecao: { fontSize: 22, fontWeight: 'bold', color: '#222', marginBottom: 14 },
  cardAula: { backgroundColor: '#F3F5F9', padding: 16, borderRadius: 12, marginBottom: 12 },
  secaoAcessoRapido: { marginTop: 28 },
  gradeAtalhos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  botaoAtalho: { width: '48%', backgroundColor: '#E8EEFA', paddingVertical: 18, paddingHorizontal: 10, borderRadius: 12, marginBottom: 12, alignItems: 'center', justifyContent: 'center' },
  textoAtalho: { color: '#2457C5', fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
});