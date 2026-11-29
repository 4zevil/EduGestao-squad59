
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { mostrarAviso } from '../../utils/avisos';

import escolas from '../../data/escolas.json';
import { carregarTurmas, adicionarTurma } from '../../utils/turmasStorage';

export default function TelaTurmasGUE() {
  const [turmas, setTurmas] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [modalVisivel, setModalVisivel] = useState(false);

  const [nomeTurma, setNomeTurma] = useState('');
  const [quantidadeAlunos, setQuantidadeAlunos] = useState('');
  const [sala, setSala] = useState('');

    // Carrega as turmas armazenadas no servidor.
  useEffect(() => {
    async function buscarTurmas() {
      try {
        const turmasCarregadas = await carregarTurmas();
        setTurmas(turmasCarregadas);
      } catch (erro) {
        mostrarAviso('Erro', erro.message);
      }
    }

    buscarTurmas();
  }, []);

  // Filtra as turmas conforme a pesquisa.
  const turmasFiltradas = turmas.filter((turma) => {
    const texto = pesquisa.trim().toLowerCase();

    return (
      turma.turma.toLowerCase().includes(texto) ||
      turma.id.toLowerCase().includes(texto) ||
      turma.sala.toLowerCase().includes(texto)
    );
  });

  // Limpa os campos do formulário.
  function limparFormulario() {
    setNomeTurma('');
    setQuantidadeAlunos('');
    setSala('');
  }

  // Fecha o formulário.
  function fecharFormulario() {
    limparFormulario();
    setModalVisivel(false);
  }

  // Cadastra uma nova turma na lista.
  async function cadastrarTurma() {
    const nome = nomeTurma.trim();
    const salaInformada = sala.trim();
    const alunos = Number(quantidadeAlunos.trim());

    if (
      nome === '' ||
      salaInformada === '' ||
      quantidadeAlunos.trim() === ''
    ) {
      mostrarAviso('Atenção', 'Preencha todos os campos.');
      return;
    }

    if (!Number.isInteger(alunos) || alunos < 0) {
      mostrarAviso(
        'Atenção',
        'Informe uma quantidade válida de alunos.'
      );
      return;
    }

    const turmaExistente = turmas.some(
      (turma) =>
        turma.turma.toLowerCase() === nome.toLowerCase()
    );

    if (turmaExistente) {
      mostrarAviso(
        'Atenção',
        'Já existe uma turma cadastrada com esse nome.'
      );
      return;
    }

    // Gera um código ainda não utilizado.
    let numero = 1;
    let novoId = '';

    do {
      novoId = 'TUR' + String(numero).padStart(3, '0');
      numero++;
    } while (turmas.some((turma) => turma.id === novoId));

    const novaTurma = {
      id: novoId,
      turma: nome,
      alunos: alunos,
      sala: salaInformada,
    };

    try {
      await adicionarTurma(novaTurma);
      setTurmas([...turmas, novaTurma]);
      setPesquisa("");
      fecharFormulario();
      mostrarAviso("Sucesso", "Turma cadastrada com sucesso!");
    } catch (erro) {
      mostrarAviso("Erro", erro.message || "Não foi possível cadastrar a turma.");
    }

  }
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.titulo}>
          Gerenciamento de Turmas
        </Text>

        <Text style={styles.descricao}>
          Consulte e gerencie as turmas da rede escolar.
        </Text>

        {/* Indicadores */}
        <View style={styles.indicadores}>
          <View style={styles.indicador}>
            <Text style={styles.numero}>
              {turmas.length}
            </Text>
            <Text style={styles.rotulo}>Turmas</Text>
          </View>

          <View style={styles.indicador}>
            <Text style={styles.numero}>
              {escolas.length}
            </Text>
            <Text style={styles.rotulo}>Escolas</Text>
          </View>
        </View>

        {/* Botão de cadastro */}
        <TouchableOpacity
          style={styles.botao}
          onPress={() => setModalVisivel(true)}
        >
          <Text style={styles.textoBotao}>
            + Criar nova turma
          </Text>
        </TouchableOpacity>

        {/* Pesquisa */}
        <TextInput
          style={styles.pesquisa}
          placeholder="Pesquisar por turma, código ou sala..."
          placeholderTextColor="#8A96A8"
          value={pesquisa}
          onChangeText={setPesquisa}
        />

        <Text style={styles.subtitulo}>
          Turmas cadastradas
        </Text>

        <Text style={styles.resultados}>
          {turmasFiltradas.length} turma(s) encontrada(s)
        </Text>

        {/* Lista de turmas */}
        {turmasFiltradas.length === 0 ? (
          <Text style={styles.vazio}>
            Nenhuma turma encontrada.
          </Text>
        ) : (
          turmasFiltradas.map((turma) => (
            <View key={turma.id} style={styles.card}>
              <Text style={styles.nomeTurma}>
                {turma.turma}
              </Text>

              <Text style={styles.detalhe}>
                Código: {turma.id}
              </Text>

              <Text style={styles.detalhe}>
                Alunos: {turma.alunos}
              </Text>

              <Text style={styles.detalhe}>
                Sala: {turma.sala}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Formulário de cadastro */}
      <Modal
        visible={modalVisivel}
        transparent={true}
        animationType="slide"
        onRequestClose={fecharFormulario}
      >
        <View style={styles.fundoModal}>
          <View style={styles.modal}>
            <Text style={styles.tituloModal}>
              Criar nova turma
            </Text>

            <Text style={styles.label}>
              Nome da turma
            </Text>

            <TextInput
              style={styles.campo}
              placeholder="Ex.: 7º A"
              value={nomeTurma}
              onChangeText={setNomeTurma}
            />

            <Text style={styles.label}>
              Quantidade de alunos
            </Text>

            <TextInput
              style={styles.campo}
              placeholder="Ex.: 30"
              keyboardType="numeric"
              value={quantidadeAlunos}
              onChangeText={setQuantidadeAlunos}
            />

            <Text style={styles.label}>
              Sala
            </Text>

            <TextInput
              style={styles.campo}
              placeholder="Ex.: Sala 10"
              value={sala}
              onChangeText={setSala}
            />

            <TouchableOpacity
              style={styles.botaoSalvar}
              onPress={cadastrarTurma}
            >
              <Text style={styles.textoBotao}>
                Cadastrar turma
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoCancelar}
              onPress={fecharFormulario}
            >
              <Text style={styles.textoCancelar}>
                Cancelar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },

  conteudo: {
    padding: 22,
    paddingBottom: 40,
  },

  titulo: {
    fontSize: 26,
    fontWeight: '700',
    color: '#172B4D',
    marginBottom: 8,
  },

  descricao: {
    fontSize: 15,
    color: '#63728A',
    marginBottom: 20,
  },

  indicadores: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 12,
  },

  indicador: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4EAF3',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },

  numero: {
    fontSize: 30,
    fontWeight: '700',
    color: '#172B4D',
  },

  rotulo: {
    fontSize: 14,
    color: '#63728A',
    marginTop: 4,
  },

  botao: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 16,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },

  pesquisa: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4EAF3',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 22,
    color: '#172B4D',
  },

  subtitulo: {
    fontSize: 19,
    fontWeight: '700',
    color: '#172B4D',
    marginBottom: 6,
  },

  resultados: {
    fontSize: 13,
    color: '#63728A',
    marginBottom: 14,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4EAF3',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },

  nomeTurma: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172B4D',
    marginBottom: 8,
  },

  detalhe: {
    fontSize: 14,
    color: '#63728A',
    marginTop: 4,
  },

  vazio: {
    color: '#63728A',
    fontSize: 15,
    marginTop: 8,
  },

  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },

  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
  },

  tituloModal: {
    fontSize: 22,
    fontWeight: '700',
    color: '#172B4D',
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B4D',
    marginBottom: 6,
  },

  campo: {
    borderWidth: 1,
    borderColor: '#E4EAF3',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 16,
    color: '#172B4D',
  },

  botaoSalvar: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },

  botaoCancelar: {
    padding: 15,
    alignItems: 'center',
    marginTop: 8,
  },

  textoCancelar: {
    color: '#63728A',
    fontWeight: '600',
    fontSize: 15,
  },
});
