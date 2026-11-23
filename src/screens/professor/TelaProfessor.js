// Importa os recursos necessários do React e React Native.
import React, { useState, useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

// Permite acessar as rotas de navegação do aplicativo.
import { useNavigation } from '@react-navigation/native';
import {
  spacing,
  layout,
  breakpoints,
} from '../../styles/theme';

// Importa os dados utilizados no dashboard.
import aulas from '../../data/aulas.json';
import turmas from '../../data/turmas.json';
import disciplinas from '../../data/disciplinas.json';
import diarios from '../../data/diarios.json';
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
  onSair,
}) {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
const isTabletOrDesktop = width >= breakpoints.tablet;

  // Controla a exibição da tela provisória de notificações.
  const [mostrarNotificacoes, setMostrarNotificacoes] = useState(false);
  const [listaAulas, setListaAulas] = useState(aulas);

  useEffect(() => {
    async function buscarAulas() {
      try {
        const dados = await carregarAulas();
        if (Array.isArray(dados)) {
          setListaAulas(dados);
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

  // Define os atalhos e suas respectivas rotas.
  const atalhosNavegacao = [
    { titulo: 'Calendário', rota: 'Calendario' },
    { titulo: 'Turmas', rota: 'Turmas' },

    // Acesso temporário para visualizar a ementa específica.
    { titulo: 'Ementas', rota: 'ListaEmentas' },

    { titulo: 'Diário', rota: 'Diario' },
    { titulo: 'Solicitações', rota: 'Solicitacoes' },
    { titulo: 'Avisos', rota: 'EmConstrucao' },
  ];

  // Exibe uma tela provisória quando o professor abre as notificações.
  if (mostrarNotificacoes) {
    return (
      <View style={styles.telaNotificacoes}>
        <Text style={styles.tituloNotificacoes}>
          Notificações
        </Text>

        <Text style={styles.textoNotificacoes}>
          A área de notificações estará disponível em breve.
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar ao início"
          style={({ pressed }) => [
  styles.button,
  pressed && styles.botaoAtalhoPressed,
]}
          onPress={() => setMostrarNotificacoes(false)}
        >
          <Text style={styles.buttonText}>
            Voltar ao início
          </Text>
        </Pressable>
      </View>
    );
  }

  // Renderiza o dashboard principal do professor.
  // O calendário não é mais exibido diretamente nesta tela.
  return (
    <ScrollView
  style={styles.container}
  contentContainerStyle={styles.scrollContent}
  keyboardShouldPersistTaps="handled"
>
  <View
    style={[
      styles.mainWrapper,
      isTabletOrDesktop && styles.mainWrapperWide,
    ]}
  >
      {/* Cabeçalho com o nome, a data e as notificações. */}
      <View style={styles.cabecalho}>
        <View style={styles.informacoesProfessor}>
          <Text style={styles.message}>
            Olá, {nome}
          </Text>

          <Text style={styles.data}>
            {obterDataAtual()}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir notificações"
          style={styles.botaoNotificacoes}
          onPress={() => setMostrarNotificacoes(true)}
        >
          <Text style={styles.iconeNotificacoes}>
            ♧
          </Text>
        </Pressable>
      </View>

      {/* Card que apresenta as informações da próxima aula. */}
      <View style={styles.cardProximaAula}>
        <Text style={styles.tituloCard}>
          Próxima aula
        </Text>

        {dadosProximaAula ? (
          <>
            <Text style={styles.textoCard}>
              {dadosProximaAula.minutosRestantes > 60
                ? `Faltam ${Math.floor(
                    dadosProximaAula.minutosRestantes / 60
                  )}h ${
                    dadosProximaAula.minutosRestantes % 60
                  }min para a aula`
                : `Faltam ${dadosProximaAula.minutosRestantes} minutos para a aula`}
            </Text>

            <Text style={styles.nomeDisciplina}>
              {dadosProximaAula.nomeDisciplina}
            </Text>

            <Text style={styles.textoCard}>
              Turma: {dadosProximaAula.nomeTurma}
            </Text>

            <Text style={styles.textoCard}>
              Horário: {dadosProximaAula.horario}
            </Text>

            <Text style={styles.textoCard}>
              Sala: {dadosProximaAula.sala}
            </Text>
          </>
        ) : (
          <Text style={styles.textoCard}>
            Não há aulas futuras agendadas.
          </Text>
        )}
      </View>
            {/* Resumo das informações do professor. */}
      <View
        style={[
          styles.gridResumo,
          isTabletOrDesktop && styles.gridResumoWide,
        ]}
      >
        <View
          style={[
            styles.cardResumo,
            isTabletOrDesktop && styles.cardResumoHalf,
          ]}
        >
          <Text style={styles.tituloResumo}>
            Aulas de hoje
          </Text>

          <Text style={styles.numeroResumo}>
            {quantidadeAulasHoje}
          </Text>

          <Text style={styles.textoCard}>
            {quantidadeAulasHoje === 1
              ? 'aula agendada'
              : 'aulas agendadas'}
          </Text>
        </View>

        <View
          style={[
            styles.cardResumo,
            isTabletOrDesktop && styles.cardResumoHalf,
          ]}
        >
          <Text style={styles.tituloResumo}>
            Diários pendentes
          </Text>

          <Text style={styles.numeroResumo}>
            {quantidadeDiariosPendentes}
          </Text>

          <Text style={styles.textoCard}>
            {quantidadeDiariosPendentes === 1
              ? 'diário para preencher'
              : 'diários para preencher'}
          </Text>
        </View>
      </View>
      {/* Atalhos para as funcionalidades do professor. */}
      <View style={styles.secaoAcessoRapido}>
        <Text style={styles.tituloSecao}>
          Acesso rápido
        </Text>

        <View
  style={[
    styles.gradeAtalhos,
    isTabletOrDesktop && styles.gradeAtalhosWide,
  ]}
>
          {atalhosNavegacao.map((item) => (
            <Pressable
              key={item.titulo}
              style={({ pressed }) => [
  styles.botaoAtalho,
  isTabletOrDesktop && styles.botaoAtalhoWide,
  pressed && styles.botaoAtalhoPressed,
]}
accessibilityRole="button"
accessibilityLabel={item.titulo}
              onPress={() => {
  if (item.rota === 'ListaEmentas') {
    // Envia o nome e o código do professor para a tela de ementas.
    navigation.navigate('ListaEmentas', {
      nomeProfessor: nome,
      codigoProfessor: codigoProfessor,
    });
  } else {
    // Mantém a navegação normal dos outros atalhos.
    navigation.navigate(item.rota);
  }
}}
            >
              <Text style={styles.textoAtalho}>
                {item.titulo}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Lista as aulas agendadas para hoje. */}
      <View style={styles.secaoHoje}>
        <Text style={styles.tituloSecao}>
          Hoje
        </Text>

        {aulasDeHoje.length === 0 ? (
          <Text style={styles.textoCard}>
            Você não tem aulas agendadas para hoje.
          </Text>
        ) : (
          aulasDeHoje.map((aula) => {
            const dadosAula = obterDadosAula(aula);

            return (
              <View
                key={aula.id}
                style={styles.cardAula}
              >
                <Text style={styles.nomeDisciplina}>
                  {dadosAula.nomeDisciplina}
                </Text>

                <Text style={styles.textoCard}>
                  Turma: {dadosAula.nomeTurma}
                </Text>

                <Text style={styles.textoCard}>
                  Horário: {aula.horario}
                </Text>

                <Text style={styles.textoCard}>
                  Sala: {aula.sala}
                </Text>
              </View>
            );
          })
        )}
      </View>

      {/* Botão para encerrar a sessão do professor. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sair da conta do professor"
        style={({ pressed }) => [
  styles.button,
  pressed && styles.botaoAtalhoPressed,
]}
        onPress={onSair}
      >
        <Text style={styles.buttonText}>
          Sair
        </Text>
      </Pressable>
        </View>
    </ScrollView>
  );
}

// Estilos das telas e dos componentes do dashboard.
const styles = StyleSheet.create({
  // Área principal do dashboard.
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // Espaçamento interno do conteúdo rolável.
  scrollContent: {
  flexGrow: 1,
  paddingVertical: spacing.lg,
  paddingHorizontal: spacing.md,
  alignItems: 'center',
},

mainWrapper: {
  width: '100%',
  maxWidth: layout.maxContentWidth,
},

mainWrapperWide: {
  paddingHorizontal: spacing.md,
},

  // Cabeçalho do professor.
  cabecalho: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  informacoesProfessor: {
    flex: 1,
  },

  message: {
    fontSize: 26,
    textAlign: 'left',
    color: '#222',
    fontWeight: 'bold',
  },

  data: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },

  // Botão de notificações.
  botaoNotificacoes: {
    backgroundColor: '#E8EEFA',
    padding: 14,
    borderRadius: 12,
    marginLeft: 12,
  },

  iconeNotificacoes: {
    fontSize: 22,
    color: '#2457C5',
  },

  // Card da próxima aula.
  cardProximaAula: {
    backgroundColor: '#E8EEFA',
    padding: 18,
    borderRadius: 14,
    marginTop: 28,
  },

  tituloCard: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 12,
  },

  nomeDisciplina: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 8,
  },

  textoCard: {
    fontSize: 16,
    color: '#444',
    marginBottom: 6,
  },

  // Cards de resumo.
  cardResumo: {
    backgroundColor: '#F3F5F9',
    padding: 18,
    borderRadius: 14,
    marginTop: 16,
  },
    gridResumo: {
    width: '100%',
  },

  gridResumoWide: {
    flexDirection: 'row',
    gap: spacing.md,
  },

  cardResumoHalf: {
    flex: 1,
  },

  tituloResumo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#444',
  },

  numeroResumo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2457C5',
    marginTop: 8,
  },

  // Seção de atalhos.
  secaoAcessoRapido: {
    marginTop: 28,
  },

  gradeAtalhos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gradeAtalhosWide: {
    justifyContent: 'flex-start',
    gap: spacing.md,
  },
  botaoAtalho: {
    width: '48%',
    backgroundColor: '#E8EEFA',
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
    botaoAtalhoPressed: {
    opacity: 0.75,
  },

  botaoAtalhoWide: {
    width: '31%',
  },

  textoAtalho: {
    color: '#2457C5',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  // Seção das aulas do dia.
  secaoHoje: {
    marginTop: 28,
    marginBottom: 24,
  },

  tituloSecao: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 14,
  },

  cardAula: {
    backgroundColor: '#F3F5F9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },

  // Botão de sair da conta.
  button: {
    alignSelf: 'center',
    backgroundColor: '#2457C5',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
    marginTop: 28,
    marginBottom: 16,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Tela provisória de notificações.
  telaNotificacoes: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    justifyContent: 'center',
  },

  tituloNotificacoes: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 16,
    textAlign: 'center',
  },

  textoNotificacoes: {
    fontSize: 16,
    color: '#444',
    textAlign: 'center',
    marginBottom: 24,
  },
});