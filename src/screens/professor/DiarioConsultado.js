import { useVisual } from '../../components/common/Preferencias';
import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { carregarDiarios } from '../../utils/diariosStorage';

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

// Mostra os nomes dos alunos ou informa quando a lista está vazia.
function formatarAlunos(alunos) {
  if (!alunos || alunos.length === 0) return 'Nenhum';
  return alunos.map((aluno) => aluno.nome).join(', ');
}

export default function DiarioConsultado({ professor, navigation }) {
  const { visual } = useVisual();
  // Armazena os diários carregados do armazenamento local.
  const [diariosData, setDiariosData] = useState([]);

  // Carrega os diários sempre que a tela recebe foco.
  useFocusEffect(
    useCallback(() => {
      let telaAtiva = true;

      async function buscarDiarios() {
        try {
          const dados = await carregarDiarios();

          if (telaAtiva) {
            setDiariosData(dados);
          }
        } catch (erro) {
          console.error('Erro ao carregar diários concluídos:', erro);
        }
      }

      buscarDiarios();

      return () => {
        telaAtiva = false;
      };
    }, [])
  );

  // Filtra os diários concluídos do professor autenticado.
  const diariosConcluidos = useMemo(() => {
    if (!professor?.codigo) return [];

    return diariosData.filter(
      (diario) =>
        diario.professorId === professor.codigo &&
        diario.status === 'concluido'
    );
  }, [professor?.codigo, diariosData]);

  function renderDiario({ item }) {
    const frequencia =
      item.porcentagemFrequencia === null ||
      item.porcentagemFrequencia === undefined
        ? 'Não informada'
        : `${item.porcentagemFrequencia}%`;

    return (
      // Ao tocar no card, abre o diário concluído completo.
      <TouchableOpacity
        style={visual(styles.card)}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate('DetalheDiarioConsultado', { diario: item })
        }
      >
        <View style={visual(styles.cabecalho)}>
          <Text style={visual(styles.cardTitulo)}>{item.aula} - {item.turma}</Text>
          <View style={visual(styles.status)}>
            <Text style={visual(styles.statusTexto)}>Concluído</Text>
          </View>
        </View>

        <View style={visual(styles.linha)}>
          <Text style={visual(styles.rotulo)}>Professor:</Text>
          <Text style={visual(styles.valor)}>{item.professor}</Text>
        </View>
        <View style={visual(styles.linha)}>
          <Text style={visual(styles.rotulo)}>Data e hora da aula:</Text>
          <Text style={visual(styles.valor)}>
            {formatarDataHora(item.dataAula, item.horarioAula)}
          </Text>
        </View>
        <View style={visual(styles.linha)}>
          <Text style={visual(styles.rotulo)}>Diário concluído em:</Text>
          <Text style={visual(styles.valor)}>
            {formatarDataHora(item.dataConclusao, item.horarioConclusao)}
          </Text>
        </View>

        <View style={visual(styles.bloco)}>
          <Text style={visual(styles.rotulo)}>Conteúdo ministrado:</Text>
          <Text style={visual(styles.valor)}>{item.conteudoMinistrado || 'Não informado'}</Text>
        </View>
        <View style={visual(styles.linha)}>
          <Text style={visual(styles.rotulo)}>Frequência:</Text>
          <Text style={visual(styles.valor)}>{frequencia}</Text>
        </View>
        <View style={visual(styles.bloco)}>
          <Text style={visual(styles.rotulo)}>Alunos presentes:</Text>
          <Text style={visual(styles.valor)}>{formatarAlunos(item.alunosPresentes)}</Text>
        </View>
        <View style={visual(styles.bloco)}>
          <Text style={visual(styles.rotulo)}>Alunos ausentes:</Text>
          <Text style={visual(styles.valor)}>{formatarAlunos(item.alunosAusentes)}</Text>
        </View>

        <Text style={visual(styles.verDiario)}>Ver diário completo ›</Text>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={visual(styles.container)}>
      <Text style={visual(styles.subtitulo)}>
        Aqui aparecem somente os diários concluídos pelo professor logado.
      </Text>

      <FlatList
        data={diariosConcluidos}
        keyExtractor={(item) => item.id}
        renderItem={renderDiario}
        contentContainerStyle={visual(styles.lista)}
        ListEmptyComponent={
          <Text style={visual(styles.vazio)}>
            Nenhum diário concluído foi encontrado para este professor.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 6,
  },
  subtitulo: {
    color: '#64748b',
    fontSize: 14,
    marginBottom: 18,
  },
  lista: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    flexGrow: 1,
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
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 12,
  },
  cardTitulo: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  status: {
    backgroundColor: '#dcfce7',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusTexto: {
    color: '#166534',
    fontSize: 12,
    fontWeight: 'bold',
  },
  linha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  bloco: {
    marginBottom: 10,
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
    marginTop: 2,
  },
  verDiario: {
    color: '#2457C5',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 4,
  },
  vazio: {
    color: '#64748b',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 24,
  },
});
