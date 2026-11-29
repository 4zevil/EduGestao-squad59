import { useVisual } from '../../components/common/Preferencias';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import diariosIniciais from '../../data/diarios.json';
import aulasIniciais from '../../data/aulas.json';
import { carregarSolicitacoes } from '../../utils/solicitacoesStorage';
import { carregarDiarios } from '../../utils/diariosStorage';
import { carregarAulas } from '../../utils/aulasStorage';

const TIPOS_SOLICITACAO = {
  reposicao: 'reposição de aula',
  antecipacao: 'antecipação de aula',
};

function dataHojeISO() {
  const agora = new Date();
  return [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, '0'),
    String(agora.getDate()).padStart(2, '0'),
  ].join('-');
}

function normalizarData(data) {
  const texto = String(data ?? '').trim();
  const partes = texto.split('/');
  if (partes.length === 3) {
    return `${partes[2]}-${partes[1].padStart(2, '0')}-${partes[0].padStart(2, '0')}`;
  }
  return texto;
}

function formatarDataBR(data) {
  const texto = String(data ?? '').trim();
  const partes = texto.split('-');
  return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : texto;
}

// Monta a lista de avisos do professor a partir dos dados do sistema.
export function montarAvisosProfessor(codigoProfessor, { solicitacoes, diarios, aulas }) {
  const avisos = [];

  (solicitacoes || [])
    .filter((item) => item.professorId === codigoProfessor && item.status !== 'pendente')
    .forEach((item) => {
      const aprovada = item.status === 'aprovada';
      avisos.push({
        id: `sol-${item.id}`,
        tipo: aprovada ? 'sucesso' : 'erro',
        icone: aprovada ? 'checkmark-circle-outline' : 'close-circle-outline',
        titulo: `Solicitação ${item.id} ${aprovada ? 'aprovada' : 'negada'} pelo G.U.E`,
        descricao: [
          `Pedido de ${TIPOS_SOLICITACAO[item.tipo] || 'alteração'} para ${formatarDataBR(item.novaData)} às ${item.novoHorario}.`,
          item.parecer ? `Parecer: ${item.parecer}` : '',
        ].filter(Boolean).join(' '),
        data: item.dataResposta,
        rota: 'Solicitacoes',
      });
    });

  const pendentes = (solicitacoes || []).filter(
    (item) => item.professorId === codigoProfessor && item.status === 'pendente'
  ).length;
  if (pendentes > 0) {
    avisos.push({
      id: 'sol-pendentes',
      tipo: 'info',
      icone: 'time-outline',
      titulo: `${pendentes} ${pendentes === 1 ? 'solicitação aguardando' : 'solicitações aguardando'} análise do G.U.E`,
      descricao: 'Você será avisado aqui quando o G.U.E responder.',
      rota: 'Solicitacoes',
    });
  }

  const diariosPendentes = (diarios || []).filter(
    (item) => item.professorId === codigoProfessor && item.status === 'pendente'
  ).length;
  if (diariosPendentes > 0) {
    avisos.push({
      id: 'diarios-pendentes',
      tipo: 'alerta',
      icone: 'document-text-outline',
      titulo: `${diariosPendentes} ${diariosPendentes === 1 ? 'diário pendente' : 'diários pendentes'}`,
      descricao: 'Conclua o preenchimento dos diários de classe.',
      rota: 'Diario',
    });
  }

  const hoje = dataHojeISO();
  const aulasHoje = (aulas || []).filter(
    (aula) =>
      aula.professorId === codigoProfessor &&
      aula.status === 'agendada' &&
      normalizarData(aula.data) === hoje
  );
  if (aulasHoje.length > 0) {
    avisos.push({
      id: 'aulas-hoje',
      tipo: 'info',
      icone: 'calendar-outline',
      titulo: `${aulasHoje.length} ${aulasHoje.length === 1 ? 'aula agendada' : 'aulas agendadas'} para hoje`,
      descricao: aulasHoje.map((aula) => `${aula.horario} · sala ${aula.sala}`).join('  |  '),
      rota: 'Calendario',
    });
  }

  return avisos;
}

const CORES = {
  sucesso: { cor: '#15803D', fundo: '#DCFCE7' },
  erro: { cor: '#B42318', fundo: '#FDE9E7' },
  alerta: { cor: '#946200', fundo: '#FFF3CE' },
  info: { cor: '#2457C5', fundo: '#E8EEFA' },
};

export default function AvisosProfessor({ navigation, professor }) {
  const { visual, cor: corVisual } = useVisual();
  const [avisos, setAvisos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregar() {
        setCarregando(true);
        const [solicitacoes, diarios, aulas] = await Promise.all([
          carregarSolicitacoes().catch(() => []),
          carregarDiarios().catch(() => diariosIniciais),
          carregarAulas().catch(() => aulasIniciais),
        ]);
        if (!ativo) return;
        setAvisos(montarAvisosProfessor(professor?.codigo, { solicitacoes, diarios, aulas }));
        setCarregando(false);
      }

      carregar();
      return () => {
        ativo = false;
      };
    }, [professor?.codigo])
  );

  return (
    <ScrollView style={visual(styles.container)} contentContainerStyle={visual(styles.conteudo)}>
      <Text style={visual(styles.descricao)}>
        Respostas das suas solicitações, diários pendentes e aulas do dia.
      </Text>

      {carregando ? (
        <ActivityIndicator size="large" color={corVisual("#2457C5")} style={visual(styles.carregando)} />
      ) : avisos.length === 0 ? (
        <View style={visual(styles.vazio)}>
          <Ionicons name="notifications-off-outline" size={36} color={corVisual("#94A3B8")} />
          <Text style={visual(styles.textoVazio)}>Nenhum aviso no momento.</Text>
        </View>
      ) : (
        avisos.map((aviso) => {
          const cores = CORES[aviso.tipo];
          return (
            <Pressable
              key={aviso.id}
              accessibilityRole="button"
              style={visual(({ pressed }) => [styles.card, pressed && styles.cardPressionado])}
              onPress={() => navigation.navigate(aviso.rota)}
            >
              <View style={visual([styles.icone, { backgroundColor: cores.fundo }])}>
                <Ionicons name={aviso.icone} size={22} color={corVisual(cores.cor)} />
              </View>
              <View style={visual(styles.textos)}>
                <Text style={visual(styles.tituloAviso)}>{aviso.titulo}</Text>
                {aviso.descricao ? (
                  <Text style={visual(styles.descricaoAviso)}>{aviso.descricao}</Text>
                ) : null}
                {aviso.data ? (
                  <Text style={visual(styles.dataAviso)}>Respondida em {aviso.data}</Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color={corVisual("#A0ACBA")} />
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 40,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172B4D',
  },
  descricao: {
    fontSize: 14,
    color: '#667A98',
    marginTop: 6,
    marginBottom: 20,
  },
  carregando: {
    marginTop: 40,
  },
  vazio: {
    alignItems: 'center',
    marginTop: 40,
    gap: 10,
  },
  textoVazio: {
    color: '#64748B',
    fontSize: 15,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E3E9F2',
  },
  cardPressionado: {
    opacity: 0.8,
  },
  icone: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
  },
  tituloAviso: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172B4D',
  },
  descricaoAviso: {
    fontSize: 13,
    color: '#556987',
    marginTop: 4,
    lineHeight: 19,
  },
  dataAviso: {
    fontSize: 12,
    color: '#8A9AB5',
    marginTop: 4,
  },
});
