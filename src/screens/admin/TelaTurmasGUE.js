import { useVisual } from '../../components/common/Preferencias';
import ModalFormulario from '../../components/common/ModalFormulario';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { mostrarAviso } from '../../utils/avisos';
import escolasIniciais from '../../data/escolas.json';
import turmasIniciais from '../../data/turmas.json';
import { carregarTurmas } from '../../utils/turmasStorage';
import { carregarEscolas } from '../../utils/escolasStorage';
import { adicionarPedidoEdicao } from '../../utils/pedidosEdicaoStorage';
import { CampoPesquisa, CampoTexto } from '../../components/common/Campos';
import { CORES, ItemLista } from '../../components/common/Painel';
import VinculosTurma, { Selecao } from '../../components/common/VinculosTurma';
import useDadosAcademicos from '../../utils/useDadosAcademicos';

const TURNOS = ['Manhã', 'Tarde', 'Noite', 'Integral'];

function Opcoes({ opcoes, selecionada, onSelecionar }) {
  const { visual } = useVisual();
  return (
    <View style={visual(styles.opcoes)}>
      {opcoes.map((opcao) => {
        const marcada = opcao.valor === selecionada;
        return (
          <Pressable
            key={opcao.valor}
            accessibilityRole="radio"
            accessibilityState={{ checked: marcada }}
            style={visual([styles.opcao, marcada && styles.opcaoMarcada])}
            onPress={() => onSelecionar(opcao.valor)}
          >
            <Text style={visual([styles.textoOpcao, marcada && styles.textoOpcaoMarcada])} numberOfLines={2}>
              {opcao.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TelaTurmasGUE({ route }) {
  const { visual, cor: corVisual } = useVisual();
  const { alunos, professorTurmas } = useDadosAcademicos();
  const formularioAberto = useRef(null);
  const [alunosIds, setAlunosIds] = useState([]);
  const [vinculos, setVinculos] = useState([]);
  const [serie, setSerie] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [turmas, setTurmas] = useState(turmasIniciais);
  const [escolas, setEscolas] = useState(escolasIniciais);
  const [pesquisa, setPesquisa] = useState('');

  const [modalVisivel, setModalVisivel] = useState(false);
  const [turmaEmEdicao, setTurmaEmEdicao] = useState(null);
  const [escolaId, setEscolaId] = useState('');
  const [nomeTurma, setNomeTurma] = useState('');
  const [sala, setSala] = useState('');
  const [quantidadeAlunos, setQuantidadeAlunos] = useState('');
  const [turno, setTurno] = useState('Manhã');
  const [justificativa, setJustificativa] = useState('');

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      Promise.all([carregarTurmas(), carregarEscolas()])
        .then(([listaTurmas, listaEscolas]) => {
          if (!ativo) return;
          if (Array.isArray(listaTurmas)) setTurmas(listaTurmas);
          if (Array.isArray(listaEscolas)) setEscolas(listaEscolas);
        })
        .catch((erro) => console.warn('Erro ao carregar turmas:', erro.message));
      return () => {
        ativo = false;
      };
    }, [])
  );

  function nomeDaEscola(id) {
    return escolas.find((escola) => escola.id === id)?.nome?.trim() || 'Escola não informada';
  }

  const termo = pesquisa.trim().toLowerCase();
  const turmasFiltradas = turmas.filter((turma) =>
    [turma.turma, turma.id, turma.sala, nomeDaEscola(turma.escolaId)]
      .some((valor) => String(valor ?? '').toLowerCase().includes(termo))
  );

  function abrirFormulario(turma = null) {
    setTurmaEmEdicao(turma);
    setEscolaId(turma?.escolaId || route.params?.escolaId || '');
    setSerie(turma?.serie || '');
    setAlunosIds(alunos.filter((a) => a.turmaId === turma?.id).map((a) => a.id));
    setVinculos(professorTurmas.filter((v) => v.turmaId === turma?.id));
    setNomeTurma(turma?.turma || '');
    setSala(turma?.sala || '');
    setQuantidadeAlunos(turma ? String(turma.alunos ?? '') : '');
    setTurno(turma?.turno || 'Manhã');
    setJustificativa('');
    setModalVisivel(true);
  }

  useEffect(() => {
    if (route.params?.formulario && formularioAberto.current !== route.params.formulario) {
      formularioAberto.current = route.params.formulario;
      abrirFormulario(turmas.find((t) => t.id === route.params.turmaId) || null);
    }
  }, [route.params?.formulario, turmas, alunos, professorTurmas]);

  // Criar ou editar turma gera uma solicitação para o D.I. aprovar.
  async function enviarSolicitacao() {
    if (enviando) return;
    if (!escolaId) {
      mostrarAviso('Atenção', 'Selecione a escola da turma.');
      return;
    }
    if (!nomeTurma.trim() || !sala.trim() || !quantidadeAlunos) {
      mostrarAviso('Atenção', 'Preencha o nome da turma, a sala e a quantidade de alunos.');
      return;
    }
    if (Number(quantidadeAlunos) < alunosIds.length || Number(quantidadeAlunos) <= 0) {
      mostrarAviso('Capacidade inválida', 'A capacidade deve ser positiva e comportar os alunos selecionados.');
      return;
    }
    if (!justificativa.trim()) {
      mostrarAviso('Atenção', 'Informe a justificativa para o D.I.');
      return;
    }

    const ehEdicao = !!turmaEmEdicao;
    const turmaId = turmaEmEdicao?.id || `TUR${Date.now()}`;
    const escola = escolas.find((item) => item.id === escolaId);

    setEnviando(true);
    try {
      await adicionarPedidoEdicao({
        id: `PED-ED-${Date.now()}`,
        tipo: ehEdicao ? 'edicao_turma' : 'criacao_turma',
        acao: ehEdicao ? 'editar_turma' : 'criar_turma',
        escolaId,
        escolaNome: escola?.nome?.trim(),
        turmaId,
        alunosIds,
        vinculosProfessores: vinculos,
        dadosTurma: {
          serie,
          id: turmaId,
          escolaId,
          turma: nomeTurma.trim(),
          sala: sala.trim(),
          alunos: parseInt(quantidadeAlunos, 10) || 0,
          turno,
        },
        motivo: justificativa.trim(),
        status: 'pendente',
        dataCriacao: new Date().toLocaleDateString('pt-BR'),
        parecer: null,
        dataResposta: null,
      });
      setModalVisivel(false);
      mostrarAviso(
        'Solicitação enviada',
        `O pedido de ${ehEdicao ? 'edição' : 'criação'} da turma foi enviado ao D.I. A turma muda depois da aprovação.`
      );
    } catch (erro) {
      mostrarAviso('Erro', erro.message || 'Não foi possível enviar a solicitação.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={visual(styles.tela)}>
      <ScrollView contentContainerStyle={visual(styles.conteudo)}>
        <View style={visual(styles.indicadores)}>
          <View style={visual(styles.indicador)}>
            <Text style={visual(styles.numero)}>{turmas.length}</Text>
            <Text style={visual(styles.rotulo)}>Turmas</Text>
          </View>
          <View style={visual(styles.indicador)}>
            <Text style={visual(styles.numero)}>{escolas.length}</Text>
            <Text style={visual(styles.rotulo)}>Escolas</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          style={visual(({ pressed }) => [styles.botaoPrincipal, pressed && styles.pressionado])}
          onPress={() => abrirFormulario(null)}
        >
          <Ionicons name="add" size={20} color={corVisual("#FFFFFF")} />
          <Text style={visual(styles.textoBotaoPrincipal)}>Solicitar nova turma</Text>
        </Pressable>

        <CampoPesquisa
          value={pesquisa}
          onChangeText={setPesquisa}
          placeholder="Pesquisar por turma, escola ou sala..."
        />

        <Text style={visual(styles.resultados)}>
          {turmasFiltradas.length} turma(s) · toque para solicitar edição
        </Text>

        {turmasFiltradas.length === 0 ? (
          <Text style={visual(styles.vazio)}>Nenhuma turma encontrada.</Text>
        ) : (
          turmasFiltradas.map((turma) => (
            <ItemLista
              key={turma.id}
              icone="people-outline"
              titulo={`${turma.turma} · ${nomeDaEscola(turma.escolaId)}`}
              detalhe={`${turma.sala} · ${turma.alunos} alunos${turma.turno ? ` · ${turma.turno}` : ''}`}
              onPress={() => abrirFormulario(turma)}
            />
          ))
        )}
      </ScrollView>

      <ModalFormulario visible={modalVisivel} titulo={turmaEmEdicao ? 'Solicitar edição da turma' : 'Solicitar nova turma'} onFechar={() => setModalVisivel(false)}>
            <Text style={visual(styles.subtituloModal)}>A solicitação vai para o D.I. aprovar ou negar.</Text>

            <Text style={visual(styles.rotuloCampo)}>
              Escola <Text style={visual(styles.obrigatorio)}>*</Text>
            </Text>
            {turmaEmEdicao ? (
              <Text style={visual(styles.escolaFixa)}>{nomeDaEscola(escolaId)}</Text>
            ) : (
              <Selecao rotulo="Escola da turma" opcoes={escolas.map((escola) => ({ valor: escola.id, rotulo: escola.nome?.trim() }))} value={escolaId} onChange={setEscolaId} />
            )}

            <Selecao rotulo="Série" value={serie} onChange={setSerie} opcoes={['1º Ano', '2º Ano', '3º Ano', '4º Ano', '5º Ano', '6º Ano', '7º Ano', '8º Ano', '9º Ano', '1ª série do Ensino Médio', '2ª série do Ensino Médio', '3ª série do Ensino Médio', 'EJA'].map((s) => ({ valor: s, rotulo: s }))} />
            <CampoTexto rotulo="Nome da turma" obrigatorio placeholder="Ex.: 7º Ano A" value={nomeTurma} onChangeText={setNomeTurma} />
            <View style={visual(styles.linha)}>
              <CampoTexto style={visual(styles.metade)} rotulo="Sala" obrigatorio placeholder="Ex.: Sala 10" value={sala} onChangeText={setSala} />
              <CampoTexto style={visual(styles.metade)} rotulo="Alunos" obrigatorio mascara="numero" placeholder="Ex.: 30" value={quantidadeAlunos} onChangeText={setQuantidadeAlunos} />
            </View>

            <Text style={visual(styles.rotuloCampo)}>Turno</Text>
            <Opcoes
              opcoes={TURNOS.map((t) => ({ valor: t, rotulo: t }))}
              selecionada={turno}
              onSelecionar={setTurno}
            />

            <VinculosTurma alunos={alunos} alunosIds={alunosIds} setAlunosIds={setAlunosIds} vinculos={vinculos} setVinculos={setVinculos} />
            <CampoTexto
              rotulo="Justificativa para o D.I."
              obrigatorio
              multiline
              placeholder="Explique a necessidade da turma..."
              value={justificativa}
              onChangeText={setJustificativa}
            />

            <View style={visual(styles.botoesModal)}>
              <Pressable style={visual(styles.botaoCancelar)} onPress={() => setModalVisivel(false)}>
                <Text style={visual(styles.textoCancelar)}>Cancelar</Text>
              </Pressable>
              <Pressable style={visual(styles.botaoEnviar)} disabled={enviando} onPress={enviarSolicitacao}>
                <Text style={visual(styles.textoEnviar)}>Enviar ao D.I.</Text>
              </Pressable>
            </View>
      </ModalFormulario>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: 16,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  indicadores: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  indicador: {
    flex: 1,
    backgroundColor: CORES.cartao,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CORES.borda,
    padding: 14,
  },
  numero: {
    color: CORES.primaria,
    fontSize: 26,
    fontWeight: '800',
  },
  rotulo: {
    color: CORES.textoSecundario,
    fontSize: 13.5,
  },
  botaoPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: CORES.primaria,
    borderRadius: 12,
    minHeight: 50,
    marginBottom: 14,
  },
  textoBotaoPrincipal: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  pressionado: {
    opacity: 0.85,
  },
  resultados: {
    color: CORES.textoSecundario,
    fontSize: 13,
    marginBottom: 10,
  },
  vazio: {
    color: CORES.textoSecundario,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    maxHeight: '92%',
  },
  modalConteudo: {
    padding: 18,
    paddingBottom: 28,
  },
  tituloModal: {
    color: CORES.texto,
    fontSize: 19,
    fontWeight: '700',
  },
  subtituloModal: {
    color: CORES.textoSecundario,
    fontSize: 13.5,
    marginTop: 4,
    marginBottom: 16,
  },
  rotuloCampo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  obrigatorio: {
    color: CORES.erro,
  },
  escolaFixa: {
    color: CORES.texto,
    fontSize: 15,
    marginBottom: 14,
  },
  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  opcao: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    maxWidth: '100%',
  },
  opcaoMarcada: {
    borderColor: CORES.primaria,
    backgroundColor: CORES.primariaClara,
  },
  textoOpcao: {
    color: '#334155',
    fontSize: 14,
  },
  textoOpcaoMarcada: {
    color: CORES.primaria,
    fontWeight: '700',
  },
  linha: {
    flexDirection: 'row',
    gap: 10,
  },
  metade: {
    flex: 1,
  },
  botoesModal: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  botaoCancelar: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoCancelar: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '700',
  },
  botaoEnviar: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoEnviar: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
