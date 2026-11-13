
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import aulas from './data/aulas.json';
import turmas from './data/turmas.json';
import disciplinas from './data/disciplinas.json';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril',
  'Maio', 'Junho', 'Julho', 'Agosto',
  'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const DIAS_SEMANA = [
  'Domingo', 'Segunda-feira', 'Terça-feira',
  'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado',
];

export default function CalendarioProfessor({
    professorId = 'PROF123',
    onAbrirAula,
  }) {
  const hoje = new Date();

  const [mes, setMes] = useState(hoje.getMonth());
  const [ano, setAno] = useState(hoje.getFullYear());
  const [dataSelecionada, setDataSelecionada] = useState(
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
  );

  const primeiroDia = new Date(ano, mes, 1).getDay();
  const quantidadeDias = new Date(ano, mes + 1, 0).getDate();

  const aulasDoProfessor = aulas.filter(
    (aula) => aula.professorId === professorId && aula.status === 'agendada'
  );

  const aulasDaData = aulasDoProfessor.filter(
    (aula) => aula.data === dataSelecionada
  );

  function mudarMes(direcao) {
    const novaData = new Date(ano, mes + direcao, 1);
    setMes(novaData.getMonth());
    setAno(novaData.getFullYear());
  }

  function formatarData(data) {
    const [anoData, mesData, diaData] = data.split('-').map(Number);
    return new Date(anoData, mesData - 1, diaData).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.calendario}>
        <View style={styles.navegacao}>
          <Pressable onPress={() => mudarMes(-1)} style={styles.seta}>
            <Text style={styles.textoSeta}>‹</Text>
          </Pressable>

          <Text style={styles.titulo}>
            {MESES[mes]} de {ano}
          </Text>

          <Pressable onPress={() => mudarMes(1)} style={styles.seta}>
            <Text style={styles.textoSeta}>›</Text>
          </Pressable>
        </View>

        <View style={styles.grade}>
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((dia, indice) => (
            <Text key={`${dia}-${indice}`} style={styles.nomeDia}>
              {dia}
            </Text>
          ))}

          {Array.from({ length: primeiroDia }, (_, indice) => (
            <View key={`vazio-${indice}`} style={styles.celula} />
          ))}

          {Array.from({ length: quantidadeDias }, (_, indice) => {
            const dia = indice + 1;
            const data = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

            const temAula = aulasDoProfessor.some(
              (aula) => aula.data === data
            );

            const selecionado = data === dataSelecionada;

            return (
              <Pressable
                key={data}
                onPress={() => setDataSelecionada(data)}
                style={[
                  styles.celula,
                  temAula && styles.diaComAula,
                  selecionado && styles.diaSelecionado,
                ]}
              >
                <Text
                  style={[
                    styles.numeroDia,
                    selecionado && styles.textoSelecionado,
                  ]}
                >
                  {dia}
                </Text>

                {temAula && (
                  <View
                    style={[
                      styles.ponto,
                      selecionado && styles.pontoSelecionado,
                    ]}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.secaoAulas}>
        <Text style={styles.dataTitulo}>
          {formatarData(dataSelecionada)}
        </Text>

        {aulasDaData.length === 0 ? (
          <Text style={styles.vazio}>
            Nenhuma aula programada neste dia.
          </Text>
        ) : (
          aulasDaData
            .slice()
            .sort((a, b) => a.horario.localeCompare(b.horario))
            .map((aula) => {
              const turma = turmas.find(
  (item) =>
    item.id === aula.turmaId ||
    item.codigo === aula.turmaId
);
              const disciplina = disciplinas.find(
                (item) => item.id === aula.disciplinaId
              );

              return (
                <Pressable
                  key={aula.id}
                  style={styles.card}
                  onPress={() => onAbrirAula?.(aula)}
                >
                  <View style={styles.horario}>
                    <Text style={styles.horarioTexto}>{aula.horario}</Text>
                  </View>

                  <View style={styles.conteudoCard}>
                    <Text style={styles.disciplina}>
                      {disciplina?.nome ?? 'Disciplina'}
                    </Text>
                   {/* Exibe o nome da turma conforme a estrutura do JSON. */}
<Text style={styles.turma}>
  {turma?.turma ?? turma?.nome ?? turma?.nomeTurma ?? 'Turma não encontrada'}
</Text>
                    <Text style={styles.sala}>Sala {aula.sala}</Text>
                  </View>

                  <Text style={styles.setaCard}>›</Text>
                </Pressable>
              );
            })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  calendario: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 16,
  },
  navegacao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  titulo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2457C5',
  },
  seta: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  textoSeta: {
    fontSize: 30,
    color: '#2457C5',
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  nomeDia: {
    width: '14.2857%',
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 12,
  },
  celula: {
    width: '14.2857%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginBottom: 4,
  },
  numeroDia: {
    fontSize: 15,
    color: '#1E293B',
  },
  diaComAula: {
    backgroundColor: '#E0EAFE',
  },
  diaSelecionado: {
    backgroundColor: '#2457C5',
  },
  textoSelecionado: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  ponto: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#2457C5',
    position: 'absolute',
    bottom: 4,
  },
  pontoSelecionado: {
    backgroundColor: '#FFFFFF',
  },
  secaoAulas: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  dataTitulo: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#1E293B',
    textTransform: 'capitalize',
    marginBottom: 16,
  },
  vazio: {
    color: '#64748B',
    paddingVertical: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  horario: {
    backgroundColor: '#E0EAFE',
    padding: 10,
    borderRadius: 8,
    marginRight: 12,
  },
  horarioTexto: {
    color: '#2457C5',
    fontWeight: 'bold',
  },
  conteudoCard: {
    flex: 1,
  },
  disciplina: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  turma: {
    color: '#475569',
    marginTop: 4,
  },
  sala: {
    color: '#64748B',
    marginTop: 4,
    fontSize: 12,
  },
  setaCard: {
    fontSize: 24,
    color: '#64748B',
    marginLeft: 8,
  },
});
