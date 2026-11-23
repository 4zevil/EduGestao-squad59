import React, { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import pedidosPrefeituraData from '../../data/pedidosPrefeituraDI.json';
import {
  carregarPedidosPrefeitura,
  carregarPortarias,
  emitirPortariaDI,
  gerarProximoNumeroPortaria,
  montarTextoDocumentoLegal,
  obterDataAtualAutomatica,
} from '../../utils/portariasStorage';

function mostrarMensagem(titulo, mensagem) {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
}

function formatarDataBR(data) {
  if (!data) return 'Não informada';
  if (/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }
  return data;
}

export default function DetalhePortariaDI({ navigation, route }) {
  const pedidoId = route.params?.pedidoId;

  const [pedidos, setPedidos] = useState(pedidosPrefeituraData);
  const [pedido, setPedido] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState('redacao'); // 'pedido', 'redacao', 'documento'
  const [portariaJaSalva, setPortariaJaSalva] = useState(null);

  // Campos automáticos (gerados pelo sistema)
  const [numeroPortaria, setNumeroPortaria] = useState('');
  const [dataEmissao, setDataEmissao] = useState('');
  const [dataExtenso, setDataExtenso] = useState('');
  const [dataFormatada, setDataFormatada] = useState('');

  // Partes separadas do documento legal real
  const [ementa, setEmenta] = useState('');
  const [preambulo, setPreambulo] = useState('');
  const [artigo1, setArtigo1] = useState('');
  const [artigo2, setArtigo2] = useState('');
  const [artigo3, setArtigo3] = useState('');
  const [artigo4, setArtigo4] = useState('');
  const [localidade, setLocalidade] = useState('Aracaju/SE');
  const [signatario, setSignatario] = useState(
    'DIRETORIA DE INSPEÇÃO ESCOLAR (D.I.)\nSecretaria de Estado da Educação'
  );

  // Inicializa e carrega dados
  useEffect(() => {
    let ativo = true;

    async function inicializar() {
      try {
        setCarregando(true);
        const listaPedidos = await carregarPedidosPrefeitura();
        if (!ativo) return;
        setPedidos(listaPedidos);

        const ped = listaPedidos.find((p) => p.id === pedidoId) ||
          pedidosPrefeituraData.find((p) => p.id === pedidoId);
        setPedido(ped);

        // Verifica se já existe portaria salva para este pedido
        const portariasSalvas = await carregarPortarias();
        const encontrada = portariasSalvas.find(
          (p) => p.pedidoPrefeituraId === pedidoId
        );

        const dataAuto = obterDataAtualAutomatica();

        if (encontrada) {
          setPortariaJaSalva(encontrada);
          setNumeroPortaria(encontrada.numero);
          setDataEmissao(encontrada.data || dataAuto.iso);
          setDataFormatada(encontrada.dataFormatada || dataAuto.brasileira);
          setDataExtenso(encontrada.dataExtenso || dataAuto.extenso);
          setEmenta(encontrada.ementa || '');
          setPreambulo(encontrada.preambulo || '');

          if (Array.isArray(encontrada.artigos)) {
            setArtigo1(encontrada.artigos[0] || '');
            setArtigo2(encontrada.artigos[1] || '');
            setArtigo3(encontrada.artigos[2] || '');
            setArtigo4(encontrada.artigos[3] || '');
          }

          setLocalidade(encontrada.localidade || `${ped?.municipio || 'Aracaju'}/${ped?.uf || 'SE'}`);
          setSignatario(encontrada.signatario || 'DIRETORIA DE INSPEÇÃO ESCOLAR (D.I.)\nSecretaria de Estado da Educação');
        } else {
          // Campos automáticos novos
          const proximoNumero = await gerarProximoNumeroPortaria();
          setNumeroPortaria(proximoNumero);
          setDataEmissao(dataAuto.iso);
          setDataFormatada(dataAuto.brasileira);
          setDataExtenso(dataAuto.extenso);

          // Sugestões contextuais baseadas no pedido da prefeitura
          const nomeEsc = ped?.nomeEscolaProposta || 'Nova Unidade Escolar';
          const mun = ped?.municipio || 'Aracaju';
          const uf = ped?.uf || 'SE';

          setEmenta(
            `Dispõe sobre a autorização prévia e determinação para elaboração de projeto pedagógico-estrutural de criação da ${nomeEsc}, no município de ${mun}/${uf}, e dá outras providências.`
          );

          setPreambulo(
            `A DIRETORIA DE INSPEÇÃO ESCOLAR (D.I.), no uso de suas atribuições legais e regulamentares conferidas pelas normas estaduais de educação, e\n\n` +
            `CONSIDERANDO a solicitação formal encaminhada pela Prefeitura Municipal de ${mun} (Protocolo ${ped?.id || 'DI-PREF'});\n` +
            `CONSIDERANDO a relevância do interesse público na expansão da infraestrutura educacional e no atendimento à demanda de vagas na região;`
          );

          setArtigo1(
            `Art. 1º Autorizar a abertura do procedimento de criação e implantação da unidade escolar denominada ${nomeEsc}, situada no município de ${mun}/${uf}.`
          );

          setArtigo2(
            `Art. 2º Determinar ao Grupo de Unidades Escolares (G.U.E.) a elaboração do projeto pedagógico, estrutural e curricular da unidade, compreendendo o quantitativo de turmas, salas, turnos de funcionamento e previsão docente.`
          );

          setArtigo3(
            `Art. 3º O projeto elaborado pelo G.U.E. deverá ser submetido à apreciação e homologação técnica da Diretoria de Inspeção (D.I.).`
          );

          setArtigo4(
            `Art. 4º Esta Portaria entra em vigor na data de sua publicação oficial.`
          );

          setLocalidade(`${mun}/${uf}`);
        }
      } catch (e) {
        console.warn('Erro ao carregar detalhes da portaria:', e.message);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    inicializar();
    return () => { ativo = false; };
  }, [pedidoId]);

  // Lista dos artigos como array
  const listaArtigos = useMemo(() => {
    return [artigo1, artigo2, artigo3, artigo4].filter(Boolean);
  }, [artigo1, artigo2, artigo3, artigo4]);

  // Documento completo montado e unificado em tempo real
  const textoDocumentoUnificado = useMemo(() => {
    return montarTextoDocumentoLegal({
      numero: numeroPortaria,
      dataFormatada,
      dataExtenso,
      ementa,
      preambulo,
      artigos: listaArtigos,
      localidade,
      signatario,
    });
  }, [numeroPortaria, dataFormatada, dataExtenso, ementa, preambulo, listaArtigos, localidade, signatario]);

  // Salva permanentemente a portaria como JSON
  async function salvarPortariaOficial() {
    if (!numeroPortaria.trim()) {
      mostrarMensagem('Campo obrigatório', 'O número da portaria precisa estar definido.');
      return;
    }

    if (!ementa.trim()) {
      mostrarMensagem('Campo obrigatório', 'Preencha a Ementa da portaria.');
      return;
    }

    if (!preambulo.trim()) {
      mostrarMensagem('Campo obrigatório', 'Preencha o Preâmbulo / Considerandos da portaria.');
      return;
    }

    if (listaArtigos.length === 0) {
      mostrarMensagem('Campo obrigatório', 'A portaria precisa conter ao menos um Artigo normativo.');
      return;
    }

    setSalvando(true);
    try {
      const portariaSalva = await emitirPortariaDI({
        pedidoPrefeituraId: pedido.id,
        numero: numeroPortaria.trim(),
        data: dataEmissao,
        dataFormatada,
        dataExtenso,
        nomeEscola: pedido.nomeEscolaProposta,
        municipio: pedido.municipio,
        uf: pedido.uf || 'SE',
        ementa: ementa.trim(),
        preambulo: preambulo.trim(),
        artigos: listaArtigos,
        localidade: localidade.trim(),
        signatario: signatario.trim(),
      });

      setPortariaJaSalva(portariaSalva);

      mostrarMensagem(
        '✓ Portaria Salva e Emitida!',
        `A Portaria Nº ${portariaSalva.numero} foi salva com sucesso no sistema (JSON) e encaminhada ao G.U.E. para elaboração do projeto da escola.`
      );

      // Alterna para visualização do documento completo
      setAbaAtiva('documento');
    } catch (e) {
      mostrarMensagem('Erro ao salvar', e.message || 'Falha ao registrar a portaria no servidor.');
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <SafeAreaView style={styles.tela}>
        <View style={styles.naoEncontrado}>
          <ActivityIndicator size="large" color="#2457C5" />
          <Text style={styles.textoCarregando}>Carregando portaria...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!pedido) {
    return (
      <SafeAreaView style={styles.tela}>
        <View style={styles.naoEncontrado}>
          <Ionicons name="alert-circle-outline" size={36} color="#8A9EB8" />
          <Text style={styles.titulo}>Pedido não encontrado</Text>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.linkVoltar}>Voltar à lista</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={22} color="#456186" />
        </Pressable>

        <View style={styles.cabecalhoTextos}>
          <Text style={styles.identificadorSuperior}>DIRETORIA DE INSPEÇÃO · PORTARIAS</Text>
          <Text style={styles.titulo} numberOfLines={1}>
            {pedido.nomeEscolaProposta}
          </Text>
        </View>

        {portariaJaSalva && (
          <View style={styles.badgeSalvo}>
            <Ionicons name="checkmark-done" size={14} color="#166534" />
            <Text style={styles.badgeSalvoTexto}>Salva</Text>
          </View>
        )}
      </View>

      {/* Identificação da Escola */}
      <View style={styles.areaEscola}>
        <View style={styles.linhaInfoEscola}>
          <Ionicons name="business-outline" size={18} color="#2457C5" />
          <Text style={styles.nomeEscola}>{pedido.nomeEscolaProposta}</Text>
        </View>

        <View style={styles.linhaBadges}>
          <View style={styles.etiquetaMun}>
            <Ionicons name="location-outline" size={13} color="#475569" />
            <Text style={styles.etiquetaMunTexto}>{pedido.municipio}/{pedido.uf}</Text>
          </View>

          <View style={[styles.etiquetaStatus, portariaJaSalva ? styles.statusEmitida : styles.statusPendente]}>
            <Text style={[styles.statusTexto, portariaJaSalva ? styles.textoEmitida : styles.textoPendente]}>
              {portariaJaSalva ? `Portaria ${portariaJaSalva.numero} Emitida` : 'Aguardando Emissão'}
            </Text>
          </View>
        </View>
      </View>

      {/* Abas */}
      <View style={styles.abas}>
        <Pressable
          accessibilityRole="tab"
          onPress={() => setAbaAtiva('pedido')}
          style={[styles.aba, abaAtiva === 'pedido' && styles.abaAtiva]}
        >
          <Text style={[styles.textoAba, abaAtiva === 'pedido' && styles.textoAbaAtiva]}>
            1. Pedido Prefeitura
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          onPress={() => setAbaAtiva('redacao')}
          style={[styles.aba, abaAtiva === 'redacao' && styles.abaAtiva]}
        >
          <Text style={[styles.textoAba, abaAtiva === 'redacao' && styles.textoAbaAtiva]}>
            2. Redação Legal
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          onPress={() => setAbaAtiva('documento')}
          style={[styles.aba, abaAtiva === 'documento' && styles.abaAtiva]}
        >
          <Text style={[styles.textoAba, abaAtiva === 'documento' && styles.textoAbaAtiva]}>
            3. Documento Final
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.rolagem}
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ABA 1: PEDIDO DA PREFEITURA */}
        {abaAtiva === 'pedido' && (
          <>
            <Text style={styles.tituloSecao}>Informações da Solicitação Municipal</Text>

            <View style={styles.cartao}>
              <Text style={styles.rotulo}>Código do Pedido</Text>
              <Text style={styles.valor}>{pedido.id}</Text>

              <View style={styles.separador} />

              <Text style={styles.rotulo}>Município Solicitante</Text>
              <Text style={styles.valor}>{pedido.municipio}/{pedido.uf}</Text>

              <View style={styles.separador} />

              <Text style={styles.rotulo}>Assunto</Text>
              <Text style={styles.valor}>{pedido.assunto}</Text>

              <View style={styles.separador} />

              <Text style={styles.rotulo}>Data da Solicitação</Text>
              <Text style={styles.valor}>{formatarDataBR(pedido.dataSolicitacao)}</Text>
            </View>

            <Text style={styles.tituloSecao}>Texto Encaminhado pela Prefeitura</Text>
            <View style={styles.cartao}>
              <Text style={styles.textoDocumento}>{pedido.textoPrefeitura}</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              style={styles.botaoPrincipal}
              onPress={() => setAbaAtiva('redacao')}
            >
              <Ionicons name="arrow-forward-outline" size={18} color="#FFFFFF" />
              <Text style={styles.botaoPrincipalTexto}>Avançar para Redação Legal</Text>
            </Pressable>
          </>
        )}

        {/* ABA 2: REDAÇÃO LEGAL POR PARTES SEPARADAS */}
        {abaAtiva === 'redacao' && (
          <>
            <View style={styles.avisoAutomatica}>
              <Ionicons name="sparkles" size={18} color="#2563EB" />
              <View style={{ flex: 1 }}>
                <Text style={styles.avisoAutoTitulo}>Dados Automáticos Gerados pelo Sistema</Text>
                <Text style={styles.avisoAutoDescricao}>
                  O número da portaria e a data são preenchidos automaticamente com base no padrão legal vigente.
                </Text>
              </View>
            </View>

            {/* SEÇÃO 1: NÚMERO E DATA (AUTOMÁTICOS) */}
            <Text style={styles.tituloSecao}>1. Identificação do Ato (Automático)</Text>
            <View style={styles.cartao}>
              <View style={styles.gradeDupla}>
                <View style={styles.colunaMeio}>
                  <Text style={styles.rotuloCampo}>Número da Portaria</Text>
                  <View style={styles.campoAutomaticoBox}>
                    <Ionicons name="barcode-outline" size={16} color="#2457C5" style={{ marginRight: 6 }} />
                    <TextInput
                      style={styles.inputAutomatico}
                      value={numeroPortaria}
                      onChangeText={setNumeroPortaria}
                      placeholder="DI-XXX/2026"
                      placeholderTextColor="#9AA8B9"
                    />
                  </View>
                  <Text style={styles.dicaCampo}>Gerado sequencialmente</Text>
                </View>

                <View style={styles.colunaMeio}>
                  <Text style={styles.rotuloCampo}>Data de Emissão</Text>
                  <View style={styles.campoAutomaticoBox}>
                    <Ionicons name="calendar-outline" size={16} color="#2457C5" style={{ marginRight: 6 }} />
                    <TextInput
                      style={styles.inputAutomatico}
                      value={dataFormatada}
                      onChangeText={setDataFormatada}
                      placeholder="DD/MM/AAAA"
                      placeholderTextColor="#9AA8B9"
                    />
                  </View>
                  <Text style={styles.dicaCampo}>Data atual do sistema</Text>
                </View>
              </View>
            </View>

            {/* SEÇÃO 2: EMENTA */}
            <Text style={styles.tituloSecao}>2. Ementa (Objeto Resumido)</Text>
            <View style={styles.cartao}>
              <Text style={styles.dicaExplicativa}>
                Resumo formal da decisão administrativa que autoriza a criação da escola.
              </Text>
              <TextInput
                style={[styles.campo, styles.campoCurto]}
                value={ementa}
                onChangeText={setEmenta}
                multiline
                placeholder="Ex.: Dispõe sobre a autorização prévia para..."
                placeholderTextColor="#9AA8B9"
              />
            </View>

            {/* SEÇÃO 3: PREÂMBULO E CONSIDERANDOS */}
            <Text style={styles.tituloSecao}>3. Preâmbulo e Motivação (Considerandos)</Text>
            <View style={styles.cartao}>
              <Text style={styles.dicaExplicativa}>
                Identificação da autoridade competente e os fundamentos jurídicos e fáticos que motivam a expedição do ato.
              </Text>
              <TextInput
                style={[styles.campo, styles.campoMedio]}
                value={preambulo}
                onChangeText={setPreambulo}
                multiline
                placeholder="Ex.: A DIRETORIA DE INSPEÇÃO, considerando..."
                placeholderTextColor="#9AA8B9"
              />
            </View>

            {/* SEÇÃO 4: ARTIGOS NORMATIVOS */}
            <Text style={styles.tituloSecao}>4. Disposições Normativas (Artigos)</Text>
            <View style={styles.cartao}>
              <Text style={styles.rotuloCampo}>Artigo 1º · Objeto da Autorização</Text>
              <TextInput
                style={[styles.campo, styles.campoArtigo]}
                value={artigo1}
                onChangeText={setArtigo1}
                multiline
                placeholder="Art. 1º Autorizar a abertura..."
                placeholderTextColor="#9AA8B9"
              />

              <View style={styles.espacoSeparador} />

              <Text style={styles.rotuloCampo}>Artigo 2º · Determinação ao G.U.E.</Text>
              <TextInput
                style={[styles.campo, styles.campoArtigo]}
                value={artigo2}
                onChangeText={setArtigo2}
                multiline
                placeholder="Art. 2º Determinar ao G.U.E. o planejamento..."
                placeholderTextColor="#9AA8B9"
              />

              <View style={styles.espacoSeparador} />

              <Text style={styles.rotuloCampo}>Artigo 3º · Exigências e Homologação Técnica</Text>
              <TextInput
                style={[styles.campo, styles.campoArtigo]}
                value={artigo3}
                onChangeText={setArtigo3}
                multiline
                placeholder="Art. 3º O projeto elaborado pelo G.U.E. deverá..."
                placeholderTextColor="#9AA8B9"
              />

              <View style={styles.espacoSeparador} />

              <Text style={styles.rotuloCampo}>Artigo 4º · Cláusula de Vigência</Text>
              <TextInput
                style={[styles.campo, styles.campoArtigo]}
                value={artigo4}
                onChangeText={setArtigo4}
                multiline
                placeholder="Art. 4º Esta Portaria entra em vigor..."
                placeholderTextColor="#9AA8B9"
              />
            </View>

            {/* SEÇÃO 5: LOCAL E AUTORIDADE SIGNATÁRIA */}
            <Text style={styles.tituloSecao}>5. Localidade e Autoridade Signatária</Text>
            <View style={styles.cartao}>
              <View style={styles.gradeDupla}>
                <View style={styles.colunaMeio}>
                  <Text style={styles.rotuloCampo}>Localidade</Text>
                  <TextInput
                    style={styles.campo}
                    value={localidade}
                    onChangeText={setLocalidade}
                    placeholder="Aracaju/SE"
                    placeholderTextColor="#9AA8B9"
                  />
                </View>

                <View style={styles.colunaMeio}>
                  <Text style={styles.rotuloCampo}>Data por Extenso</Text>
                  <TextInput
                    style={styles.campo}
                    value={dataExtenso}
                    onChangeText={setDataExtenso}
                    placeholder="22 de novembro de 2026"
                    placeholderTextColor="#9AA8B9"
                  />
                </View>
              </View>

              <View style={styles.espacoSeparador} />

              <Text style={styles.rotuloCampo}>Cargo / Órgão Signatário</Text>
              <TextInput
                style={[styles.campo, styles.campoCurto]}
                value={signatario}
                onChangeText={setSignatario}
                multiline
                placeholder="DIRETORIA DE INSPEÇÃO ESCOLAR (D.I.)..."
                placeholderTextColor="#9AA8B9"
              />
            </View>

            {/* BOTÕES DE AÇÃO */}
            <View style={styles.linhaBotoes}>
              <Pressable
                accessibilityRole="button"
                style={[styles.botaoSecundario, { flex: 1 }]}
                onPress={() => setAbaAtiva('documento')}
              >
                <Ionicons name="document-text-outline" size={18} color="#2457C5" />
                <Text style={styles.botaoSecundarioTexto}>Ver Texto Completo</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                style={[styles.botaoPrincipal, { flex: 1.2 }, salvando && { opacity: 0.7 }]}
                onPress={salvarPortariaOficial}
                disabled={salvando}
              >
                {salvando ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
                )}
                <Text style={styles.botaoPrincipalTexto}>
                  {salvando ? 'Salvando JSON...' : 'Salvar Portaria (JSON)'}
                </Text>
              </Pressable>
            </View>
          </>
        )}

        {/* ABA 3: DOCUMENTO LEGAL UNIFICADO COMPLETO */}
        {abaAtiva === 'documento' && (
          <>
            <View style={styles.cabecalhoDocumento}>
              <Text style={styles.tituloSecao}>Texto Legal Unificado da Portaria</Text>
              <Text style={styles.descricaoSecao}>
                Todos os campos separados foram consolidados neste documento oficial único, salvo em formato JSON no servidor.
              </Text>
            </View>

            {/* FOLHA OFICIAL SIMULADA */}
            <View style={styles.folhaOficial}>
              <View style={styles.timbreOficial}>
                <Ionicons name="shield-checkmark-outline" size={28} color="#1E3A8A" />
                <Text style={styles.textoTimbreEstado}>ESTADO DE SERGIPE</Text>
                <Text style={styles.textoTimbreSecretaria}>SECRETARIA DE ESTADO DA EDUCAÇÃO</Text>
                <Text style={styles.textoTimbreDiretoria}>DIRETORIA DE INSPEÇÃO ESCOLAR — D.I.</Text>
                <View style={styles.linhaDivisoriaTimbre} />
              </View>

              <Text style={styles.textoDocumentoFinalSelectable} selectable>
                {textoDocumentoUnificado}
              </Text>
            </View>

            <View style={styles.linhaBotoes}>
              <Pressable
                accessibilityRole="button"
                style={[styles.botaoSecundario, { flex: 1 }]}
                onPress={() => setAbaAtiva('redacao')}
              >
                <Ionicons name="create-outline" size={18} color="#2457C5" />
                <Text style={styles.botaoSecundarioTexto}>Editar Partes</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                style={[styles.botaoPrincipal, { flex: 1.2 }, salvando && { opacity: 0.7 }]}
                onPress={salvarPortariaOficial}
                disabled={salvando}
              >
                {salvando ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                )}
                <Text style={styles.botaoPrincipalTexto}>
                  {salvando ? 'Salvando...' : portariaJaSalva ? 'Atualizar Portaria (JSON)' : 'Salvar Portaria (JSON)'}
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 10,
  },
  botaoVoltar: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  cabecalhoTextos: {
    flex: 1,
  },
  identificadorSuperior: {
    fontSize: 9,
    fontWeight: '800',
    color: '#2457C5',
    letterSpacing: 1.2,
  },
  titulo: {
    color: '#1E293B',
    fontSize: 15,
    fontWeight: '800',
  },
  badgeSalvo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  badgeSalvoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  areaEscola: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  },
  linhaInfoEscola: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nomeEscola: {
    color: '#0F172A',
    fontSize: 17,
    fontWeight: '800',
    flex: 1,
  },
  linhaBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  etiquetaMun: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  etiquetaMunTexto: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  etiquetaStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusPendente: {
    backgroundColor: '#FEF3C7',
  },
  statusEmitida: {
    backgroundColor: '#DCFCE7',
  },
  statusTexto: {
    fontSize: 11,
    fontWeight: '700',
  },
  textoPendente: {
    color: '#B45309',
  },
  textoEmitida: {
    color: '#166534',
  },
  abas: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 10,
    padding: 3,
    backgroundColor: '#E2E8F0',
  },
  aba: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  abaAtiva: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  textoAba: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
  },
  textoAbaAtiva: {
    color: '#2457C5',
  },
  rolagem: {
    flex: 1,
  },
  conteudo: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 36,
    gap: 10,
  },
  tituloSecao: {
    fontSize: 13,
    fontWeight: '800',
    color: '#334155',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 6,
  },
  descricaoSecao: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginTop: 2,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  avisoAutomatica: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
  },
  avisoAutoTitulo: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  avisoAutoDescricao: {
    fontSize: 11,
    color: '#3B82F6',
    marginTop: 2,
    lineHeight: 15,
  },
  gradeDupla: {
    flexDirection: 'row',
    gap: 12,
  },
  colunaMeio: {
    flex: 1,
  },
  rotuloCampo: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 6,
  },
  dicaCampo: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 4,
    fontStyle: 'italic',
  },
  dicaExplicativa: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 8,
    lineHeight: 16,
  },
  campoAutomaticoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 42,
  },
  inputAutomatico: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  campo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1E293B',
    textAlignVertical: 'top',
  },
  campoCurto: {
    minHeight: 58,
    lineHeight: 18,
  },
  campoMedio: {
    minHeight: 85,
    lineHeight: 18,
  },
  campoArtigo: {
    minHeight: 62,
    lineHeight: 18,
  },
  espacoSeparador: {
    height: 12,
  },
  rotulo: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  valor: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  separador: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  textoDocumento: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
  },
  linhaBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  botaoPrincipal: {
    backgroundColor: '#2457C5',
    borderRadius: 10,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  botaoPrincipalTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  botaoSecundario: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  botaoSecundarioTexto: {
    color: '#2457C5',
    fontSize: 13,
    fontWeight: '700',
  },
  cabecalhoDocumento: {
    marginBottom: 4,
  },
  folhaOficial: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  timbreOficial: {
    alignItems: 'center',
    marginBottom: 16,
    gap: 3,
  },
  textoTimbreEstado: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E3A8A',
    letterSpacing: 1.5,
    marginTop: 4,
  },
  textoTimbreSecretaria: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    letterSpacing: 1,
  },
  textoTimbreDiretoria: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2457C5',
    letterSpacing: 0.8,
  },
  linhaDivisoriaTimbre: {
    height: 2,
    width: 140,
    backgroundColor: '#2457C5',
    marginTop: 8,
  },
  textoDocumentoFinalSelectable: {
    fontSize: 12,
    color: '#1E293B',
    lineHeight: 21,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  naoEncontrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  textoCarregando: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 8,
  },
  linkVoltar: {
    color: '#2457C5',
    fontWeight: '800',
    padding: 12,
  },
});
