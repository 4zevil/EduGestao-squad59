// Importa os recursos necessários do React e React Native.
import React, { useState, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

// Permite acessar as rotas de navegação do aplicativo.
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  CORES,
  CartaoDestaque,
  GradeAtalhos,
  ItemLista,
  Saudacao,
  TituloSecao,
} from '../../components/common/Painel';
// Importa os dados utilizados no dashboard.
import aulas from '../../data/aulas.json';
import turmas from '../../data/turmas.json';
import disciplinas from '../../data/disciplinas.json';
import diariosIniciais from '../../data/diarios.json';
import { carregarDiarios } from '../../utils/diariosStorage';
import { carregarAulas } from '../../utils/aulasStorage';

// Normaliza data para o padrão AAAA-MM-DD
function normalizarData(dataString) {
  if (!dataString) return '';
  const limpa = String(dataString).trim();
  if (limpa.includes('/')) {
    const partes = limpa.split('/');
    if (partes.length === 3) {
      return `${partes[2]}-${partes[1].padStart(2, '0')}-${partes[0].padStart(2, '0')}`;
    }
  }
  return limpa;
}

// Procura a próxima aula agendada para o professor.
function obterProximaAula(codigoProfessor, listaAulas = aulas) {
  const agora = new Date();

  // Filtra somente as aulas futuras e agendadas do professor autenticado.
  const aulasFuturas = listaAulas
    .filter((aula) => {
      if (aula.professorId !== codigoProfessor) {
        return false;
      }

      if (aula.status !== 'agendada') {
        return false;
      }

      const dataLimpa = normalizarData(aula.data);
      // Combina a data e o horário para comparar com o momento atual.
      const dataAula = new Date(`${dataLimpa}T${aula.horario}`);

      return !Number.isNaN(dataAula.getTime()) && dataAula > agora;
    })
    .sort((a, b) => {
      const dataA = new Date(`${normalizarData(a.data)}T${a.horario}`);
      const dataB = new Date(`${normalizarData(b.data)}T${b.horario}`);

      return dataA - dataB;
    });

  // Retorna a próxima aula ou null se não houver aulas futuras.
  return aulasFuturas[0] || null;
}

// Complementa os dados de uma aula com informações da turma e disciplina.
function obterDadosAula(aula) {
  const agora = new Date();
  const dataAula = new Date(`${aula.data}T${aula.horario}`);

  // Calcula quantos minutos faltam para a aula.
  const minutosRestantes = Math.max(
    0,
    Math.floor((dataAula.getTime() - agora.getTime()) / 60000)
  );

  // Procura a disciplina correspondente ao código presente na aula.
  const disciplina = disciplinas.find(
    (item) =>
      item.id === aula.disciplinaId ||
      item.codigo === aula.disciplinaId
  );

  // Procura a turma correspondente ao código presente na aula.
  const turma = turmas.find(
    (item) =>
      item.id === aula.turmaId ||
      item.codigo === aula.turmaId
  );

  // Retorna os dados originais e os nomes para exibição.
  return {
    ...aula,
    minutosRestantes,
    nomeDisciplina:
      disciplina?.nome ||
      disciplina?.nomeDisciplina ||
      aula.disciplinaId ||
      'Disciplina não identificada',
    nomeTurma:
      turma?.turma ||
      turma?.nome ||
      turma?.nomeTurma ||
      aula.turmaId ||
      'Turma não identificada',
  };
}

// Formata a data atual em português brasileiro.
function obterDataAtual() {
  const agora = new Date();

  const data = agora.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  // Deixa a primeira letra da data em maiúscula.
  return data.charAt(0).toUpperCase() + data.slice(1);
}

