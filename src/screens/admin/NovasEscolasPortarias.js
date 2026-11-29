import { useVisual } from '../../components/common/Preferencias';
import ModalFormulario from '../../components/common/ModalFormulario';
import React, { useState, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CampoPesquisa, CampoTexto } from '../../components/common/Campos';
import { mostrarAviso } from '../../utils/avisos';
import DetalhesRecolhiveis from '../../components/common/DetalhesRecolhiveis';

import pedidosEscolasData from '../../data/pedidosEscolasDI.json';
import escolasData from '../../data/escolas.json';
import { carregarPedidosDI, salvarPedidosDI } from '../../utils/pedidosEscolasDIStorage';

export default function NovasEscolasPortarias({ navigation }) {
  const { visual } = useVisual();
  const [pedidos, setPedidos] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todas');
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  // Modal para Elaborar / Criar o Projeto de Escola baseado na Portaria
  const [modalProjeto, setModalProjeto] = useState(false);
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);

  // Formulário de Criação do Projeto de Escola
  const [tituloProjeto, setTituloProjeto] = useState('');
  const [nomeEscola, setNomeEscola] = useState('');
  const [municipio, setMunicipio] = useState('Aracaju');
  const [bairro, setBairro] = useState('');
  const [seriesOfertadas, setSeriesOfertadas] = useState('Ensino Fundamental (6º ao 9º Ano)');
  const [professoresMateria, setProfessoresMateria] = useState('Matemática, Língua Portuguesa, História, Geografia');
  const [resumoJustificativa, setResumoJustificativa] = useState('');

  // Lista dinâmica de turmas e salas planejadas para a nova escola
  const [turmasPlanejadas, setTurmasPlanejadas] = useState([
    { id: '1', nome: '6º Ano A', sala: 'Sala 01', alunos: '35', turno: 'Manhã' },
    { id: '2', nome: '7º Ano A', sala: 'Sala 02', alunos: '35', turno: 'Manhã' },
  ]);

  async function carregar() {
    try {
      setCarregando(true);
      const lista = await carregarPedidosDI(pedidosEscolasData);
      setPedidos(Array.isArray(lista) ? lista : pedidosEscolasData);
    } catch (e) {
      console.warn('Erro ao carregar portarias do DI:', e.message);
      setPedidos(pedidosEscolasData);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
    const unsub = navigation.addListener('focus', carregar);
    return unsub;
  }, [navigation]);

  function obterEscola(escolaId) {
    return (escolasData || []).find((e) => e.id === escolaId) || {
      nome: 'Nova Unidade Escolar',
      municipio: 'Aracaju',
      uf: 'SE',
    };
  }

  function obterNomeEscola(pedido) {
    if (!pedido) return 'Nova Escola Estadual';
    if (pedido.escolaNome) return pedido.escolaNome;
    if (pedido.dados?.escolaNome) return pedido.dados.escolaNome;
    if (pedido.dados?.nomeEscola) return pedido.dados.nomeEscola;
    const esc = (escolasData || []).find((e) => e.id === pedido.escolaId);
    return esc?.nome || 'Nova Escola Estadual';
  }

  function obterMunicipioEscola(pedido) {
    if (!pedido) return 'Aracaju';
    if (pedido.dados?.municipio) return pedido.dados.municipio;
    if (pedido.municipio) return pedido.municipio;
    const esc = (escolasData || []).find((e) => e.id === pedido.escolaId);
    return esc?.municipio || 'Aracaju';
  }

  function obterBairroEscola(pedido) {
    if (!pedido) return 'Centro';
    if (pedido.dados?.bairro) return pedido.dados.bairro;
    const esc = (escolasData || []).find((e) => e.id === pedido.escolaId);
    return esc?.bairro || 'Centro';
  }

  function obterTextoPortaria(pedido) {
    if (!pedido) return 'Portaria de criação e solicitação de projeto escolar.';
    return (
      pedido.portaria?.documento ||
      pedido.portaria?.texto ||
      pedido.motivo ||
      'Portaria de criação e solicitação de projeto escolar e planejamento de turmas.'
    );
  }

  // Manipulação de turmas múltiplas
  function adicionarTurma() {
    const novoNumero = turmasPlanejadas.length + 1;
    setTurmasPlanejadas([
      ...turmasPlanejadas,
      {
        id: String(Date.now()),
        nome: `${novoNumero}º Ano A`,
        sala: `Sala 0${novoNumero}`,
        alunos: '35',
        turno: 'Manhã',
      },
    ]);
  }

  function removerTurma(index) {
    if (turmasPlanejadas.length <= 1) {
      mostrarAviso('Atenção', 'A escola precisa de pelo menos uma turma planejada.');
      return;
    }
    setTurmasPlanejadas(turmasPlanejadas.filter((_, i) => i !== index));
  }

  function atualizarTurma(index, campo, valor) {
    const novas = [...turmasPlanejadas];
    novas[index] = { ...novas[index], [campo]: valor };
    setTurmasPlanejadas(novas);
  }

  // Abre o modal para o GUE desenhar a escola / turmas baseado na portaria
  function abrirElaboracaoProjeto(pedido) {
    const nomeEsc = obterNomeEscola(pedido);
    const munEsc = obterMunicipioEscola(pedido);
    const bairroEsc = obterBairroEscola(pedido);
    const numPort = pedido.portaria?.numero || pedido.numeroPortaria || pedido.id;

    const detalhes = pedido.projeto?.detalhes || pedido.dados || {};
    setPedidoSelecionado(pedido);
    setTituloProjeto(pedido.projeto?.titulo || `Projeto de Criação de Escola - Portaria ${numPort}`);
    setNomeEscola(nomeEsc);
    setMunicipio(munEsc);
    setBairro(bairroEsc);
    setSeriesOfertadas(detalhes.series || 'Ensino Fundamental II (6º ao 9º ano)');
    setProfessoresMateria(detalhes.disciplinas || 'Matemática, Língua Portuguesa, História, Geografia');
    setResumoJustificativa(
      pedido.projeto?.resumo || `Atendimento aos termos da Portaria ${numPort}. Planejamento estrutural de salas, abertura de múltiplas turmas e corpo docente para submissão e homologação pela Diretoria de Inspeção (D.I.).`
    );
    setTurmasPlanejadas(detalhes.turmas?.length ? detalhes.turmas.map((t) => ({ ...t, alunos: String(t.alunos ?? '') })) : [
      { id: '1', nome: '6º Ano A', sala: 'Sala 01', alunos: '35', turno: 'Manhã' },
      { id: '2', nome: '7º Ano A', sala: 'Sala 02', alunos: '35', turno: 'Manhã' },
      { id: '3', nome: '8º Ano A', sala: 'Sala 03', alunos: '30', turno: 'Tarde' },
    ]);
    setModalProjeto(true);
  }

  // Envia o projeto elaborado de volta ao DI para análise e decisão final (Aprovar/Negar)
  async function enviarProjetoAoDI() {
    if (enviando) return;
    if (!tituloProjeto.trim() || !nomeEscola.trim() || !resumoJustificativa.trim()) {
      mostrarAviso('Atenção', 'Preencha o título do projeto, o nome da escola e o resumo/justificativa.');
      return;
    }

    const turmasValidas = turmasPlanejadas.filter((t) => t.nome && t.nome.trim());
    if (turmasValidas.length !== turmasPlanejadas.length || turmasValidas.length === 0 || turmasValidas.some((t) => !t.sala?.trim() || !t.turno?.trim() || !Number.isInteger(Number(t.alunos)) || Number(t.alunos) <= 0)) {
      mostrarAviso('Atenção', 'Configure ao menos uma turma válida com sala e capacidade.');
      return;
    }

    setEnviando(true);
    try {
      const hoje = new Date().toISOString().split('T')[0];
      const totalAlunos = turmasValidas.reduce(
        (acc, t) => acc + (parseInt(t.alunos, 10) || 0),
        0
      );

      const dataHojeBr = new Date().toLocaleDateString('pt-BR');
      const pedidoAtualizado = {
        ...pedidoSelecionado,
        id: pedidoSelecionado.id,
        tipo: 'projeto_nova_escola',
        portariaId: pedidoSelecionado.portariaId || pedidoSelecionado.id,
        numeroPortaria: pedidoSelecionado.portaria?.numero || pedidoSelecionado.numeroPortaria || 'DI-101/2026',
        escolaId: pedidoSelecionado.escolaId,
        escolaNome: nomeEscola.trim(),
        dados: {
          titulo: tituloProjeto.trim(),
          municipio,
          bairro,
          series: seriesOfertadas,
          turmas: turmasValidas,
          totalTurmas: turmasValidas.length,
          totalAlunos,
          disciplinas: professoresMateria,
        },
        motivo: resumoJustificativa.trim(),
        status: 'pendente',
        dataCriacao: dataHojeBr,
        atualizadoEm: hoje,
        portaria: pedidoSelecionado.portaria || {
          numero: pedidoSelecionado.numeroPortaria || 'DI-101/2026',
          data: hoje,
          texto: pedidoSelecionado.motivo || 'Portaria de solicitação de projeto escolar.',
        },
        projeto: {
          titulo: tituloProjeto.trim(),
          enviadoEm: hoje,
          resumo: resumoJustificativa.trim(),
          totalTurmas: turmasValidas.length,
          totalCapacidade: totalAlunos,
          detalhes: {
            nomeEscola: nomeEscola.trim(),
            municipio,
            bairro,
            series: seriesOfertadas,
            turmas: turmasValidas,
            disciplinas: professoresMateria,
          },
        },
        parecer: null,
      };

      const listaAtual = await carregarPedidosDI(pedidosEscolasData);
      const atualizados = listaAtual.map((p) => {
        if (p.id === pedidoSelecionado.id) {
          return pedidoAtualizado;
        }
        return p;
      });

      await salvarPedidosDI(atualizados);
      setPedidos(atualizados);

      setModalProjeto(false);

      mostrarAviso(
        'Projeto de Escola Enviado!',
        `O projeto da nova escola com ${turmasValidas.length} turmas planejadas (${totalAlunos} vagas) foi estruturado e encaminhado de volta à Diretoria de Inspeção (D.I.). Ele agora aguarda o parecer do D.I. para ser aprovado ou negado!`
      );
    } catch (e) {
      mostrarAviso('Erro ao enviar projeto', e.message || 'Falha ao registrar.');
    } finally {
      setEnviando(false);
    }
  }

  function corStatus(st) {
    if (st === 'aprovado') return '#15803D';
    if (st === 'negado') return '#DC2626';
    if (st === 'pendente') return '#D97706';
    return '#2457C5';
  }

  function rotuloStatus(st) {
    if (st === 'aprovado') return 'Aprovado pelo D.I.';
    if (st === 'negado') return 'Negado pelo D.I.';
    if (st === 'pendente') return 'Projeto em Análise no D.I.';
    return 'Portaria Disponível (Aguardando Projeto)';
  }

  const pedidosFiltrados = pedidos.filter((p) => {
    if (filtro !== 'todas' && p.status !== filtro) return false;
    const nome = obterNomeEscola(p).toLowerCase();
    const mun = obterMunicipioEscola(p).toLowerCase();
    const num = (p.portaria?.numero || p.numeroPortaria || p.id || '').toLowerCase();
    const texto = obterTextoPortaria(p).toLowerCase();
    const termo = busca.toLowerCase().trim();
    if (!termo) return true;
    return (
      nome.includes(termo) ||
      mun.includes(termo) ||
      num.includes(termo) ||
      texto.includes(termo) ||
      (p.projeto?.titulo && p.projeto.titulo.toLowerCase().includes(termo))
    );
  });

  return (
    <ScrollView style={visual(styles.container)} contentContainerStyle={visual(styles.conteudo)}>

      <Text style={visual(styles.descricao)}>
        Portarias do D.I. para criar novas escolas. Elabore o projeto e envie para aprovação.
      </Text>

      {/* Chips de filtro */}
      <View style={visual(styles.linhaFiltros)}>
        {[
          { id: 'todas', rotulo: 'Todas' },
          { id: 'nova', rotulo: 'Novas Portarias' },
          { id: 'pendente', rotulo: 'Em Análise (D.I.)' },
          { id: 'aprovado', rotulo: 'Aprovadas' },
          { id: 'negado', rotulo: 'Negadas' },
        ].map((f) => (
          <Pressable
            key={f.id}
            style={visual([styles.chipFiltro, filtro === f.id && styles.chipFiltroAtivo])}
            onPress={() => setFiltro(f.id)}
          >
            <Text style={visual([styles.chipTexto, filtro === f.id && styles.chipTextoAtivo])}>
              {f.rotulo}
            </Text>
          </Pressable>
        ))}
      </View>

      <CampoPesquisa value={busca} onChangeText={setBusca} placeholder="Pesquisar por escola, portaria ou projeto..." style={visual({ marginBottom: 10 })} />

      <Text style={visual(styles.contagem)}>{pedidosFiltrados.length} portaria(s) encontrada(s)</Text>

      {carregando ? (
        <Text style={visual(styles.vazio)}>Carregando portarias...</Text>
      ) : (
        pedidosFiltrados.map((item) => {
          const nomeEsc = obterNomeEscola(item);
          const munEsc = obterMunicipioEscola(item);
          const bairroEsc = obterBairroEscola(item);
          const textoPortaria = obterTextoPortaria(item);
          const precisaElaborar = item.status === 'nova' || !item.projeto || item.status === 'negado';

          return (
            <View key={item.id} style={visual(styles.card)}>
              <View style={visual(styles.cabecalhoCard)}>
                <Text style={visual(styles.numeroPortaria)}>
                  {item.portaria?.numero || item.numeroPortaria || item.id}
                </Text>
                <View
                  style={visual([
                    styles.badge,
                    { borderColor: corStatus(item.status), backgroundColor: '#F8FAFC' },
                  ])}
                >
                  <Text style={visual([styles.badgeTexto, { color: corStatus(item.status) }])}>
                    {rotuloStatus(item.status)}
                  </Text>
                </View>
              </View>

              <Text style={visual(styles.nomeEscola)}>{nomeEsc}</Text>
              <Text style={visual(styles.local)}>
                {munEsc}/SE {bairroEsc ? `· ${bairroEsc}` : ''}
              </Text>

              <View style={visual(styles.divisor)} />

              <DetalhesRecolhiveis titulo="Ler portaria completa">
              <View style={visual(styles.boxDocumentoPortaria)}>
                <Text style={visual(styles.textoPortaria)} selectable>
                  {textoPortaria}
                </Text>
              </View>
              </DetalhesRecolhiveis>

              {/* Projeto Escolar Criado pelo GUE com Múltiplas Turmas */}
              {item.projeto ? (
                <DetalhesRecolhiveis titulo="Ver projeto e turmas">
                <View style={visual(styles.boxProjeto)}>
                  <Text style={visual(styles.rotuloProjeto)}>Projeto Elaborado pelo G.U.E:</Text>
                  <Text style={visual(styles.tituloProjeto)}>{item.projeto.titulo}</Text>
                  <Text style={visual(styles.resumoProjeto)}>{item.projeto.resumo}</Text>

                  {item.projeto.detalhes?.turmas ? (
                    <View style={visual(styles.areaResumoTurmas)}>
                      <Text style={visual(styles.rotuloTurmasResumo)}>
                        Turmas e Salas Propostas ({item.projeto.detalhes.turmas.length}):
                      </Text>
                      {item.projeto.detalhes.turmas.map((t, idx) => (
                        <Text key={idx} style={visual(styles.itemTurmaResumo)}>
                          • {t.nome} — {t.sala} ({t.alunos} alunos · {t.turno})
                        </Text>
                      ))}
                    </View>
                  ) : null}

                  <Text style={visual(styles.dataProjeto)}>Enviado em: {item.projeto.enviadoEm}</Text>
                </View>
                </DetalhesRecolhiveis>
              ) : null}

              {/* Parecer do DI (se houver) */}
              {item.parecer ? (
                <View
                  style={visual([
                    styles.boxParecer,
                    {
                      backgroundColor: item.status === 'aprovado' ? '#F0FDF4' : '#FEF2F2',
                      borderColor: item.status === 'aprovado' ? '#BBF7D0' : '#FECACA',
                    },
                  ])}
                >
                  <Text
                    style={visual([
                      styles.rotuloParecer,
                      { color: item.status === 'aprovado' ? '#15803D' : '#DC2626' },
                    ])}
                  >
                    Decisão da Diretoria de Inspeção (D.I.):
                  </Text>
                  <Text style={visual(styles.textoParecer)}>{item.parecer.texto}</Text>
                  <Text style={visual(styles.dataParecer)}>Data da análise: {item.parecer.data}</Text>
                </View>
              ) : null}

              {/* Botão de Elaboração / Criação da Escola e Turmas pelo GUE */}
              <View style={visual(styles.areaBotoesCard)}>
                {precisaElaborar ? (
                  <Pressable
                    style={visual(styles.btnCriarEscola)}
                    onPress={() => abrirElaboracaoProjeto(item)}
                  >
                    <Text style={visual(styles.btnCriarEscolaTexto)}>
                      {item.status === 'negado'
                        ? 'Reformular e Reenviar Projeto ao D.I.'
                        : '+ Criar Projeto de Escola & Múltiplas Turmas'}
                    </Text>
                  </Pressable>
                ) : item.status === 'pendente' ? (
                  <View style={visual(styles.boxAvisoPendente)}>
                    <Text style={visual(styles.textoAvisoPendente)}>
                      Projeto enviado! Aguardando o D.I. analisar para aprovar ou negar.
                    </Text>
                  </View>
                ) : (
                  <View style={visual(styles.boxAvisoAprovado)}>
                    <Text style={visual(styles.textoAvisoAprovado)}>
                      Escola homologada e aprovada pelo D.I.!
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}

      {/* MODAL DE CRIAÇÃO / ELABORAÇÃO DO PROJETO COM MÚLTIPLAS TURMAS E SALAS */}
      <ModalFormulario visible={modalProjeto} titulo={'Projeto de nova escola'} onFechar={() => setModalProjeto(false)}>
              <Text style={visual(styles.subModal)}>
                Baseado na Portaria {pedidoSelecionado?.portaria?.numero || pedidoSelecionado?.numeroPortaria || ''} do D.I. Adicione múltiplas turmas, salas e turnos.
              </Text>

              {/* Caixa com o Texto Oficial da Portaria que originou o pedido */}
              <View style={visual(styles.boxPortariaModal)}>
                <View style={visual(styles.linhaTopoPortariaModal)}>
                  <Text style={visual(styles.badgePortariaModal)}>
                    {pedidoSelecionado?.portaria?.numero || pedidoSelecionado?.numeroPortaria || 'Portaria do D.I.'}
                  </Text>
                  <Text style={visual(styles.dataPortariaModal)}>
                    {pedidoSelecionado?.portaria?.dataFormatada || pedidoSelecionado?.portaria?.data || pedidoSelecionado?.dataCriacao || ''}
                  </Text>
                </View>
                <Text style={visual(styles.subTituloPortariaModal)}>Solicitação Oficial da Diretoria de Inspeção:</Text>
                <ScrollView style={visual(styles.scrollTextoPortariaModal)} nestedScrollEnabled>
                  <Text style={visual(styles.textoPortariaModal)} selectable>
                    {obterTextoPortaria(pedidoSelecionado)}
                  </Text>
                </ScrollView>
              </View>

              <CampoTexto
                rotulo="Título do Projeto"
                value={tituloProjeto}
                onChangeText={setTituloProjeto}
                placeholder="Ex: Projeto Pedagógico e Criação de Turmas"
              />

              <CampoTexto
                rotulo="Nome da Nova Escola"
                value={nomeEscola}
                onChangeText={setNomeEscola}
                placeholder="Ex: Centro de Excelência Professora Maria Santos"
              />

              <View style={visual(styles.linhaDupla)}>
                <View style={visual({ flex: 1 })}>
                  <CampoTexto
                    rotulo="Município"
                    value={municipio}
                    onChangeText={setMunicipio}
                  />
                </View>
                <View style={visual({ flex: 1 })}>
                  <CampoTexto
                    rotulo="Bairro"
                    value={bairro}
                    onChangeText={setBairro}
                  />
                </View>
              </View>

              <CampoTexto
                rotulo="Séries / Níveis de Ensino"
                value={seriesOfertadas}
                onChangeText={setSeriesOfertadas}
                placeholder="Ex: 6º ao 9º Ano do Fundamental"
              />

              {/* SEÇÃO DINÂMICA DE MÚLTIPLAS TURMAS E SALAS */}
              <View style={visual(styles.linhaCabecalhoTurmas)}>
                <Text style={visual(styles.secaoModalTitulo)}>Turmas e Salas Planejadas ({turmasPlanejadas.length})</Text>
                <Pressable style={visual(styles.btnMaisTurma)} onPress={adicionarTurma}>
                  <Text style={visual(styles.btnMaisTurmaTexto)}>+ Adicionar Turma</Text>
                </Pressable>
              </View>

              {turmasPlanejadas.map((turma, idx) => (
                <View key={turma.id || idx} style={visual(styles.cardTurmaItemModal)}>
                  <View style={visual(styles.linhaTopoTurmaItem)}>
                    <Text style={visual(styles.rotuloTurmaItem)}>Turma #{idx + 1}</Text>
                    {turmasPlanejadas.length > 1 && (
                      <Pressable onPress={() => removerTurma(idx)} hitSlop={6}>
                        <Text style={visual(styles.btnExcluirTurma)}>Remover</Text>
                      </Pressable>
                    )}
                  </View>

                  <View style={visual(styles.linhaDupla)}>
                    <View style={visual({ flex: 1.4 })}>
                      <CampoTexto
                        rotulo="Nome da Turma"
                        value={turma.nome}
                        onChangeText={(val) => atualizarTurma(idx, 'nome', val)}
                        placeholder="Ex: 6º Ano A"
                      />
                    </View>
                    <View style={visual({ flex: 1 })}>
                      <CampoTexto
                        rotulo="Sala"
                        value={turma.sala}
                        onChangeText={(val) => atualizarTurma(idx, 'sala', val)}
                        placeholder="Ex: Sala 01"
                      />
                    </View>
                  </View>

                  <View style={visual([styles.linhaDupla, { marginTop: 6 }])}>
                    <View style={visual({ flex: 1 })}>
                      <CampoTexto
                        rotulo="Capacidade (Alunos)"
                        mascara="numero"
                        value={turma.alunos}
                        onChangeText={(val) => atualizarTurma(idx, 'alunos', val)}
                      />
                    </View>
                    <View style={visual({ flex: 1 })}>
                      <CampoTexto
                        rotulo="Turno"
                        value={turma.turno}
                        onChangeText={(val) => atualizarTurma(idx, 'turno', val)}
                        placeholder="Ex: Manhã / Integral"
                      />
                    </View>
                  </View>
                </View>
              ))}

              <CampoTexto
                rotulo="Disciplinas / Corpo Docente Proposto"
                value={professoresMateria}
                onChangeText={setProfessoresMateria}
                placeholder="Ex: Matemática, Português, Geografia, História"
              />

              <CampoTexto
                rotulo="Justificativa / Resumo para o D.I."
                obrigatorio
                placeholder="Apresente os argumentos de atendimento à demanda escolar..."
                value={resumoJustificativa}
                onChangeText={setResumoJustificativa}
                multiline
              />

              <View style={visual(styles.botoesModal)}>
                <Pressable
                  style={visual(styles.btnCancelarModal)}
                  onPress={() => setModalProjeto(false)}
                >
                  <Text style={visual(styles.textoBtnCancelar)}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={visual(styles.btnConfirmarModal)}
                  disabled={enviando} onPress={enviarProjetoAoDI}
                >
                  <Text style={visual(styles.textoBtnConfirmar)}>Enviar Projeto ao D.I.</Text>
                </Pressable>
              </View>
      </ModalFormulario>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F6FC' },
  conteudo: { padding: 20, paddingTop: 24, paddingBottom: 40 },
  btnVoltar: { marginBottom: 14, paddingVertical: 6 },
  btnVoltarTexto: { color: '#2457C5', fontSize: 16, fontWeight: 'bold' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#2457C5', marginBottom: 6 },
  descricao: { fontSize: 14, color: '#555', marginBottom: 16, lineHeight: 20 },
  linhaFiltros: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  chipFiltro: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D5DCE8',
  },
  chipFiltroAtivo: { backgroundColor: '#2457C5', borderColor: '#2457C5' },
  chipTexto: { fontSize: 12, color: '#475569', fontWeight: '600' },
  chipTextoAtivo: { color: '#fff' },
  inputBusca: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D5DCE8',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 10,
  },
  contagem: { color: '#64748B', fontSize: 13, marginBottom: 14, fontWeight: '600' },
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E6EF',
  },
  cabecalhoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  numeroPortaria: { fontSize: 15, fontWeight: 'bold', color: '#1E293B' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  badgeTexto: { fontSize: 11, fontWeight: 'bold' },
  nomeEscola: { fontSize: 16, fontWeight: 'bold', color: '#2457C5', marginBottom: 2 },
  local: { fontSize: 13, color: '#64748B', marginBottom: 10 },
  divisor: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 8 },
  rotulo: { fontSize: 12, fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', marginBottom: 4 },
  textoPortaria: { fontSize: 13, color: '#334155', lineHeight: 18, marginBottom: 10 },
  boxProjeto: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rotuloProjeto: { fontSize: 11, fontWeight: 'bold', color: '#2457C5', textTransform: 'uppercase' },
  tituloProjeto: { fontSize: 14, fontWeight: 'bold', color: '#1E293B', marginTop: 2 },
  resumoProjeto: { fontSize: 12, color: '#64748B', marginTop: 2 },
  areaResumoTurmas: {
    backgroundColor: '#EFF6FF',
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  rotuloTurmasResumo: { fontSize: 11, fontWeight: 'bold', color: '#1D4ED8', marginBottom: 4 },
  itemTurmaResumo: { fontSize: 12, color: '#1E293B', marginBottom: 2 },
  dataProjeto: { fontSize: 11, color: '#94A3B8', marginTop: 6 },
  boxParecer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
  },
  rotuloParecer: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  textoParecer: { fontSize: 13, color: '#1E293B', marginTop: 2 },
  dataParecer: { fontSize: 11, color: '#64748B', marginTop: 4 },
  areaBotoesCard: { marginTop: 8 },
  btnCriarEscola: {
    backgroundColor: '#2457C5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnCriarEscolaTexto: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  boxAvisoPendente: {
    backgroundColor: '#FFFBEB',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  textoAvisoPendente: { color: '#B45309', fontSize: 12, fontWeight: '600', textAlign: 'center' },
  boxAvisoAprovado: {
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  textoAvisoAprovado: { color: '#15803D', fontSize: 12, fontWeight: 'bold', textAlign: 'center' },
  vazio: { textAlign: 'center', color: '#64748B', marginTop: 20 },
  // Modal
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
  },
  scrollModal: {
    padding: 16,
    paddingVertical: 30,
  },
  conteudoModal: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
  },
  tituloModal: { fontSize: 18, fontWeight: 'bold', color: '#2457C5', marginBottom: 4 },
  subModal: { fontSize: 12, color: '#64748B', marginBottom: 14, lineHeight: 16 },
  linhaCabecalhoTurmas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  secaoModalTitulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  btnMaisTurma: {
    backgroundColor: '#2457C5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  btnMaisTurmaTexto: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardTurmaItemModal: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  linhaTopoTurmaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  rotuloTurmaItem: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  btnExcluirTurma: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: 'bold',
  },
  microLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  inputModalMicro: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 13,
    color: '#1E293B',
  },
  labelModal: { fontSize: 12, fontWeight: 'bold', color: '#334155', marginBottom: 4, marginTop: 8 },
  inputModal: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#1E293B',
  },
  linhaDupla: { flexDirection: 'row', gap: 8 },
  inputArea: { minHeight: 70, textAlignVertical: 'top' },
  botoesModal: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 18 },
  btnCancelarModal: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#94A3B8',
  },
  textoBtnCancelar: { color: '#475569', fontWeight: 'bold', fontSize: 14 },
  btnConfirmarModal: {
    backgroundColor: '#16A34A',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  textoBtnConfirmar: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  boxDocumentoPortaria: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    marginTop: 6,
    maxHeight: 180,
  },
  boxPortariaModal: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    marginTop: 6,
  },
  linhaTopoPortariaModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  badgePortariaModal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1D4ED8',
  },
  dataPortariaModal: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  subTituloPortariaModal: {
    fontSize: 11,
    color: '#3B82F6',
    fontWeight: '700',
    marginBottom: 6,
  },
  scrollTextoPortariaModal: {
    maxHeight: 140,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  textoPortariaModal: {
    fontSize: 11,
    color: '#1E293B',
    lineHeight: 17,
  },
});
