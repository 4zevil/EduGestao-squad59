import { useVisual } from '../../components/common/Preferencias';
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import diariosData from '../../data/diarios.json';

// Converte a data do JSON (AAAA-MM-DD) para o formato brasileiro.
function formatarData(data) {
  if (!data) return 'Não informado';

  const [ano, mes, dia] = data.split('-');
  if (!ano || !mes || !dia) return data;

  return `${dia}/${mes}/${ano}`;
}

// Junta a data e o horário para facilitar a leitura.
function formatarDataHora(data, horario) {
  if (!data && !horario) return 'Não informado';
  if (!data) return horario;
  if (!horario) return formatarData(data);

  return `${formatarData(data)} às ${horario}`;
}

// Garante que a frequência fique entre 0 e 100.
function limitarFrequencia(valor) {
  if (valor === null || valor === undefined) return null;
  return Math.max(0, Math.min(100, valor));
}

// Mostra a lista de alunos de um grupo (presentes ou ausentes).
function ListaAlunos({ titulo, alunos, presente }) {
  const { visual } = useVisual();
  return (
    <View style={visual(styles.card)}>
      <Text style={visual(styles.cardTitulo)}>
        {titulo} ({alunos.length})
      </Text>

      {alunos.length === 0 ? (
        <Text style={visual(styles.valor)}>Nenhum</Text>
      ) : (
        alunos.map((aluno) => (
          <View key={aluno.id} style={visual(styles.aluno)}>
            <View
              style={visual([
                styles.marcador,
                presente ? styles.marcadorPresente : styles.marcadorAusente,
              ])}
            />
            <Text style={visual(styles.alunoNome)}>{aluno.nome}</Text>
          </View>
        ))
      )}
    </View>
  );
}

export default function DetalheDiarioConsultado({ route }) {
  const { visual } = useVisual();
  // Recebe o diário da lista; se vier só o id, procura no JSON.
  const diario =
    route?.params?.diario ||
    diariosData.find((item) => item.id === route?.params?.diarioId);

  if (!diario) {
    return (
      <SafeAreaView style={visual(styles.container)}>
        <Text style={visual(styles.vazio)}>Diário não encontrado.</Text>
      </SafeAreaView>
    );
  }

  const presentes = diario.alunosPresentes || [];
  const ausentes = diario.alunosAusentes || [];
  const frequencia = limitarFrequencia(diario.porcentagemFrequencia);

  return (
    <SafeAreaView style={visual(styles.container)}>
      <ScrollView contentContainerStyle={visual(styles.conteudo)}>
        {/* Cabeçalho com a aula, a turma e o status. */}
        <View style={visual(styles.cabecalho)}>
          <Text style={visual(styles.titulo)}>
            {diario.aula} - {diario.turma}
          </Text>
          <View style={visual(styles.status)}>
            <Text style={visual(styles.statusTexto)}>Concluído</Text>
          </View>
        </View>
        <Text style={visual(styles.subtitulo)}>Diário {diario.id}</Text>

        {/* Dados gerais da aula e do diário. */}
        <View style={visual(styles.card)}>
          <Text style={visual(styles.cardTitulo)}>Informações da aula</Text>

          <View style={visual(styles.linha)}>
            <Text style={visual(styles.rotulo)}>Professor:</Text>
            <Text style={visual(styles.valor)}>{diario.professor}</Text>
          </View>
          <View style={visual(styles.linha)}>
            <Text style={visual(styles.rotulo)}>Aula registrada:</Text>
            <Text style={visual(styles.valor)}>
              {diario.aula} ({diario.aulaId})
            </Text>
          </View>
          <View style={visual(styles.linha)}>
            <Text style={visual(styles.rotulo)}>Turma:</Text>
            <Text style={visual(styles.valor)}>{diario.turma}</Text>
          </View>
          <View style={visual(styles.linha)}>
            <Text style={visual(styles.rotulo)}>Data e hora da aula:</Text>
            <Text style={visual(styles.valor)}>
              {formatarDataHora(diario.dataAula, diario.horarioAula)}
            </Text>
          </View>
          <View style={visual(styles.linha)}>
            <Text style={visual(styles.rotulo)}>Diário concluído em:</Text>
            <Text style={visual(styles.valor)}>
              {formatarDataHora(diario.dataConclusao, diario.horarioConclusao)}
            </Text>
          </View>
        </View>

        {/* Conteúdo dado na aula. */}
        <View style={visual(styles.card)}>
          <Text style={visual(styles.cardTitulo)}>Conteúdo ministrado</Text>
          <Text style={visual(styles.valor)}>
            {diario.conteudoMinistrado || 'Não informado'}
          </Text>
        </View>

        {/* Frequência com barra de progresso. */}
        <View style={visual(styles.card)}>
          <Text style={visual(styles.cardTitulo)}>Frequência</Text>
          <Text style={visual(styles.frequenciaValor)}>
            {frequencia === null ? 'Não informada' : `${frequencia}%`}
          </Text>
          <View style={visual(styles.barraFundo)}>
            <View style={visual([styles.barra, { width: `${frequencia || 0}%` }])} />
          </View>
          <Text style={visual(styles.valor)}>
            {presentes.length} presente(s) e {ausentes.length} ausente(s)
          </Text>
        </View>

        <ListaAlunos titulo="Alunos presentes" alunos={presentes} presente />
        <ListaAlunos titulo="Alunos ausentes" alunos={ausentes} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  conteudo: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titulo: {
    flex: 1,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  subtitulo: {
    color: '#64748b',
    fontSize: 14,
    marginTop: 4,
    marginBottom: 18,
  },
  status: {
    backgroundColor: '#dcfce7',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 6,
  },
  statusTexto: {
    color: '#166534',
    fontSize: 12,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 2,
  },
  cardTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  linha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  rotulo: {
    color: '#334155',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 6,
  },
  valor: {
    color: '#64748b',
    fontSize: 14,
    flexShrink: 1,
  },
  frequenciaValor: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 8,
  },
  barraFundo: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#e8eefb',
    overflow: 'hidden',
    marginBottom: 8,
  },
  barra: {
    height: '100%',
    backgroundColor: '#2457C5',
  },
  aluno: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  marcador: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  marcadorPresente: {
    backgroundColor: '#22c55e',
  },
  marcadorAusente: {
    backgroundColor: '#ef4444',
  },
  alunoNome: {
    color: '#334155',
    fontSize: 15,
  },
  vazio: {
    color: '#64748b',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 24,
  },
});