// Tela principal do professor.
export default function TelaProfessor({
  nome,
  codigoProfessor,
}) {
  const navigation = useNavigation();

  const [listaAulas, setListaAulas] = useState(aulas);
  const [diarios, setDiarios] = useState(diariosIniciais);

  useEffect(() => {
    async function buscarAulas() {
      try {
        const dados = await carregarAulas();
        if (Array.isArray(dados)) {
          setListaAulas(dados);
        }
        const listaDiarios = await carregarDiarios();
        if (Array.isArray(listaDiarios)) {
          setDiarios(listaDiarios);
        }
      } catch (e) {
        // Mantém as aulas em memória se falhar a requisição
      }
    }

    buscarAulas();

    const unsubscribe = navigation.addListener('focus', buscarAulas);
    return unsubscribe;
  }, [navigation]);

  // Obtém a próxima aula do professor.
  const proximaAula = obterProximaAula(codigoProfessor, listaAulas);

  // Complementa os dados da próxima aula, quando existir.
  const dadosProximaAula = proximaAula
    ? obterDadosAula(proximaAula)
    : null;

  // Obtém a data atual no formato usado nos arquivos JSON.
  const agora = new Date();

  const hoje = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, '0'),
    String(agora.getDate()).padStart(2, '0'),
  ].join('-');

  // Filtra as aulas agendadas para hoje.
  const aulasDeHoje = listaAulas.filter((aula) => {
    return (
      aula.professorId === codigoProfessor &&
      normalizarData(aula.data) === hoje &&
      aula.status === 'agendada'
    );
  });

  // Calcula a quantidade de aulas previstas para hoje.
  const quantidadeAulasHoje = aulasDeHoje.length;

  // Conta os diários pendentes do professor.
  const quantidadeDiariosPendentes = diarios.filter((diario) => {
    return (
      diario.professorId === codigoProfessor &&
      diario.status === 'pendente'
    );
  }).length;

  const atalhos = [
    { titulo: 'Calendário', icone: 'calendar-outline', onPress: () => navigation.navigate('Calendario') },
    { titulo: 'Turmas', icone: 'people-outline', onPress: () => navigation.navigate('Turmas') },
    {
      titulo: 'Ementas',
      icone: 'book-outline',
      onPress: () => navigation.navigate('ListaEmentas', { nomeProfessor: nome, codigoProfessor }),
    },
    { titulo: 'Diário', icone: 'create-outline', contador: quantidadeDiariosPendentes, onPress: () => navigation.navigate('Diario') },
    { titulo: 'Solicitações', icone: 'swap-horizontal-outline', onPress: () => navigation.navigate('Solicitacoes') },
    { titulo: 'Avisos', icone: 'notifications-outline', onPress: () => navigation.navigate('Avisos') },
  ];

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      <Saudacao
        nome={nome}
        perfil="Professor"
        direita={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir avisos"
            style={styles.botaoAvisos}
            onPress={() => navigation.navigate('Avisos')}
          >
            <Ionicons name="notifications-outline" size={24} color={CORES.primaria} />
          </Pressable>
        }
      />

      <CartaoDestaque
        titulo="Próxima aula"
        descricao={
          dadosProximaAula
            ? `${dadosProximaAula.nomeDisciplina} · ${dadosProximaAula.nomeTurma}`
            : 'Não há aulas futuras agendadas.'
        }
      >
        {dadosProximaAula ? (
          <>
            <Text style={styles.detalheAula}>
              {formatarDataCurta(dadosProximaAula.data)} às {dadosProximaAula.horario} · Sala {dadosProximaAula.sala}
            </Text>
            <View style={styles.botoesAula}>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.botaoAula, pressed && styles.pressionado]}
                onPress={() =>
                  navigation.navigate('TurmaEspecifica', {
                    turmaId: dadosProximaAula.turmaId,
                    professorId: codigoProfessor,
                  })
                }
              >
                <Ionicons name="people-outline" size={18} color={CORES.primaria} />
                <Text style={styles.textoBotaoAula}>Abrir turma</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.botaoAula, pressed && styles.pressionado]}
                onPress={() => navigation.navigate('NovoDiario')}
              >
                <Ionicons name="create-outline" size={18} color={CORES.primaria} />
                <Text style={styles.textoBotaoAula}>Criar diário</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </CartaoDestaque>

      <View style={styles.resumos}>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.resumo, pressed && styles.pressionado]}
          onPress={() => navigation.navigate('Calendario')}
        >
          <Text style={styles.numeroResumo}>{quantidadeAulasHoje}</Text>
          <Text style={styles.textoResumo}>
            {quantidadeAulasHoje === 1 ? 'aula hoje' : 'aulas hoje'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.resumo, pressed && styles.pressionado]}
          onPress={() => navigation.navigate('Diario')}
        >
          <Text style={[styles.numeroResumo, quantidadeDiariosPendentes > 0 && styles.numeroAlerta]}>
            {quantidadeDiariosPendentes}
          </Text>
          <Text style={styles.textoResumo}>
            {quantidadeDiariosPendentes === 1 ? 'diário pendente' : 'diários pendentes'}
          </Text>
        </Pressable>
      </View>

      <TituloSecao>Acesso rápido</TituloSecao>
      <GradeAtalhos itens={atalhos} colunas={3} />

      <TituloSecao>Hoje</TituloSecao>
      {aulasDeHoje.length === 0 ? (
        <Text style={styles.vazio}>Você não tem aulas agendadas para hoje.</Text>
      ) : (
        aulasDeHoje.map((aula) => {
          const dadosAula = obterDadosAula(aula);
          return (
            <ItemLista
              key={aula.id}
              icone="time-outline"
              titulo={`${aula.horario} · ${dadosAula.nomeDisciplina}`}
              detalhe={`Turma ${dadosAula.nomeTurma} · Sala ${aula.sala}`}
              onPress={() =>
                navigation.navigate('TurmaEspecifica', { turmaId: aula.turmaId, professorId: codigoProfessor })
              }
            />
          );
        })
      )}
    </ScrollView>
  );
}

function formatarDataCurta(data) {
  const [ano, mes, dia] = normalizarData(data).split('-');
  return ano && mes && dia ? `${dia}/${mes}` : data;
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
  botaoAvisos: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: CORES.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detalheAula: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 8,
  },
  botoesAula: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  botaoAula: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 10,
  },
  textoBotaoAula: {
    color: CORES.primaria,
    fontSize: 14,
    fontWeight: '700',
  },
  pressionado: {
    opacity: 0.85,
  },
  resumos: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  resumo: {
    flex: 1,
    backgroundColor: CORES.cartao,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CORES.borda,
    padding: 14,
  },
  numeroResumo: {
    color: CORES.primaria,
    fontSize: 26,
    fontWeight: '800',
  },
  numeroAlerta: {
    color: CORES.alerta,
  },
  textoResumo: {
    color: CORES.textoSecundario,
    fontSize: 13.5,
    marginTop: 2,
  },
  vazio: {
    color: CORES.textoSecundario,
    fontSize: 14,
  },
});
