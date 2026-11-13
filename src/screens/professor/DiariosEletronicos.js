import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { carregarDiarios } from '../../utils/diariosStorage';

function formatarData(data) {
  if (!data) {
    return 'Não informado';
  }

  const [ano, mes, dia] = data.split('-');

  if (!ano || !mes || !dia) {
    return data;
  }

  return `${dia}/${mes}/${ano}`;
}

function formatarDataHora(data, horario) {
  if (!data && !horario) {
    return 'Pendente';
  }

  return `${formatarData(data)} ${horario || ''}`.trim();
}

function formatarAlunos(alunos) {
  if (!alunos || alunos.length === 0) {
    return 'Nenhum';
  }

  return alunos.map((aluno) => aluno.nome).join(', ');
}

function formatarStatus(status) {
  return status === 'concluido' ? 'Concluído' : 'Pendente';
}

export default function DiariosEletronicos({ professor, navigation }) {
  const [busca, setBusca] = useState('');
  // Guarda os diários carregados do armazenamento local.
const [diariosData, setDiariosData] = useState([]);

// Controla o carregamento inicial dos registros.
const [carregando, setCarregando] = useState(true);

// Busca os diários quando a tela é aberta.
// Atualiza os diários sempre que a tela recebe foco.
useFocusEffect(
  useCallback(() => {
    let telaAtiva = true;

    async function buscarDiarios() {
      try {
        const dados = await carregarDiarios();

        // Atualiza a lista somente se a tela ainda estiver ativa.
        if (telaAtiva) {
          setDiariosData(dados);
        }
      } catch (erro) {
        console.error('Erro ao carregar diários:', erro);
      } finally {
        if (telaAtiva) {
          setCarregando(false);
        }
      }
    }

    buscarDiarios();

    // Impede atualizações quando a tela perde o foco.
    return () => {
      telaAtiva = false;
    };
  }, [])
);

  const diariosDoProfessor = useMemo(() => {
    if (!professor?.codigo) {
      return [];
    }

    return diariosData.filter(
      (diario) => diario.professorId === professor.codigo
    );
  }, [professor, diariosData]);

  const diariosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase().trim();

    if (!termo) {
      return diariosDoProfessor;
    }

    return diariosDoProfessor.filter((diario) => {
      const presentes = formatarAlunos(diario.alunosPresentes).toLowerCase();
      const ausentes = formatarAlunos(diario.alunosAusentes).toLowerCase();

      return (
        diario.aula?.toLowerCase().includes(termo) ||
        diario.turma?.toLowerCase().includes(termo) ||
        diario.professor?.toLowerCase().includes(termo) ||
        diario.conteudoMinistrado?.toLowerCase().includes(termo) ||
        formatarStatus(diario.status).toLowerCase().includes(termo) ||
        formatarData(diario.dataAula).includes(termo) ||
        presentes.includes(termo) ||
        ausentes.includes(termo)
      );
    });
  }, [busca, diariosDoProfessor]);

  function renderCard({ item }) {
    const frequencia =
      item.porcentagemFrequencia === null ||
      item.porcentagemFrequencia === undefined
        ? 'Pendente'
        : `${item.porcentagemFrequencia}%`;

    return (
  <TouchableOpacity
    style={styles.card}
    activeOpacity={0.8}
    onPress={() => {
      if (item.status === 'pendente') {
        navigation.navigate('NovoDiario', { diario: item });
      } else {
        navigation.navigate('DetalheDiarioConsultado', { diario: item });
      }
    }}
  >
        <View style={styles.cardCabecalho}>
          <Text style={styles.cardTitulo}>
            {item.aula} - {item.turma}
          </Text>

          <View
            style={[
              styles.badge,
              item.status === 'concluido'
                ? styles.badgeConcluido
                : styles.badgePendente,
            ]}
          >
            <Text style={styles.badgeTexto}>
              {formatarStatus(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Professor:</Text>
          <Text style={styles.valor}>{item.professor}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Aula registrada:</Text>
          <Text style={styles.valor}>{item.aulaId}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Data e hora da aula:</Text>
          <Text style={styles.valor}>
            {formatarDataHora(item.dataAula, item.horarioAula)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Conclusão do diário:</Text>
          <Text style={styles.valor}>
            {formatarDataHora(item.dataConclusao, item.horarioConclusao)}
          </Text>
        </View>

        <View style={styles.infoColuna}>
          <Text style={styles.label}>Conteúdo ministrado:</Text>
          <Text style={styles.valor}>
            {item.conteudoMinistrado || 'Ainda não preenchido'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Frequência:</Text>
          <Text style={styles.valor}>{frequencia}</Text>
        </View>

        <View style={styles.infoColuna}>
          <Text style={styles.label}>Presentes:</Text>
          <Text style={styles.valor}>
            {formatarAlunos(item.alunosPresentes)}
          </Text>
        </View>

        <View style={styles.infoColuna}>
          <Text style={styles.label}>Ausentes:</Text>
          <Text style={styles.valor}>
            {formatarAlunos(item.alunosAusentes)}
          </Text>
        </View>
       </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Diários</Text>

      <TouchableOpacity
        style={styles.botaoNovo}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('NovoDiario')}
      >
        <Text style={styles.botaoNovoMais}>+</Text>
        <Text style={styles.botaoNovoTexto}>Novo diário</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoConsultados}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('DiarioConsultado')}
      >
        <Text style={styles.botaoConsultadosTexto}>Ver diários consultados</Text>
      </TouchableOpacity>

      <TextInput
        style={styles.inputBusca}
        placeholder="Pesquisar diários..."
        placeholderTextColor="#8e8e93"
        value={busca}
        onChangeText={setBusca}
      />

      <FlatList
        data={diariosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listaContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Nenhum diário encontrado para este professor.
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
    marginBottom: 16,
  },
  botaoNovo: {
    backgroundColor: '#2457C5',
    borderRadius: 14,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    flexDirection: 'row',
  },
  botaoNovoMais: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginRight: 10,
    lineHeight: 30,
  },

  botaoConsultados: {
    backgroundColor: '#e8eefb',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 16,
  },
  botaoConsultadosTexto: {
    color: '#2457C5',
    fontSize: 15,
    fontWeight: 'bold',
  },
  botaoNovoTexto: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  inputBusca: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
    marginBottom: 20,
  },
  listaContainer: {
    paddingBottom: 20,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 8,
  },
  cardTitulo: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgePendente: {
    backgroundColor: '#FEF3C7',
  },
  badgeConcluido: {
    backgroundColor: '#DCFCE7',
  },
  badgeTexto: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  infoColuna: {
    marginBottom: 8,
  },
  label: {
    fontWeight: 'bold',
    color: '#334155',
    marginRight: 6,
    fontSize: 14,
  },
  valor: {
    color: '#64748b',
    fontSize: 14,
    flexShrink: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 20,
    fontSize: 16,
  },
});
