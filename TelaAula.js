import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import aulas from './data/aulas.json';
import turmas from './data/turmas.json';
import disciplinas from './data/disciplinas.json';
import { aulasAgendadasDoProfessor } from './utils/calendarioProf';

// Placeholder: a tela completa de aulas será implementada em outra tarefa.
export default function TelaAula({ aulaId, professorId, onVoltar }) {
  const aula = aulasAgendadasDoProfessor(aulas, professorId)
    .find((item) => item.id === aulaId);
  const turma = turmas.find((item) => item.id === aula?.turmaId);
  const disciplina = disciplinas.find((item) => item.id === aula?.disciplinaId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Tela de aulas</Text>
      {aula ? (
        <View style={styles.card}>
          <Text style={styles.disciplina}>{disciplina?.nome ?? 'Disciplina'}</Text>
          <Text style={styles.detalhe}>Data: {aula.data.split('-').reverse().join('/')}</Text>
          <Text style={styles.detalhe}>Horário: {aula.horario}</Text>
          <Text style={styles.detalhe}>Turma: {turma?.turma ?? turma?.nome ?? 'Turma não encontrada'}</Text>
          <Text style={styles.detalhe}>Sala: {aula.sala}</Text>
          <Text style={styles.aviso}>Tela em desenvolvimento. Os detalhes completos da aula serão adicionados posteriormente.</Text>
        </View>
      ) : (
        <Text style={styles.aviso}>Aula não disponível para este professor.</Text>
      )}
      <Pressable accessibilityRole="button" style={styles.botao} onPress={onVoltar}>
        <Text style={styles.textoBotao}>Voltar ao calendário</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F5F7FA', padding: 24 },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#2457C5', marginBottom: 20 },
  card: { backgroundColor: '#FFFFFF', padding: 20, borderRadius: 12 },
  disciplina: { fontSize: 21, fontWeight: 'bold', color: '#1E293B', marginBottom: 12 },
  detalhe: { fontSize: 16, color: '#475569', marginBottom: 8 },
  aviso: { fontSize: 16, color: '#64748B', marginTop: 16, lineHeight: 24 },
  botao: { backgroundColor: '#2457C5', padding: 16, borderRadius: 10, marginTop: 24, alignItems: 'center' },
  textoBotao: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
