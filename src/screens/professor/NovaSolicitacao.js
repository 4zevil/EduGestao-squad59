import { useVisual } from '../../components/common/Preferencias';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { CampoTexto } from '../../components/common/Campos';
import { mostrarAviso } from '../../utils/avisos';

import aulasIniciais from '../../data/aulas.json';
import { carregarAulas } from '../../utils/aulasStorage';
import { dataValida, formatarData, horarioValido } from '../../utils/inputMask';
import turmas from '../../data/turmas.json';
import disciplinas from '../../data/disciplinas.json';

import { adicionarSolicitacao, carregarSolicitacoes } from '../../utils/solicitacoesStorage';

import {
  colors,
  spacing,
  borderRadius,
  breakpoints,
} from '../../styles/theme';

export default function NovaSolicitacao({ navigation, professor }) {
  const { visual } = useVisual();
  const { width } = useWindowDimensions();
  const isTabletOrDesktop = width >= breakpoints.tablet;

  const [tipo, setTipo] = useState('reposicao');
  const [aulaSelecionada, setAulaSelecionada] = useState(null);
  const [novaData, setNovaData] = useState('');
  const [novoHorario, setNovoHorario] = useState('');
  const [motivo, setMotivo] = useState('');
  const [aulas, setAulas] = useState(aulasIniciais);

  useEffect(() => {
    carregarAulas()
      .then((lista) => {
        if (Array.isArray(lista)) setAulas(lista);
      })
      .catch(() => {});
  }, []);
  const aulasDisponiveis = aulas.filter(

  (aula) =>
    aula.professorId === professor.codigo &&
    aula.status === 'agendada'
);
    async function enviarSolicitacao() {
  if (!aulaSelecionada || !novaData.trim() || !novoHorario.trim() || !motivo.trim()) {
    mostrarAviso('Atenção', 'Preencha todos os campos e selecione uma aula.');
    return;
  }
  if (!dataValida(novaData)) {
    mostrarAviso('Data inválida', 'Informe a nova data no formato DD/MM/AAAA.');
    return;
  }
  if (!horarioValido(novoHorario)) {
    mostrarAviso('Horário inválido', 'Informe o novo horário no formato HH:MM.');
    return;
  }

  try {
    const todasSolicitacoes = await carregarSolicitacoes();

    const maiorNumero = todasSolicitacoes.reduce((maior, item) => {
      const numero = Number(item.id.replace('SOL', '')) || 0;
      return Math.max(maior, numero);
    }, 0);

    const novaSolicitacao = {
      id: `SOL${String(maiorNumero + 1).padStart(3, '0')}`,
      professorId: professor.codigo,
      tipo,
      aulaId: aulaSelecionada,
      novaData,
      novoHorario,
      motivo: motivo.trim(),
      status: 'pendente',
    };

    await adicionarSolicitacao(novaSolicitacao);

    mostrarAviso('Sucesso', 'Solicitação enviada com sucesso.');

    navigation.goBack();
  } catch (erro) {
    mostrarAviso('Erro', erro.message);
  }
}


  return (
    <ScrollView style={visual(styles.container)}>
      <View style={visual([styles.conteudo, isTabletOrDesktop && styles.conteudoWide])}>
        <Text style={visual(styles.label)}>Tipo de solicitação</Text>

<View style={visual(styles.opcoesTipo)}>
  <Pressable
    style={visual([
      styles.opcaoTipo,
      tipo === 'reposicao' && styles.opcaoSelecionada,
    ])}
    onPress={() => setTipo('reposicao')}
  >
    <Text
      style={visual([
        styles.textoOpcao,
        tipo === 'reposicao' && styles.textoOpcaoSelecionada,
      ])}
    >
      Reposição de aula
    </Text>
  </Pressable>

  <Pressable
    style={visual([
      styles.opcaoTipo,
      tipo === 'antecipacao' && styles.opcaoSelecionada,
    ])}
    onPress={() => setTipo('antecipacao')}
  >
    <Text
      style={visual([
        styles.textoOpcao,
        tipo === 'antecipacao' && styles.textoOpcaoSelecionada,
      ])}
    >
      Antecipação de aula
    </Text>
  </Pressable>

</View>
      <Text style={visual(styles.label)}>Aula que deseja alterar</Text>


{aulasDisponiveis.length === 0 ? (
  <Text style={visual(styles.textoVazio)}>
    Não existem aulas agendadas disponíveis.
  </Text>
) : (
  aulasDisponiveis.map((aula) => {
    const turma = turmas.find((item) => item.id === aula.turmaId);
    const disciplina = disciplinas.find(
      (item) => item.id === aula.disciplinaId
    );

    const selecionada = aulaSelecionada === aula.id;



    return (
      <Pressable
        key={aula.id}
        style={visual([
          styles.cardAula,
          selecionada && styles.cardAulaSelecionada,
        ])}
        onPress={() => setAulaSelecionada(aula.id)}
      >
        <Text style={visual(styles.nomeDisciplina)}>
          {disciplina?.nome || 'Disciplina não encontrada'}
        </Text>

        <Text style={visual(styles.detalheAula)}>
          Turma: {turma?.turma || 'Não encontrada'}
        </Text>

        <Text style={visual(styles.detalheAula)}>
          Data: {formatarData(aula.data)} · Horário: {aula.horario}
        </Text>
      </Pressable>
    );
  })
)}

<CampoTexto
  rotulo="Nova data"
  mascara="data"
  value={novaData}
  onChangeText={setNovaData}
/>

<CampoTexto
  rotulo="Novo horário"
  mascara="hora"
  value={novoHorario}
  onChangeText={setNovoHorario}
/>

<CampoTexto
  rotulo="Motivo da solicitação"
  placeholder="Explique o motivo da solicitação..."
  value={motivo}
  onChangeText={setMotivo}
  multiline
/>
<Pressable
  style={visual(styles.botaoEnviar)}
  onPress={enviarSolicitacao}
>
  <Text style={visual(styles.textoBotaoEnviar)}>
    Enviar solicitação
  </Text>
</Pressable>
</View>

    </ScrollView>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  conteudo: {
    padding: spacing.lg,
  },
  conteudoWide: {
    width: '80%',
    alignSelf: 'center',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  label: {
  fontSize: 16,
  fontWeight: '600',
  color: colors.textPrimary,
  marginBottom: spacing.sm,
},
input: {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: borderRadius.md,
  paddingHorizontal: spacing.md,
  paddingVertical: spacing.sm,
  fontSize: 15,
  color: colors.textPrimary,
  marginBottom: spacing.lg,
},
inputMotivo: {
  minHeight: 100,
},
opcoesTipo: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: spacing.sm,
  marginBottom: spacing.lg,
},
opcaoTipo: {
  flex: 1,
  minWidth: 140,
  padding: spacing.md,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: borderRadius.md,
  backgroundColor: colors.surface,
  alignItems: 'center',
},
opcaoSelecionada: {
  backgroundColor: colors.primaryLight,
  borderColor: colors.primary,
},
textoOpcao: {
  color: colors.textPrimary,
  fontWeight: '500',
},
textoOpcaoSelecionada: {
  color: colors.primary,
  fontWeight: 'bold',
},
textoVazio: {
  color: colors.textSecondary,
  marginBottom: spacing.lg,
},
cardAula: {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: borderRadius.md,
  padding: spacing.md,
  marginBottom: spacing.sm,
},
cardAulaSelecionada: {
  borderColor: colors.primary,
  backgroundColor: colors.primaryLight,
},
nomeDisciplina: {
  fontSize: 16,
  fontWeight: 'bold',
  color: colors.textPrimary,
  marginBottom: spacing.xs,
},
detalheAula: {
  fontSize: 14,
  color: colors.textSecondary,
  marginTop: spacing.xs,
},
textoVazio: {
  color: colors.textSecondary,
  marginBottom: spacing.lg,
},
cardAula: {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: borderRadius.md,
  padding: spacing.md,
  marginBottom: spacing.sm,
},
cardAulaSelecionada: {
  borderColor: colors.primary,
  backgroundColor: colors.primaryLight,
},
nomeDisciplina: {
  fontSize: 16,
  fontWeight: 'bold',
  color: colors.textPrimary,
  marginBottom: spacing.xs,
},
detalheAula: {
  fontSize: 14,
  color: colors.textSecondary,
  marginTop: spacing.xs,
},
botaoEnviar: {
  backgroundColor: colors.primary,
  padding: spacing.md,
  borderRadius: borderRadius.md,
  alignItems: 'center',
  marginTop: spacing.sm,
  marginBottom: spacing.xl,
},
textoBotaoEnviar: {
  color: colors.surface,
  fontSize: 16,
  fontWeight: 'bold',
},
});