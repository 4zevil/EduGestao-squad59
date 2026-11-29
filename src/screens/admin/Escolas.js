import { useVisual } from '../../components/common/Preferencias';
import DetalhesRecolhiveis from '../../components/common/DetalhesRecolhiveis';
import ModalFormulario from '../../components/common/ModalFormulario';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { CampoPesquisa, CampoTexto } from '../../components/common/Campos';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { mostrarAviso } from '../../utils/avisos';

import escolasIniciais from '../../data/escolas.json';
import turmasIniciais from '../../data/turmas.json';
import useDadosAcademicos from '../../utils/useDadosAcademicos';
import disciplinasData from '../../data/disciplinas.json';


import professoresData from '../../data/professores.json';

import { adicionarPedidoEdicao } from '../../utils/pedidosEdicaoStorage';
import { carregarEscolas } from '../../utils/escolasStorage';
import { carregarTurmas } from '../../utils/turmasStorage';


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
  const { visual, cor: corVisual } = useVisual();
  return (
    <View style={visual(styles.grupoCaixinhas)}>
      {opcoes.map((opcao) => {
        const marcada = selecionadas.includes(opcao);
        return (
          <Pressable
            key={opcao}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: marcada }}
            style={visual([styles.caixinha, marcada && styles.caixinhaMarcada])}
            onPress={() => onAlternar(opcao)}
          >
            <Ionicons
              name={marcada ? 'checkbox' : 'square-outline'}
              size={18}
              color={corVisual(marcada ? '#2457C5' : '#94A3B8')}
            />
            <Text style={visual([styles.textoCaixinha, marcada && styles.textoCaixinhaMarcada])}>
              {opcao}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function EscolasScreen({ navigation }) {
  const { visual, cor: corVisual } = useVisual();
  const { alunos: alunosData, professorTurmas: professorTurmasData } = useDadosAcademicos();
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

  // Busca escolas e turmas no servidor sempre que a tela recebe o foco.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      Promise.all([carregarEscolas(), carregarTurmas()])
        .then(([listaEscolas, listaTurmas]) => {
          if (!ativo) return;
          if (Array.isArray(listaEscolas)) {
            setEscolas(listaEscolas);
            setEscolaSelecionada(atual => atual
              ? listaEscolas.find(escola => escola.id === atual.id) || null
              : null);
          }
          if (Array.isArray(listaTurmas)) setTurmasData(listaTurmas);
        })
        .catch((erro) => console.warn('Erro ao carregar escolas:', erro.message));
      return () => {
        ativo = false;
      };
    }, [])
  );

  // Com uma escola aberta, a seta do cabeçalho volta para a lista de escolas.
  useEffect(() => {
    navigation.setOptions({ title: escolaSelecionada ? 'Escola' : 'Escolas' });
    if (!escolaSelecionada) return undefined;
    return navigation.addListener('beforeRemove', (evento) => {
      evento.preventDefault();
      setEscolaSelecionada(null);
    });
  }, [escolaSelecionada, navigation]);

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
    setEditSeries(esc.seriesOfertadas ? [esc.seriesOfertadas] : []);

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
    navigation.navigate('TurmasAdministrativas', {
      escolaId: escolaSelecionada.id,
      turmaId: turma?.id,
      formulario: Date.now(),
    });
  }

  // TELA DE DETALHES COMPLETOS DA ESCOLA
  if (escolaSelecionada) {
    const turmasDaEscola = obterTurmasDaEscola(escolaSelecionada.id);

    return (
      <ScrollView style={visual(styles.container)} contentContainerStyle={visual(styles.conteudo)}>

        <Text style={visual(styles.titulo)}>{escolaSelecionada.nome?.trim()}</Text>
        <DetalhesRecolhiveis titulo="Dados cadastrais da escola">

        {/* Card com todos os dados da escola */}
        <View style={visual(styles.card)}>
          <Text style={visual(styles.rotulo)}>Código da Escola:</Text>
          <Text style={visual(styles.valor)}>{escolaSelecionada.codigo || 'Não informado'}</Text>

          {escolaSelecionada.codigoInep ? (
            <>
              <Text style={visual(styles.rotulo)}>Código INEP:</Text>
              <Text style={visual(styles.valor)}>{escolaSelecionada.codigoInep}</Text>
            </>
          ) : null}

          <Text style={visual(styles.rotulo)}>Endereço:</Text>
          <Text style={visual(styles.valor)}>{escolaSelecionada.endereco || 'Não informado'}</Text>

          <Text style={visual(styles.rotulo)}>Município / UF:</Text>
          <Text style={visual(styles.valor)}>
            {escolaSelecionada.cidade || escolaSelecionada.municipio || 'Aracaju'} -{' '}
            {escolaSelecionada.estado || escolaSelecionada.uf || 'SE'}
          </Text>

          {escolaSelecionada.bairro ? (
            <>
              <Text style={visual(styles.rotulo)}>Bairro:</Text>
              <Text style={visual(styles.valor)}>{escolaSelecionada.bairro}</Text>
            </>
          ) : null}

          {escolaSelecionada.cep ? (
            <>
              <Text style={visual(styles.rotulo)}>CEP:</Text>
              <Text style={visual(styles.valor)}>{escolaSelecionada.cep}</Text>
            </>
          ) : null}

          {escolaSelecionada.rede ? (
            <>
              <Text style={visual(styles.rotulo)}>Rede:</Text>
              <Text style={visual(styles.valor)}>{escolaSelecionada.rede}</Text>
            </>
          ) : null}

          {escolaSelecionada.diretoriaRegional ? (
            <>
              <Text style={visual(styles.rotulo)}>Diretoria Regional:</Text>
              <Text style={visual(styles.valor)}>{escolaSelecionada.diretoriaRegional}</Text>
            </>
          ) : null}
        </View>

        </DetalhesRecolhiveis>
        {/* Informações Curriculares e Pedagógicas (Editáveis via solicitação ao DI) */}
        <View style={visual(styles.cardDestaque)}>
          <View style={visual(styles.linhaTituloAcao)}>
            <Text style={visual(styles.tituloCardDestaque)}>Matriz Curricular & Séries</Text>
            <Pressable
              style={visual(styles.btnEditarCurriculo)}
              onPress={() => abrirEdicaoEscola(escolaSelecionada)}
            >
              <Ionicons name="create-outline" size={15} color={corVisual("#fff")} />
              <Text style={visual(styles.btnEditarTexto)}>Solicitar Edição</Text>
            </Pressable>
          </View>
          <Text style={visual(styles.textoAjudaAcao)}>
            (Alterações em séries, matérias e ementas geram solicitação para aprovação do D.I.)
          </Text>

          <View style={visual(styles.divisor)} />

          <Text style={visual(styles.rotulo)}>Séries Atendidas:</Text>
          <Text style={visual(styles.valor)}>
            {escolaSelecionada.seriesOfertadas || 'Ensino Fundamental II (6º ao 9º) e Ensino Médio'}
          </Text>

          <Text style={visual(styles.rotulo)}>Matérias Ofertadas:</Text>
          <Text style={visual(styles.valor)}>
            {escolaSelecionada.materiasOfertadas ||
              disciplinasData.map((d) => d.nome).join(' · ')}
          </Text>

          <Text style={visual(styles.rotulo)}>Ementas Vigentes:</Text>
          <Text style={visual(styles.valor)}>
            {escolaSelecionada.ementas ||
              escolaSelecionada.ementasCadastradas ||
              'Matemática, História, Geografia (Conforme BNCC e D.I.)'}
          </Text>
        </View>

        {/* Seção de Turmas e Alunos */}
        <View style={visual(styles.cabecalhoTurmas)}>
          <Text style={visual(styles.subtituloSecao)}>Turmas da Escola ({turmasDaEscola.length})</Text>
          <Pressable style={visual(styles.btnNovaTurma)} onPress={() => abrirModalTurma(null)}>
            <Text style={visual(styles.btnNovaTurmaTexto)}>+ Criar Turma</Text>
          </Pressable>
        </View>

        {turmasDaEscola.length === 0 ? (
          <View style={visual(styles.cardVazio)}>
            <Text style={visual(styles.textoVazio)}>Nenhuma turma cadastrada nesta escola.</Text>
          </View>
        ) : (
          turmasDaEscola.map((turma) => {
            const alunos = obterAlunosDaTurma(turma.id);
            const vinculos = obterProfessoresEMaterias(turma.id);

            return (
              <View key={turma.id} style={visual(styles.cardTurma)}>
                <View style={visual(styles.cabecalhoCardTurma)}>
                  <View>
                    <Text style={visual(styles.nomeTurma)}>{turma.turma || turma.nome}</Text>
                    <Text style={visual(styles.infoTurma)}>
                      Sala: {turma.sala || 'N/A'} · Total de alunos: {turma.alunos || alunos.length}
                    </Text>
                  </View>
                  <Pressable
                    style={visual(styles.btnEditarTurma)}
                    onPress={() => abrirModalTurma(turma)}
                  >
                    <Text style={visual(styles.btnEditarTurmaTexto)}>Editar</Text>
                  </Pressable>
                </View>

                {/* Vínculo de Professores e Disciplinas */}
                <DetalhesRecolhiveis titulo={`Professores e disciplinas (${vinculos.length})`}>
                <View style={visual(styles.areaProfessores)}>
                  <Text style={visual(styles.rotuloPequeno)}>Professores / Disciplinas:</Text>
                  {vinculos.length > 0 ? (
                    vinculos.map((v, i) => (
                      <Text key={i} style={visual(styles.itemProfessor)}>
                        • {v.disciplina}: {v.professor} ({v.aulasSemanais} aulas/sem)
                      </Text>
                    ))
                  ) : (
                    <Text style={visual(styles.itemProfessorMudo)}>Sem professores vinculados</Text>
                  )}
                </View>

                </DetalhesRecolhiveis>
                {/* Lista de Alunos da Turma */}
                <DetalhesRecolhiveis titulo={`Alunos matriculados (${alunos.length})`}>
                <View style={visual(styles.areaAlunos)}>
                  <Text style={visual(styles.rotuloPequeno)}>
                    Alunos Matriculados ({alunos.length > 0 ? alunos.length : 'Amostra'}):
                  </Text>
                  {alunos.length > 0 ? (
                    alunos.map((aluno) => (
                      <Text key={aluno.id} style={visual(styles.itemAluno)}>
                        {aluno.nome} (Cód: {aluno.codigo})
                      </Text>
                    ))
                  ) : (
                    <Text style={visual(styles.itemAlunoMudo)}>
                      Matrículas ativas no sistema G.U.E ({turma.alunos || 0} alunos registrados).
                    </Text>
                  )}
                </View>
                </DetalhesRecolhiveis>
              </View>
            );
          })
        )}

        {/* MODAL DE EDIÇÃO DE SÉRIES, MATÉRIAS E EMENTAS */}
        <ModalFormulario visible={modalEditarEscola} titulo={'Alteração curricular'} onFechar={() => setModalEditarEscola(false)}>
              <Text style={visual(styles.subModal)}>
                As alterações passarão por análise e aprovação do D.I.
              </Text>

              <Text style={visual(styles.labelInput)}>Séries ofertadas (*):</Text>
              <Caixinhas
                opcoes={[...new Set([...SERIES_OPCOES, ...editSeries])]}
                selecionadas={editSeries}
                onAlternar={(item) => alternarItem(editSeries, setEditSeries, item)}
              />

              <Text style={visual(styles.labelInput)}>Matérias / Disciplinas ofertadas (*):</Text>
              <Caixinhas
                opcoes={opcoesMaterias}
                selecionadas={editMaterias}
                onAlternar={(item) => alternarItem(editMaterias, setEditMaterias, item)}
              />

              <CampoTexto
                rotulo="Ementas e Cargas Horárias (opcional)"
                value={editEmentas}
                onChangeText={setEditEmentas}
                placeholder="Descreva ementas ou matriz pretendida..."
                multiline
              />

              <CampoTexto
                rotulo="Justificativa para o D.I."
                obrigatorio
                value={editJustificativaEscola}
                onChangeText={setEditJustificativaEscola}
                placeholder="Motivo da alteração das séries, matérias ou ementas..."
                multiline
              />

              <View style={visual(styles.botoesModal)}>
                <Pressable
                  style={visual(styles.btnCancelarModal)}
                  onPress={() => setModalEditarEscola(false)}
                >
                  <Text style={visual(styles.textoBtnCancelar)}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={visual(styles.btnSalvarModal)}
                  onPress={enviarSolicitacaoEscola}
                >
                  <Text style={visual(styles.textoBtnSalvar)}>Enviar ao D.I.</Text>
                </Pressable>
              </View>
      </ModalFormulario>


      </ScrollView>
    );
  }

  // TELA INICIAL: LISTA DE ESCOLAS EXISTENTES
  return (
    <ScrollView style={visual(styles.container)} contentContainerStyle={visual(styles.conteudo)}>
      <CampoPesquisa value={busca} onChangeText={setBusca} placeholder="Pesquisar por nome, cidade ou código..." style={visual({ marginBottom: 14 })} />

      <Text style={visual(styles.contagem)}>
        {escolasFiltradas.length} escola(s) encontrada(s)
      </Text>

      {escolasFiltradas.map((escola) => {
        const turmas = obterTurmasDaEscola(escola.id);

        return (
          <Pressable
            key={escola.id}
            style={visual(styles.cardEscolaItem)}
            onPress={() => setEscolaSelecionada(escola)}
          >
            <View style={visual(styles.linhaTopoCard)}>
              <Text style={visual(styles.nomeEscolaItem)}>{escola.nome?.trim()}</Text>
              <Text style={visual(styles.badgeTurmas)}>{turmas.length} turmas</Text>
            </View>

            <View style={visual(styles.linhaInfo)}>
              <Ionicons name="location-outline" size={14} color={corVisual("#64748B")} />
              <Text style={visual(styles.infoItem)}>
                {escola.cidade || escola.municipio || 'Aracaju'} - {escola.estado || escola.uf || 'SE'}
                {escola.bairro ? ` · ${escola.bairro}` : ''}
              </Text>
            </View>

            <View style={visual(styles.linhaInfo)}>
              <Ionicons name="pricetag-outline" size={14} color={corVisual("#64748B")} />
              <Text style={visual(styles.infoItem)}>
                Código: {escola.codigo || escola.codigoInep || escola.id}
              </Text>
            </View>

            <View style={visual(styles.divisorCard)} />

            <View style={visual(styles.linhaRodapeCard)}>
              <Text style={visual(styles.textoAcessar)}>Acessar detalhes completos</Text>
              <Ionicons name="chevron-forward" size={18} color={corVisual("#2457C5")} />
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
    backgroundColor: '#F4F7FC',
  },
  conteudo: {
    width: '100%',
    maxWidth: 780,
    alignSelf: 'center',
    padding: 16,
    paddingTop: 16,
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
    maxWidth: '100%',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    minHeight: 44,
    paddingVertical: 7,
    paddingHorizontal: 10,
    backgroundColor: '#F8FAFC',
  },
  caixinhaMarcada: {
    borderColor: '#2457C5',
    backgroundColor: '#EEF3FF',
  },
  textoCaixinha: {
    flexShrink: 1,
    fontSize: 14,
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
