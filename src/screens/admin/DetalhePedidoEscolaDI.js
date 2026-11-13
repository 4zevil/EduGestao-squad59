import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import escolas from '../../data/escolas.json';
import pedidosJSON from '../../data/pedidosEscolasDI.json';
import StatusPedidoDI from '../../components/StatusPedidoDI';
import {
  CATEGORIAS_DI,
  formatarDataDI,
  montarPedidosEscolasDI,
  obterHistoricoPedidoDI,
} from '../../utils/pedidosEscolasDI';

const pedidos = montarPedidosEscolasDI(escolas, pedidosJSON);
const ABAS = [
  { id: 'resumo', titulo: 'Resumo' },
  { id: 'portaria', titulo: 'Portaria' },
  { id: 'historico', titulo: 'Histórico' },
];

function CabecalhoSecao({ titulo, extra }) {
  return (
    <View style={styles.cabecalhoSecao}>
      <Text style={styles.tituloSecao}>{titulo}</Text>
      {extra ? <Text style={styles.extraSecao}>{extra}</Text> : null}
    </View>
  );
}

function LinhaInformacao({ icone, rotulo, valor, ultima = false }) {
  if (!valor) return null;

  return (
    <View style={[styles.linhaInformacao, ultima && styles.ultimaLinha]}>
      <View style={styles.caixaIcone}>
        <Ionicons name={icone} size={17} color="#6683A5" />
      </View>
      <View style={styles.informacao}>
        <Text style={styles.rotulo}>{rotulo}</Text>
        <Text style={styles.valor}>{valor}</Text>
      </View>
    </View>
  );
}

function Resumo({ pedido }) {
  const { escola, projeto, parecer } = pedido;
  const categoria = CATEGORIAS_DI.find((item) => item.id === pedido.status);
  const valorEndereco = [
    escola.logradouro,
    escola.bairro,
    `${escola.municipio}/${escola.uf}`,
  ].filter(Boolean).join(' · ');

  return (
    <View>
      <CabecalhoSecao titulo="Dados da escola" />
      <View style={styles.cartao}>
        <LinhaInformacao icone="location-outline" rotulo="Localização" valor={valorEndereco} />
        <LinhaInformacao
          icone="business-outline"
          rotulo="Rede de ensino"
          valor={`${escola.rede} · ${escola.diretoriaRegional}`}
        />
        <LinhaInformacao
          icone="id-card-outline"
          rotulo="Identificação"
          valor={`INEP ${escola.codigoInep} · SIGA ${escola.codigoSiga}`}
          ultima
        />
      </View>

      <CabecalhoSecao titulo="Situação do pedido" />
      <View style={[styles.cartao, styles.cartaoSituacao]}>
        <StatusPedidoDI status={pedido.status} />
        <Text style={styles.textoSituacao}>{categoria.descricao}</Text>
        <Text style={styles.infoData}>
          Última movimentação: {formatarDataDI(pedido.atualizadoEm)}
        </Text>
      </View>

      <CabecalhoSecao titulo="Projeto escolar" />
      <View style={styles.cartao}>
        {projeto ? (
          <>
            <Text style={styles.tituloCartao}>{projeto.titulo}</Text>
            <Text style={styles.infoData}>
              Encaminhado em {formatarDataDI(projeto.enviadoEm)}
            </Text>
            <Text style={styles.paragrafo}>{projeto.resumo}</Text>
          </>
        ) : (
          <View style={styles.mensagemVazia}>
            <Ionicons name="document-outline" size={24} color="#8A9EB8" />
            <View style={styles.mensagemTexto}>
              <Text style={styles.tituloCartao}>Projeto ainda não encaminhado</Text>
              <Text style={styles.paragrafoSemMargem}>
                A escola recebeu a portaria e ainda não enviou a proposta ao D.I.
              </Text>
            </View>
          </View>
        )}
      </View>

      {parecer && (
        <>
          <CabecalhoSecao titulo="Parecer do D.I." extra={formatarDataDI(parecer.data)} />
          <View style={styles.cartao}>
            <View style={styles.linhaParecer}>
              <Ionicons
                name={pedido.status === 'aprovado' ? 'checkmark-circle-outline' : 'alert-circle-outline'}
                size={21}
                color={categoria.cor}
              />
              <Text style={[styles.textoParecer, { color: categoria.cor }]}>
                {pedido.status === 'aprovado' ? 'Projeto aceito' : 'Revisão necessária'}
              </Text>
            </View>
            <Text style={styles.paragrafo}>{parecer.texto}</Text>
          </View>
        </>
      )}
    </View>
  );
}

