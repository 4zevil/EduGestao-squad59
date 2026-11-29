import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { mostrarAviso } from '../../utils/avisos';

import escolasIniciais from '../../data/escolas.json';
import turmasIniciais from '../../data/turmas.json';
import alunosData from '../../data/alunos.json';
import disciplinasData from '../../data/disciplinas.json';
import ementasData from '../../data/ementas.json';
import professorTurmasData from '../../data/professorTurmas.json';
import professoresData from '../../data/professores.json';

import { adicionarPedidoEdicao } from '../../utils/pedidosEdicaoStorage';
import { carregarEscolas } from '../../utils/escolasStorage';
import { carregarTurmas } from '../../utils/turmasStorage';
import { colors, spacing, borderRadius } from '../../styles/theme';

const SERIES_OPCOES = [
  'Ensino Fundamental I (1º ao 5º ano)',
  'Ensino Fundamental II (6º ao 9º ano)',
  'Ensino Médio (1ª à 3ª série)',
  'Ensino Médio Integral',
  'Educação de Jovens e Adultos (EJA)',
];

const MATERIAS_PADRAO = [
  'Língua Portuguesa',
  'Matemática',
  'História',
  'Geografia',
  'Ciências',
  'Língua Inglesa',
  'Arte',
  'Educação Física',
  'Física',
  'Química',
  'Biologia',
  'Filosofia',
  'Sociologia',
  'Robótica e Programação',
];

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Separa um texto como "Matemática, História e Geografia" em itens.
function separarItens(texto) {
  return String(texto ?? '')
    .split(/,|·|;/)
    .flatMap((item) =>
      MATERIAS_PADRAO.some((opcao) => normalizar(opcao) === normalizar(item))
        ? [item]
        : item.split(/\se\s/)
    )
    .map((item) => item.trim())
    .filter(Boolean);
}

