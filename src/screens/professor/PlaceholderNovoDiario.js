import { useVisual } from '../../components/common/Preferencias';
import useDadosAcademicos from '../../utils/useDadosAcademicos';

import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { dataParaISO, dataValida, formatarData, horarioValido } from '../../utils/inputMask';
import { CampoTexto } from '../../components/common/Campos';
import { mostrarAviso } from '../../utils/avisos';

// Importa os dados utilizados para montar o formulário.
import disciplinasData from '../../data/disciplinas.json';

// Importa as funções responsáveis pelo armazenamento local.
import {
  carregarDiarios,
  adicionarDiario,
  atualizarDiario,
} from '../../utils/diariosStorage';

export default function PlaceholderNovoDiario({
  navigation,
  route,
  professor,
}) {
  const { visual } = useVisual();
  const { turmas: turmasData, alunos: alunosData, professorTurmas: professorTurmasData } = useDadosAcademicos();
  // Recupera o diário enviado pela tela anterior, se existir.
  const diarioExistente = route.params?.diario || null;

  // Identifica se o formulário está criando ou editando um diário.
  const modoEdicao = diarioExistente !== null;

  // Guarda a turma selecionada.
  const [turmaId, setTurmaId] = useState(
    diarioExistente?.turmaId || ''
  );

  // Guarda a disciplina selecionada.
  const [disciplinaId, setDisciplinaId] = useState(
    professorTurmasData.find(
      (item) =>
        item.professorId === professor?.codigo &&
        item.turmaId === diarioExistente?.turmaId
    )?.disciplinaId || ''
  );

  // Guarda a data e o horário informados.
  const [dataAula, setDataAula] = useState(
    formatarData(diarioExistente?.dataAula || '')
  );
  const [horarioAula, setHorarioAula] = useState(
    diarioExistente?.horarioAula || ''
  );

  // Guarda o conteúdo ministrado.
  const [conteudo, setConteudo] = useState(
    diarioExistente?.conteudoMinistrado || ''
  );

  // Guarda a situação de frequência de cada aluno.
  const [frequencia, setFrequencia] = useState(() => {
    const inicial = {};

    diarioExistente?.alunosPresentes?.forEach((aluno) => {
      inicial[aluno.id] = 'presente';
    });

    diarioExistente?.alunosAusentes?.forEach((aluno) => {
      inicial[aluno.id] = 'ausente';
    });

    return inicial;
  });

  // Identifica as turmas vinculadas ao professor autenticado.
  const turmasDoProfessor = useMemo(() => {
    const vinculos = professorTurmasData.filter(
      (item) => item.professorId === professor?.codigo
    );

    return turmasData.filter((turma) =>
      vinculos.some((vinculo) => vinculo.turmaId === turma.id)
    );
  }, [professor, professorTurmasData, turmasData]);

  // Identifica as disciplinas disponíveis para a turma selecionada.
  const disciplinasDaTurma = useMemo(() => {
    const vinculos = professorTurmasData.filter(
      (item) =>
        item.professorId === professor?.codigo &&
        item.turmaId === turmaId
    );

    return disciplinasData.filter((disciplina) =>
      vinculos.some(
        (vinculo) => vinculo.disciplinaId === disciplina.id
      )
    );
  }, [professor, turmaId, professorTurmasData]);

  // Recupera os alunos pertencentes à turma selecionada.
  const alunosDaTurma = useMemo(() => {
    return alunosData.filter((aluno) => aluno.turmaId === turmaId);
  }, [turmaId, alunosData]);

    // Conta os alunos que foram marcados como presentes.
  const totalPresentes = alunosDaTurma.filter(
    (aluno) => frequencia[aluno.id] === 'presente'
  ).length;

  // Calcula a porcentagem de frequência em tempo real.
  const porcentagemFrequenciaAtual =
    alunosDaTurma.length > 0
      ? Number(
          ((totalPresentes / alunosDaTurma.length) * 100).toFixed(2)
        )
      : 0;

  // Localiza os nomes da turma e da disciplina selecionadas.
  const turmaSelecionada = turmasData.find(
    (turma) => turma.id === turmaId
  );

  const disciplinaSelecionada = disciplinasData.find(
    (disciplina) => disciplina.id === disciplinaId
  );

  // Atualiza a frequência de um aluno.
  function marcarFrequencia(alunoId, situacao) {
    setFrequencia((anterior) => ({
      ...anterior,
      [alunoId]: situacao,
    }));
  }

  // Salva o diário no armazenamento local.
  async function salvar() {
    // Exige a identificação da turma e da disciplina.
    if (!turmaId || !disciplinaId) {
      mostrarAviso(
        'Dados incompletos',
        'Selecione uma turma e uma disciplina.'
      );
      return;
    }

    if (dataAula && !dataValida(dataAula)) {
      mostrarAviso('Data inválida', 'Informe a data da aula no formato DD/MM/AAAA.');
      return;
    }

    if (horarioAula && !horarioValido(horarioAula)) {
      mostrarAviso('Horário inválido', 'Informe o horário da aula no formato HH:MM.');
      return;
    }

    // Verifica se todos os alunos foram classificados.
    const frequenciaCompleta =
      alunosDaTurma.length > 0 &&
      alunosDaTurma.every(
        (aluno) => frequencia[aluno.id] !== undefined
      );

    // Define se o diário pode ser considerado concluído.
    const concluido =
      conteudo.trim() !== '' &&
      dataAula.trim() !== '' &&
      horarioAula.trim() !== '' &&
      frequenciaCompleta;

    // Separa os alunos presentes e ausentes.
    const alunosPresentes = alunosDaTurma
      .filter((aluno) => frequencia[aluno.id] === 'presente')
      .map((aluno) => ({
        id: aluno.id,
        nome: aluno.nome,
      }));

    const alunosAusentes = alunosDaTurma
      .filter((aluno) => frequencia[aluno.id] === 'ausente')
      .map((aluno) => ({
        id: aluno.id,
        nome: aluno.nome,
      }));

    // Calcula a porcentagem de frequência.
    const totalAlunos = alunosDaTurma.length;

    const porcentagemFrequencia =
      totalAlunos > 0
        ? Number(
            ((alunosPresentes.length / totalAlunos) * 100).toFixed(2)
          )
        : null;

    // Prepara os dados que serão armazenados.
    const diarioAtualizado = {
      id: diarioExistente?.id || '',
      professorId: professor.codigo,
      professor: professor.nome,
      aulaId: diarioExistente?.aulaId || `AUL-NOVA-${Date.now()}`,
      aula: disciplinaSelecionada.nome,
      turmaId: turmaSelecionada.id,
      turma: turmaSelecionada.turma,
      dataAula: dataParaISO(dataAula),
      horarioAula,
      dataConclusao: concluido
        ? new Date().toISOString().slice(0, 10)
        : null,
      horarioConclusao: concluido
        ? new Date().toTimeString().slice(0, 5)
        : null,
      conteudoMinistrado: conteudo.trim(),
      porcentagemFrequencia,
      alunosPresentes,
      alunosAusentes,
      status: concluido ? 'concluido' : 'pendente',
    };

    try {
      if (modoEdicao) {
        // Atualiza o diário pendente sem criar outro registro.
        await atualizarDiario(diarioAtualizado);
      } else {
        // Gera um identificador numérico para o novo diário.
        const diarios = await carregarDiarios();

        const maiorNumero = diarios.reduce((maior, item) => {
          const numero = Number(item.id.replace('DIA', ''));
          return Number.isNaN(numero) ? maior : Math.max(maior, numero);
        }, 0);

        diarioAtualizado.id = `DIA${String(
          maiorNumero + 1
        ).padStart(3, '0')}`;

        // Adiciona o novo registro sem apagar os anteriores.
        await adicionarDiario(diarioAtualizado);
      }

      mostrarAviso('Sucesso', concluido ? 'Diário concluído e salvo.' : 'Diário salvo como pendente.', () => navigation.goBack());
    } catch (erro) {
      console.error('Erro ao salvar diário:', erro);

      mostrarAviso(
        'Erro',
        'Não foi possível salvar o diário. Tente novamente.'
      );
    }
  }

  return (
    <ScrollView
      style={visual(styles.container)}
      contentContainerStyle={visual(styles.conteudo)}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={visual(styles.descricao)}>
        {modoEdicao
          ? 'Preencha as informações que faltam para concluir o diário.'
          : 'Informe os dados da aula para criar um novo diário eletrônico.'}
      </Text>

      {/* Seleção de turma e disciplina apenas na criação. */}
      {!modoEdicao && (
        <>
          <Text style={visual(styles.label)}>Turma</Text>

          {turmasDoProfessor.map((turma) => (
            <TouchableOpacity
              key={turma.id}
              style={visual([
                styles.opcao,
                turmaId === turma.id && styles.opcaoSelecionada,
              ])}
              onPress={() => {
                setTurmaId(turma.id);
                setDisciplinaId('');
                setFrequencia({});
              }}
            >
              <Text
                style={visual([
                  styles.opcaoTexto,
                  turmaId === turma.id && styles.opcaoTextoSelecionado,
                ])}
              >
                {turma.turma}
              </Text>
            </TouchableOpacity>
          ))}

          {turmaId !== '' && (
            <>
              <Text style={visual(styles.label)}>Disciplina</Text>

              {disciplinasDaTurma.map((disciplina) => (
                <TouchableOpacity
                  key={disciplina.id}
                  style={visual([
                    styles.opcao,
                    disciplinaId === disciplina.id &&
                      styles.opcaoSelecionada,
                  ])}
                  onPress={() => setDisciplinaId(disciplina.id)}
                >
                  <Text
                    style={visual([
                      styles.opcaoTexto,
                      disciplinaId === disciplina.id &&
                        styles.opcaoTextoSelecionado,
                    ])}
                  >
                    {disciplina.nome}
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          )}
        </>
      )}

      {/* Exibe os dados da aula selecionada. */}
      {modoEdicao && (
        <View style={visual(styles.resumo)}>
          <Text style={visual(styles.resumoTexto)}>
            Disciplina: {diarioExistente.aula}
          </Text>
          <Text style={visual(styles.resumoTexto)}>
            Turma: {diarioExistente.turma}
          </Text>
        </View>
      )}

      <CampoTexto
        rotulo="Data da aula"
        mascara="data"
        value={dataAula}
        onChangeText={setDataAula}
      />

      <CampoTexto
        rotulo="Horário da aula"
        mascara="hora"
        value={horarioAula}
        onChangeText={setHorarioAula}
      />

      <CampoTexto
        rotulo="Conteúdo ministrado"
        placeholder="Descreva o conteúdo ministrado..."
        value={conteudo}
        onChangeText={setConteudo}
        multiline
      />

      <Text style={visual(styles.label)}>Frequência dos alunos</Text>
            {/* Exibe a frequência atualizada automaticamente. */}
      <View style={visual(styles.frequenciaResumo)}>
        <Text style={visual(styles.frequenciaResumoTexto)}>
          Frequência da turma: {porcentagemFrequenciaAtual}%
        </Text>
      </View>

      {alunosDaTurma.map((aluno) => (
        <View key={aluno.id} style={visual(styles.alunoCard)}>
          <Text style={visual(styles.nomeAluno)}>{aluno.nome}</Text>

          <View style={visual(styles.frequenciaBotoes)}>
            <TouchableOpacity
              style={visual([
                styles.botaoFrequencia,
                frequencia[aluno.id] === 'presente' &&
                  styles.botaoPresenteSelecionado,
              ])}
              onPress={() => marcarFrequencia(aluno.id, 'presente')}
            >
              <Text style={visual(styles.botaoFrequenciaTexto)}>Presente</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={visual([
                styles.botaoFrequencia,
                frequencia[aluno.id] === 'ausente' &&
                  styles.botaoAusenteSelecionado,
              ])}
              onPress={() => marcarFrequencia(aluno.id, 'ausente')}
            >
              <Text style={visual(styles.botaoFrequenciaTexto)}>Ausente</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={visual(styles.botaoSalvar)}
        onPress={salvar}
        activeOpacity={0.8}
      >
        <Text style={visual(styles.botaoSalvarTexto)}>Salvar diário</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 40,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 8,
  },
  descricao: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
    lineHeight: 21,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5DCE5',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  inputMultilinha: {
    minHeight: 110,
  },
  opcao: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5DCE5',
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  opcaoSelecionada: {
    borderColor: '#2457C5',
    backgroundColor: '#EAF0FF',
  },
  opcaoTexto: {
    color: '#333',
    fontSize: 15,
  },
  opcaoTextoSelecionado: {
    color: '#2457C5',
    fontWeight: 'bold',
  },
  resumo: {
    backgroundColor: '#EAF0FF',
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  resumoTexto: {
    fontSize: 15,
    color: '#2457C5',
    marginBottom: 5,
  },
  alunoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#D5DCE5',
  },
  nomeAluno: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  frequenciaBotoes: {
    flexDirection: 'row',
  },
  botaoFrequencia: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    backgroundColor: '#E8EBF0',
    alignItems: 'center',
    marginRight: 8,
  },
  botaoPresenteSelecionado: {
    backgroundColor: '#CDEBD5',
  },
  botaoAusenteSelecionado: {
    backgroundColor: '#F5D1D1',
  },
  botaoFrequenciaTexto: {
    color: '#333',
    fontWeight: 'bold',
  },
  botaoSalvar: {
    backgroundColor: '#2457C5',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 24,
  },
  botaoSalvarTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

    // Caixa que apresenta o percentual de frequência.
  frequenciaResumo: {
    backgroundColor: '#E8F0FE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },

  // Texto do percentual de frequência.
  frequenciaResumoTexto: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2457C5',
  },
});