function Portaria({ pedido }) {
  const anexos = Array.isArray(pedido.documentos) ? pedido.documentos : [];

  return (
    <View>
      <CabecalhoSecao titulo="Portaria recebida" />
      <View style={styles.cartao}>
        <LinhaInformacao
          icone="document-text-outline"
          rotulo="Número da portaria"
          valor={pedido.portaria.numero}
        />
        <LinhaInformacao
          icone="calendar-outline"
          rotulo="Data de emissão"
          valor={formatarDataDI(pedido.portaria.data)}
          ultima
        />
      </View>

      <CabecalhoSecao titulo="Texto da portaria" />
      <View style={styles.cartao}>
        <Text style={styles.paragrafoSemMargem}>{pedido.portaria.texto}</Text>
      </View>

      <CabecalhoSecao titulo="Documentos" extra={`${anexos.length} anexos`} />
      <View style={styles.cartao}>
        {anexos.length === 0 ? (
          <View style={styles.mensagemVazia}>
            <Ionicons name="folder-open-outline" size={24} color="#8A9EB8" />
            <View style={styles.mensagemTexto}>
              <Text style={styles.tituloCartao}>Nenhum anexo disponível</Text>
              <Text style={styles.paragrafoSemMargem}>
                Não há documentos para abrir neste pedido.
              </Text>
            </View>
          </View>
        ) : (
          anexos.map((anexo, indice) => (
            <View key={`${anexo.nome}-${indice}`} style={[styles.documento, indice > 0 && styles.documentoSeparado]}>
              <Ionicons name="document-attach-outline" size={20} color="#5C7CA9" />
              <Text style={styles.nomeDocumento}>{anexo.nome}</Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function Historico({ pedido }) {
  const eventos = obterHistoricoPedidoDI(pedido);
  const aguardando = pedido.status === 'nova' || pedido.status === 'pendente';

  return (
    <View>
      <CabecalhoSecao titulo="Acompanhamento" extra={`${eventos.length} etapas`} />
      <View style={styles.cartao}>
        {eventos.map((evento, indice) => (
          <View key={evento.id} style={styles.evento}>
            <View style={styles.trilho}>
              <View style={[styles.pontoEvento, indice === eventos.length - 1 && styles.ultimoPonto]} />
              {indice < eventos.length - 1 && <View style={styles.linhaEvento} />}
            </View>
            <View style={[styles.conteudoEvento, indice === eventos.length - 1 && styles.ultimoEvento]}>
              <Text style={styles.dataEvento}>{formatarDataDI(evento.data)}</Text>
              <Text style={styles.tituloEvento}>{evento.titulo}</Text>
              {evento.descricao ? <Text style={styles.descricaoEvento}>{evento.descricao}</Text> : null}
            </View>
          </View>
        ))}
      </View>

      {aguardando && (
        <View style={styles.avisoAndamento}>
          <Ionicons name="time-outline" size={20} color="#9B7520" />
          <Text style={styles.textoAvisoAndamento}>
            {pedido.status === 'nova'
              ? 'Aguardando o envio do projeto pela escola.'
              : 'Projeto enviado ao D.I. Aguardando o parecer.'}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function DetalhePedidoEscolaDI({ navigation, route }) {
  const pedido = pedidos.find((item) => item.id === route.params?.pedidoId);
  const [abaAtiva, setAbaAtiva] = useState('resumo');

  if (!pedido) {
    return (
      <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
        <View style={styles.conteudoNaoEncontrado}>
          <Text style={styles.tituloCartao}>Pedido não encontrado.</Text>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button">
            <Text style={styles.textoVoltar}>Voltar à lista</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para pedidos de escolas"
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={22} color="#456186" />
        </Pressable>
        <View style={styles.cabecalhoTextos}>
          <Text style={styles.cabecalhoTitulo}>Detalhes do pedido</Text>
          <Text style={styles.cabecalhoSubtitulo}>{pedido.id}</Text>
        </View>
      </View>

      <View style={styles.areaEscola}>
        <Text style={styles.nomeEscola} numberOfLines={3}>{pedido.escola.nome}</Text>
        <View style={styles.linhaStatus}>
          <StatusPedidoDI status={pedido.status} />
          {pedido.simulado && (
            <Text style={styles.indicacaoExemplo}>Processo ilustrativo</Text>
          )}
        </View>
      </View>

      <View style={styles.abas}>
        {ABAS.map((aba) => {
          const ativa = abaAtiva === aba.id;
          return (
            <Pressable
              key={aba.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              accessibilityLabel={`Abrir ${aba.titulo}`}
              style={[styles.aba, ativa && styles.abaAtiva]}
              onPress={() => setAbaAtiva(aba.id)}
            >
              <Text style={[styles.textoAba, ativa && styles.textoAbaAtiva]}>{aba.titulo}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        key={abaAtiva}
        style={styles.rolagem}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {abaAtiva === 'resumo' && <Resumo pedido={pedido} />}
        {abaAtiva === 'portaria' && <Portaria pedido={pedido} />}
        {abaAtiva === 'historico' && <Historico pedido={pedido} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F6F8FC' },
  cabecalho: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20,
    paddingTop: 10, paddingBottom: 14, gap: 12,
  },
  botaoVoltar: {
    width: 42, height: 42, alignItems: 'center', justifyContent: 'center',
    borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E7EDF4',
  },
  cabecalhoTextos: { flex: 1 },
  cabecalhoTitulo: { color: '#213652', fontSize: 16, fontWeight: '800' },
  cabecalhoSubtitulo: { color: '#93A1B3', fontSize: 12, marginTop: 2 },
  areaEscola: { paddingHorizontal: 20, paddingBottom: 16 },
  nomeEscola: { color: '#192C49', fontSize: 21, fontWeight: '800', lineHeight: 27 },
  linhaStatus: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  indicacaoExemplo: { fontSize: 12, color: '#7B8A9E', fontWeight: '600' },
  abas: {
    flexDirection: 'row', marginHorizontal: 20, borderRadius: 12,
    padding: 4, backgroundColor: '#EAF0F8', marginBottom: 5,
  },
  aba: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  abaAtiva: { backgroundColor: '#fff', elevation: 1, shadowColor: '#1D3D65', shadowOpacity: 0.06, shadowRadius: 4 },
  textoAba: { fontSize: 12.5, color: '#71849C', fontWeight: '700' },
  textoAbaAtiva: { color: '#2D5DA7' },
  rolagem: { flex: 1 },
  conteudo: { paddingHorizontal: 20, paddingBottom: 26, paddingTop: 8 },
  cabecalhoSecao: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12, marginBottom: 9,
  },
  tituloSecao: { fontSize: 15, fontWeight: '800', color: '#293A52' },
  extraSecao: { color: '#7B90A9', fontSize: 12, fontWeight: '600' },
  cartao: {
    backgroundColor: '#fff', padding: 15, borderRadius: 15,
    borderColor: '#E4EAF2', borderWidth: 1,
    shadowColor: '#1F466F', shadowOpacity: 0.03, shadowRadius: 5,
    elevation: 1, shadowOffset: { width: 0, height: 2 },
  },
  linhaInformacao: {
    flexDirection: 'row', alignItems: 'flex-start', paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: '#EFF3F7', marginBottom: 12, gap: 10,
  },
  ultimaLinha: { borderBottomWidth: 0, marginBottom: 0, paddingBottom: 0 },
  caixaIcone: {
    width: 32, height: 32, backgroundColor: '#EEF3FC', borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  informacao: { flex: 1 },
  rotulo: { color: '#8A98A8', fontSize: 11.5, marginBottom: 4 },
  valor: { color: '#263C58', fontSize: 13.5, fontWeight: '700', lineHeight: 19 },
  cartaoSituacao: { alignItems: 'flex-start' },
  textoSituacao: { color: '#435974', fontSize: 13, lineHeight: 19, marginTop: 10 },
  infoData: { color: '#8B9BAD', fontSize: 11.5, marginTop: 6 },
  tituloCartao: { color: '#273C59', fontSize: 14, fontWeight: '800', lineHeight: 20 },
  paragrafo: { marginTop: 10, color: '#50637E', fontSize: 13, lineHeight: 20 },
  paragrafoSemMargem: { color: '#50637E', fontSize: 13, lineHeight: 20 },
  mensagemVazia: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mensagemTexto: { flex: 1, gap: 4 },
  linhaParecer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textoParecer: { fontSize: 13, fontWeight: '800' },
  documento: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 3 },
  documentoSeparado: { borderTopWidth: 1, borderTopColor: '#E9EEF5', paddingTop: 11, marginTop: 9 },
  nomeDocumento: { color: '#304562', fontWeight: '600', fontSize: 13, flex: 1 },
  evento: { flexDirection: 'row', gap: 12 },
  trilho: { width: 16, alignItems: 'center' },
  pontoEvento: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#9FB8DF', marginTop: 4 },
  ultimoPonto: { backgroundColor: '#2D5DA7' },
  linhaEvento: { width: 2, flex: 1, backgroundColor: '#E3EAF3', marginVertical: 5 },
  conteudoEvento: { flex: 1, paddingBottom: 23 },
  ultimoEvento: { paddingBottom: 1 },
  dataEvento: { fontSize: 11.5, color: '#94A2B3', marginBottom: 3 },
  tituloEvento: { color: '#2B3F5C', fontSize: 13.5, fontWeight: '800', lineHeight: 19 },
  descricaoEvento: { color: '#60728C', fontSize: 12.5, lineHeight: 19, marginTop: 5 },
  avisoAndamento: {
    flexDirection: 'row', gap: 10, backgroundColor: '#FFF3D6',
    borderRadius: 13, padding: 14, marginTop: 15, alignItems: 'center',
  },
  textoAvisoAndamento: { flex: 1, color: '#8D6C25', fontSize: 12.5, lineHeight: 19 },
  conteudoNaoEncontrado: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 12 },
  textoVoltar: { color: '#2457C5', fontWeight: '800', padding: 12 },
});