function Caixinhas({ opcoes, selecionadas, onAlternar }) {
  return (
    <View style={styles.grupoCaixinhas}>
      {opcoes.map((opcao) => {
        const marcada = selecionadas.includes(opcao);
        return (
          <Pressable
            key={opcao}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: marcada }}
            style={[styles.caixinha, marcada && styles.caixinhaMarcada]}
            onPress={() => onAlternar(opcao)}
          >
            <Ionicons
              name={marcada ? 'checkbox' : 'square-outline'}
              size={18}
              color={marcada ? '#2457C5' : '#94A3B8'}
            />
            <Text style={[styles.textoCaixinha, marcada && styles.textoCaixinhaMarcada]}>
              {opcao}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function EscolasScreen({ navigation }) {
  const [escolas, setEscolas] = useState(escolasIniciais);
  const [turmasData, setTurmasData] = useState(turmasIniciais);
  const [busca, setBusca] = useState('');

  // Escola selecionada para visualização completa
  const [escolaSelecionada, setEscolaSelecionada] = useState(null);

  // Estados de Edição da Escola
  const [modalEditarEscola, setModalEditarEscola] = useState(false);
  const [editSeries, setEditSeries] = useState([]);
  const [editMaterias, setEditMaterias] = useState([]);
  const [editEmentas, setEditEmentas] = useState('');
  const [editJustificativaEscola, setEditJustificativaEscola] = useState('');

  // Estados de Gerenciamento de Turmas
  const [modalTurma, setModalTurma] = useState(false);
  const [turmaEmEdicao, setTurmaEmEdicao] = useState(null); // null = criar nova
  const [nomeTurma, setNomeTurma] = useState('');
  const [salaTurma, setSalaTurma] = useState('');
  const [quantidadeAlunos, setQuantidadeAlunos] = useState('');
  const [profTurma, setProfTurma] = useState('');
  const [materiaTurma, setMateriaTurma] = useState('');
  const [justificativaTurma, setJustificativaTurma] = useState('');

  // Busca escolas e turmas no servidor sempre que a tela recebe o foco.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      Promise.all([carregarEscolas(), carregarTurmas()])
        .then(([listaEscolas, listaTurmas]) => {
          if (!ativo) return;
          if (Array.isArray(listaEscolas)) setEscolas(listaEscolas);
          if (Array.isArray(listaTurmas)) setTurmasData(listaTurmas);
        })
        .catch((erro) => console.warn('Erro ao carregar escolas:', erro.message));
      return () => {
        ativo = false;
      };
    }, [])
  );

  const opcoesMaterias = [
    ...new Set([
      ...MATERIAS_PADRAO,
      ...disciplinasData.map((d) => d.nome),
      ...editMaterias,
    ]),
  ];

  function alternarItem(lista, setLista, item) {
    setLista(lista.includes(item) ? lista.filter((i) => i !== item) : [...lista, item]);
  }

  const escolasFiltradas = escolas.filter((e) => {
    const termo = busca.toLowerCase().trim();
    return (
      (e.nome && e.nome.toLowerCase().includes(termo)) ||
      (e.cidade && e.cidade.toLowerCase().includes(termo)) ||
      (e.codigo && String(e.codigo).toLowerCase().includes(termo))
    );
  });

  // Retorna todas as turmas vinculadas a essa escola
  function obterTurmasDaEscola(escolaId) {
    if (!escolaId) return [];
    return (turmasData || []).filter((t) => {
      // Se tiver escolaId direto ou se a turma tiver relação
      if (t.escolaId) return t.escolaId === escolaId;
      // Para escolas padrão como ESC001 ou com turmas padrão TUR001..TUR004
      if (escolaId === 'ESC001' || escolaId === 'SE-28018451') return true;
      return false;
    });
  }

  // Alunos de uma turma
  function obterAlunosDaTurma(turmaId) {
    return (alunosData || []).filter((a) => a.turmaId === turmaId);
  }

  // Professores e matérias da turma
  function obterProfessoresEMaterias(turmaId) {
    const associacoes = (professorTurmasData || []).filter((pt) => pt.turmaId === turmaId);
    return associacoes.map((pt) => {
      const prof = (professoresData || []).find((p) => p.codigo === pt.professorId);
      const disc = (disciplinasData || []).find((d) => d.id === pt.disciplinaId);
      return {
        professor: prof?.nome || pt.professorId,
        disciplina: disc?.nome || pt.disciplinaId,
        aulasSemanais: pt.aulasSemanais,
      };
    });
  }

  // Abre modal de edição pedagógica/curricular da escola
  function abrirEdicaoEscola(esc) {
    const seriesAtuais = normalizar(esc.seriesOfertadas);
    setEditSeries(SERIES_OPCOES.filter((opcao) => seriesAtuais.includes(normalizar(opcao))));

    const materiasAtuais = esc.materiasOfertadas
      ? separarItens(esc.materiasOfertadas)
      : disciplinasData.map((d) => d.nome);
    setEditMaterias(
      materiasAtuais.map(
        (materia) => MATERIAS_PADRAO.find((opcao) => normalizar(opcao) === normalizar(materia)) || materia
      )
    );
    setEditEmentas(esc.ementas || esc.ementasCadastradas || '');
    setEditJustificativaEscola('');
    setModalEditarEscola(true);
  }

  // Envia solicitação de alteração da escola para aprovação do DI
  async function enviarSolicitacaoEscola() {
    if (editSeries.length === 0 || editMaterias.length === 0) {
      mostrarAviso('Atenção', 'Marque ao menos uma série e uma matéria.');
      return;
    }

    if (!editJustificativaEscola.trim()) {
      mostrarAviso('Atenção', 'Por favor, informe a justificativa da alteração pedagógica.');
      return;
    }

    const novaSolicitacao = {
      id: `PED-ED-${Date.now()}`,
      tipo: 'alteracao_curricular',
      escolaId: escolaSelecionada.id,
      escolaNome: escolaSelecionada.nome,
      acao: 'editar_curriculo',
      dados: {
        series: editSeries.join(', '),
        materias: editMaterias.join(', '),
        ementas: editEmentas.trim(),
      },
      motivo: editJustificativaEscola.trim(),
      status: 'pendente',
      dataCriacao: new Date().toLocaleDateString('pt-BR'),
      parecer: null,
      dataResposta: null,
    };

    try {
      await adicionarPedidoEdicao(novaSolicitacao);
      mostrarAviso(
        'Pedido de Edição Enviado',
        'Seu pedido de alteração pedagógica/curricular foi enviado para análise e aprovação do D.I. Ele aparecerá na aba "Pedidos" e só será efetivado após aprovação.'
      );
      setModalEditarEscola(false);
    } catch (err) {
      mostrarAviso('Erro', err.message || 'Falha ao registrar pedido de edição.');
    }
  }

  // Abre modal de criação ou edição de turma
  function abrirModalTurma(turma = null) {
    if (turma) {
      setTurmaEmEdicao(turma);
      setNomeTurma(turma.turma || turma.nome || '');
      setSalaTurma(turma.sala || '');
      setQuantidadeAlunos(String(turma.alunos || ''));
      setProfTurma('');
      setMateriaTurma('');
      setJustificativaTurma('');
    } else {
      setTurmaEmEdicao(null);
      setNomeTurma('');
      setSalaTurma('');
      setQuantidadeAlunos('');
      setProfTurma('');
      setMateriaTurma('');
      setJustificativaTurma('');
    }
    setModalTurma(true);
  }

  // Envia solicitação de criação/edição de turma para aprovação do DI
  async function salvarSolicitacaoTurma() {
    if (!nomeTurma.trim()) {
      mostrarAviso('Atenção', 'Informe o nome da turma.');
      return;
    }
    if (!justificativaTurma.trim()) {
      mostrarAviso('Atenção', 'Informe a justificativa/motivo para aprovação do D.I.');
      return;
    }

    const ehEdicao = !!turmaEmEdicao;
    const turmaId = turmaEmEdicao?.id || `TUR${Date.now()}`;

    const novaSolicitacao = {
      id: `PED-ED-${Date.now()}`,
      tipo: ehEdicao ? 'edicao_turma' : 'criacao_turma',
      acao: ehEdicao ? 'editar_turma' : 'criar_turma',
      escolaId: escolaSelecionada.id,
      escolaNome: escolaSelecionada.nome,
      turmaId: turmaId,
      dadosTurma: {
        id: turmaId,
        escolaId: escolaSelecionada.id,
        turma: nomeTurma.trim(),
        sala: salaTurma.trim(),
        alunos: parseInt(quantidadeAlunos, 10) || 0,
      },
      dadosVinculoProfessor: profTurma.trim()
        ? {
            turmaId,
            professor: profTurma.trim(),
            disciplina: materiaTurma.trim(),
          }
        : null,
      motivo: justificativaTurma.trim(),
      status: 'pendente',
      dataCriacao: new Date().toLocaleDateString('pt-BR'),
      parecer: null,
      dataResposta: null,
    };

    try {
      await adicionarPedidoEdicao(novaSolicitacao);
      mostrarAviso(
        'Pedido de Edição Enviado',
        `O pedido de ${ehEdicao ? 'edição' : 'criação'} da turma foi enviado ao D.I. para aprovação. Ele aparecerá na aba "Pedidos" e só será efetivado após aprovação!`
      );
      setModalTurma(false);
    } catch (err) {
      mostrarAviso('Erro', err.message || 'Falha ao registrar pedido de edição.');
    }
  }

  // TELA DE DETALHES COMPLETOS DA ESCOLA
  if (escolaSelecionada) {
    const turmasDaEscola = obterTurmasDaEscola(escolaSelecionada.id);

    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
        <Pressable style={styles.btnVoltar} onPress={() => setEscolaSelecionada(null)}>
          <Ionicons name="arrow-back" size={18} color="#2457C5" />
          <Text style={styles.btnVoltarTexto}>Voltar para lista de escolas</Text>
        </Pressable>

        <Text style={styles.titulo}>{escolaSelecionada.nome?.trim()}</Text>
        <Text style={styles.subtituloSecao}>Dados Gerais da Instituição</Text>

        {/* Card com todos os dados da escola */}
        <View style={styles.card}>
          <Text style={styles.rotulo}>Código da Escola:</Text>
          <Text style={styles.valor}>{escolaSelecionada.codigo || 'Não informado'}</Text>

          {escolaSelecionada.codigoInep ? (
            <>
              <Text style={styles.rotulo}>Código INEP:</Text>
              <Text style={styles.valor}>{escolaSelecionada.codigoInep}</Text>
            </>
          ) : null}

          <Text style={styles.rotulo}>Endereço:</Text>
          <Text style={styles.valor}>{escolaSelecionada.endereco || 'Não informado'}</Text>

          <Text style={styles.rotulo}>Município / UF:</Text>
          <Text style={styles.valor}>
            {escolaSelecionada.cidade || escolaSelecionada.municipio || 'Aracaju'} -{' '}
            {escolaSelecionada.estado || escolaSelecionada.uf || 'SE'}
          </Text>

          {escolaSelecionada.bairro ? (
            <>
              <Text style={styles.rotulo}>Bairro:</Text>
              <Text style={styles.valor}>{escolaSelecionada.bairro}</Text>
            </>
          ) : null}

          {escolaSelecionada.cep ? (
            <>
              <Text style={styles.rotulo}>CEP:</Text>
              <Text style={styles.valor}>{escolaSelecionada.cep}</Text>
            </>
          ) : null}

          {escolaSelecionada.rede ? (
            <>
              <Text style={styles.rotulo}>Rede:</Text>
              <Text style={styles.valor}>{escolaSelecionada.rede}</Text>
            </>
          ) : null}

          {escolaSelecionada.diretoriaRegional ? (
            <>
              <Text style={styles.rotulo}>Diretoria Regional:</Text>
              <Text style={styles.valor}>{escolaSelecionada.diretoriaRegional}</Text>
            </>
          ) : null}
        </View>

        {/* Informações Curriculares e Pedagógicas (Editáveis via solicitação ao DI) */}
        <View style={styles.cardDestaque}>
          <View style={styles.linhaTituloAcao}>
            <Text style={styles.tituloCardDestaque}>Matriz Curricular & Séries</Text>
            <Pressable
              style={styles.btnEditarCurriculo}
              onPress={() => abrirEdicaoEscola(escolaSelecionada)}
            >
              <Ionicons name="create-outline" size={15} color="#fff" />
              <Text style={styles.btnEditarTexto}>Solicitar Edição</Text>
            </Pressable>
          </View>
          <Text style={styles.textoAjudaAcao}>
            (Alterações em séries, matérias e ementas geram solicitação para aprovação do D.I.)
          </Text>

          <View style={styles.divisor} />

          <Text style={styles.rotulo}>Séries Atendidas:</Text>
          <Text style={styles.valor}>
            {escolaSelecionada.seriesOfertadas || 'Ensino Fundamental II (6º ao 9º) e Ensino Médio'}
          </Text>

          <Text style={styles.rotulo}>Matérias Ofertadas:</Text>
          <Text style={styles.valor}>
            {escolaSelecionada.materiasOfertadas ||
              disciplinasData.map((d) => d.nome).join(' · ')}
          </Text>

          <Text style={styles.rotulo}>Ementas Vigentes:</Text>
          <Text style={styles.valor}>
            {escolaSelecionada.ementas ||
              escolaSelecionada.ementasCadastradas ||
              'Matemática, História, Geografia (Conforme BNCC e D.I.)'}
          </Text>
        </View>

        {/* Seção de Turmas e Alunos */}
        <View style={styles.cabecalhoTurmas}>
          <Text style={styles.subtituloSecao}>Turmas da Escola ({turmasDaEscola.length})</Text>
          <Pressable style={styles.btnNovaTurma} onPress={() => abrirModalTurma(null)}>
            <Text style={styles.btnNovaTurmaTexto}>+ Criar Turma</Text>
          </Pressable>
        </View>

        {turmasDaEscola.length === 0 ? (
          <View style={styles.cardVazio}>
            <Text style={styles.textoVazio}>Nenhuma turma cadastrada nesta escola.</Text>
          </View>
        ) : (
          turmasDaEscola.map((turma) => {
            const alunos = obterAlunosDaTurma(turma.id);
            const vinculos = obterProfessoresEMaterias(turma.id);

            return (
              <View key={turma.id} style={styles.cardTurma}>
                <View style={styles.cabecalhoCardTurma}>
                  <View>
                    <Text style={styles.nomeTurma}>{turma.turma || turma.nome}</Text>
                    <Text style={styles.infoTurma}>
                      Sala: {turma.sala || 'N/A'} · Total de alunos: {turma.alunos || alunos.length}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.btnEditarTurma}
                    onPress={() => abrirModalTurma(turma)}
                  >
                    <Text style={styles.btnEditarTurmaTexto}>Editar</Text>
                  </Pressable>
                </View>

                {/* Vínculo de Professores e Disciplinas */}
                <View style={styles.areaProfessores}>
                  <Text style={styles.rotuloPequeno}>Professores / Disciplinas:</Text>
                  {vinculos.length > 0 ? (
                    vinculos.map((v, i) => (
                      <Text key={i} style={styles.itemProfessor}>
                        • {v.disciplina}: {v.professor} ({v.aulasSemanais} aulas/sem)
                      </Text>
                    ))
                  ) : (
                    <Text style={styles.itemProfessorMudo}>Sem professores vinculados</Text>
                  )}
                </View>

                {/* Lista de Alunos da Turma */}
                <View style={styles.areaAlunos}>
                  <Text style={styles.rotuloPequeno}>
                    Alunos Matriculados ({alunos.length > 0 ? alunos.length : 'Amostra'}):
                  </Text>
                  {alunos.length > 0 ? (
                    alunos.map((aluno) => (
                      <Text key={aluno.id} style={styles.itemAluno}>
                        {aluno.nome} (Cód: {aluno.codigo})
                      </Text>
                    ))
                  ) : (
                    <Text style={styles.itemAlunoMudo}>
                      Matrículas ativas no sistema G.U.E ({turma.alunos || 0} alunos registrados).
                    </Text>
                  )}
                </View>
              </View>
            );
          })
        )}

        {/* MODAL DE EDIÇÃO DE SÉRIES, MATÉRIAS E EMENTAS */}
        <Modal visible={modalEditarEscola} transparent animationType="slide">
          <View style={styles.fundoModal}>
            <ScrollView style={styles.conteudoModal} contentContainerStyle={styles.conteudoModalInterno}>
              <Text style={styles.tituloModal}>Solicitar Alteração Curricular</Text>
              <Text style={styles.subModal}>
                As alterações passarão por análise e aprovação do D.I.
              </Text>

              <Text style={styles.labelInput}>Séries ofertadas (*):</Text>
              <Caixinhas
                opcoes={SERIES_OPCOES}
                selecionadas={editSeries}
                onAlternar={(item) => alternarItem(editSeries, setEditSeries, item)}
              />

              <Text style={styles.labelInput}>Matérias / Disciplinas ofertadas (*):</Text>
              <Caixinhas
                opcoes={opcoesMaterias}
                selecionadas={editMaterias}
                onAlternar={(item) => alternarItem(editMaterias, setEditMaterias, item)}
              />

              <Text style={styles.labelInput}>Ementas e Cargas Horárias (opcional):</Text>
              <TextInput
                style={[styles.inputModal, styles.inputArea]}
                value={editEmentas}
                onChangeText={setEditEmentas}
                placeholder="Descreva ementas ou matriz pretendida..."
                multiline
              />

              <Text style={styles.labelInput}>Justificativa para o D.I. (*):</Text>
              <TextInput
                style={[styles.inputModal, styles.inputArea]}
                value={editJustificativaEscola}
                onChangeText={setEditJustificativaEscola}
                placeholder="Motivo da alteração das séries, matérias ou ementas..."
                multiline
              />

              <View style={styles.botoesModal}>
                <Pressable
                  style={styles.btnCancelarModal}
                  onPress={() => setModalEditarEscola(false)}
                >
                  <Text style={styles.textoBtnCancelar}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={styles.btnSalvarModal}
                  onPress={enviarSolicitacaoEscola}
                >
                  <Text style={styles.textoBtnSalvar}>Enviar ao D.I.</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </Modal>

        {/* MODAL DE CRIAÇÃO / EDIÇÃO DE TURMAS E TURMA-PROF */}
        <Modal visible={modalTurma} transparent animationType="slide">
          <View style={styles.fundoModal}>
            <ScrollView style={styles.conteudoModal} contentContainerStyle={styles.conteudoModalInterno}>
              <Text style={styles.tituloModal}>
                {turmaEmEdicao ? 'Solicitar Edição de Turma' : 'Solicitar Criação de Turma'}
              </Text>
              <Text style={styles.subModal}>
                Criação/edição gera solicitação para o D.I. aprovar ou negar.
              </Text>

              <Text style={styles.labelInput}>Nome / Identificação da Turma (*):</Text>
              <TextInput
                style={styles.inputModal}
                value={nomeTurma}
                onChangeText={setNomeTurma}
                placeholder="Ex: 9º Ano B ou 1º Ano Ensino Médio"
              />

              <Text style={styles.labelInput}>Sala de Aula:</Text>
              <TextInput
                style={styles.inputModal}
                value={salaTurma}
                onChangeText={setSalaTurma}
                placeholder="Ex: Sala 05"
              />

              <Text style={styles.labelInput}>Quantidade Prevista de Alunos:</Text>
              <TextInput
                style={styles.inputModal}
                value={quantidadeAlunos}
                onChangeText={setQuantidadeAlunos}
                placeholder="Ex: 30"
                keyboardType="numeric"
              />

              <Text style={styles.labelInput}>Professor Regente / Responsável (turma-prof):</Text>
              <TextInput
                style={styles.inputModal}
                value={profTurma}
                onChangeText={setProfTurma}
                placeholder="Ex: Carlos Silva ou Cód: PROF123"
              />

              <Text style={styles.labelInput}>Disciplina Principal:</Text>
              <TextInput
                style={styles.inputModal}
                value={materiaTurma}
                onChangeText={setMateriaTurma}
                placeholder="Ex: Matemática"
              />

              <Text style={styles.labelInput}>Justificativa para o D.I. (*):</Text>
              <TextInput
                style={[styles.inputModal, styles.inputArea]}
                value={justificativaTurma}
                onChangeText={setJustificativaTurma}
                placeholder="Descreva a razão pedagógica ou demanda para o DI analisar..."
                multiline
              />

              <View style={styles.botoesModal}>
                <Pressable
                  style={styles.btnCancelarModal}
                  onPress={() => setModalTurma(false)}
                >
                  <Text style={styles.textoBtnCancelar}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={styles.btnSalvarModal}
                  onPress={salvarSolicitacaoTurma}
                >
                  <Text style={styles.textoBtnSalvar}>Enviar ao D.I.</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </Modal>
      </ScrollView>
    );
  }

  // TELA INICIAL: LISTA DE ESCOLAS EXISTENTES
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Escolas</Text>
      <Text style={styles.descricao}>
        Selecione uma escola para visualizar todos os detalhes, gerenciar suas turmas, alunos, matriz curricular e ementas.
      </Text>

      <TextInput
        style={styles.inputBusca}
        placeholder="Pesquisar por nome, cidade ou código..."
        value={busca}
        onChangeText={setBusca}
      />

      <Text style={styles.contagem}>
        {escolasFiltradas.length} escola(s) encontrada(s)
      </Text>

      {escolasFiltradas.map((escola) => {
        const turmas = obterTurmasDaEscola(escola.id);

        return (
          <Pressable
            key={escola.id}
            style={styles.cardEscolaItem}
            onPress={() => setEscolaSelecionada(escola)}
          >
            <View style={styles.linhaTopoCard}>
              <Text style={styles.nomeEscolaItem}>{escola.nome?.trim()}</Text>
              <Text style={styles.badgeTurmas}>{turmas.length} turmas</Text>
            </View>

            <View style={styles.linhaInfo}>
              <Ionicons name="location-outline" size={14} color="#64748B" />
              <Text style={styles.infoItem}>
                {escola.cidade || escola.municipio || 'Aracaju'} - {escola.estado || escola.uf || 'SE'}
                {escola.bairro ? ` · ${escola.bairro}` : ''}
              </Text>
            </View>

            <View style={styles.linhaInfo}>
              <Ionicons name="pricetag-outline" size={14} color="#64748B" />
              <Text style={styles.infoItem}>
                Código: {escola.codigo || escola.codigoInep || escola.id}
              </Text>
            </View>

            <View style={styles.divisorCard} />

            <View style={styles.linhaRodapeCard}>
              <Text style={styles.textoAcessar}>Acessar detalhes completos</Text>
              <Ionicons name="chevron-forward" size={18} color="#2457C5" />
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FC',
  },
  conteudo: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  btnVoltar: {
    marginBottom: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linhaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  grupoCaixinhas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  caixinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 10,
    backgroundColor: '#F8FAFC',
  },
  caixinhaMarcada: {
    borderColor: '#2457C5',
    backgroundColor: '#EEF3FF',
  },
  textoCaixinha: {
    fontSize: 13,
    color: '#334155',
  },
  textoCaixinhaMarcada: {
    color: '#1E3A8A',
    fontWeight: '600',
  },
  conteudoModalInterno: {
    paddingBottom: 4,
  },
  btnVoltarTexto: {
    color: '#2457C5',
    fontSize: 16,
    fontWeight: 'bold',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 6,
  },
  descricao: {
    fontSize: 14,
    color: '#555',
    marginBottom: 16,
    lineHeight: 20,
  },
  subtituloSecao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 14,
    marginBottom: 10,
  },
  inputBusca: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D5DCE8',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 14,
  },
  contagem: {
    color: '#64748B',
    fontSize: 13,
    marginBottom: 14,
    fontWeight: '600',
  },
  cardEscolaItem: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E1E6EF',
  },
  linhaTopoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  nomeEscolaItem: {
    flex: 1,
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2457C5',
  },
  badgeTurmas: {
    backgroundColor: '#EFF6FF',
    color: '#1D4ED8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoItem: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 4,
  },
  divisorCard: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  linhaRodapeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textoAcessar: {
    color: '#2457C5',
    fontSize: 14,
    fontWeight: 'bold',
  },
  setaRodape: {
    color: '#2457C5',
    fontSize: 18,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E1E6EF',
  },
  cardDestaque: {
    backgroundColor: '#F8FAFC',
    padding: 18,
    borderRadius: 12,
    marginBottom: 18,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  linhaTituloAcao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  tituloCardDestaque: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  textoAjudaAcao: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  btnEditarCurriculo: {
    backgroundColor: '#2457C5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  btnEditarTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  rotulo: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
    marginTop: 6,
    textTransform: 'uppercase',
  },
  valor: {
    fontSize: 14,
    color: '#1E293B',
    marginBottom: 4,
  },
  divisor: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
  },
  cabecalhoTurmas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  btnNovaTurma: {
    backgroundColor: '#16A34A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnNovaTurmaTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  cardTurma: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cabecalhoCardTurma: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  nomeTurma: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  infoTurma: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  btnEditarTurma: {
    borderWidth: 1,
    borderColor: '#2457C5',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  btnEditarTurmaTexto: {
    color: '#2457C5',
    fontWeight: '600',
    fontSize: 12,
  },
  areaProfessores: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  areaAlunos: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
  },
  rotuloPequeno: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  itemProfessor: {
    fontSize: 13,
    color: '#1E293B',
    marginBottom: 2,
  },
  itemProfessorMudo: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  itemAluno: {
    fontSize: 12,
    color: '#334155',
    marginBottom: 2,
  },
  itemAlunoMudo: {
    fontSize: 12,
    color: '#64748B',
  },
  cardVazio: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textoVazio: {
    color: '#64748B',
    fontSize: 14,
  },
  // ESTILOS MODAL
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  conteudoModal: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    maxHeight: '90%',
  },
  tituloModal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 4,
  },
  subModal: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 14,
  },
  labelInput: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 4,
    marginTop: 6,
  },
  inputModal: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#1E293B',
  },
  inputArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  botoesModal: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 18,
  },
  btnCancelarModal: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#94A3B8',
  },
  textoBtnCancelar: {
    color: '#475569',
    fontWeight: 'bold',
    fontSize: 14,
  },
  btnSalvarModal: {
    backgroundColor: '#2457C5',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  textoBtnSalvar: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
