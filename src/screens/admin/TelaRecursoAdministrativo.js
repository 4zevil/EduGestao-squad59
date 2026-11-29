import { useVisual } from '../../components/common/Preferencias';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import escolas from '../../data/escolas.json';

import turmas from '../../data/turmas.json';

const recursos = {
  TurmasAdministrativas: {
    titulo: 'Turmas',
    descricao: 'Turmas cadastradas na rede.',
    itens: turmas.map((turma) => ({
      id: turma.id,
      titulo: turma.turma,
      detalhe: `${turma.alunos} alunos · ${turma.sala}`,
    })),
    vazio: 'Nenhuma turma cadastrada.',
  },
  EscolasAdministrativas: {
    titulo: 'Escolas',
    descricao: 'Escolas cadastradas na rede.',
    itens: escolas.map((escola) => ({
      id: escola.id,
      titulo: escola.nome,
      detalhe: escola.id,
    })),
    vazio: 'Nenhuma escola cadastrada.',
  },
};

export default function TelaRecursoAdministrativo({ route }) {
  const { visual } = useVisual();
  if (route.name === 'DadosAcademicos') {
    return (
      <View style={visual(styles.container)}>
        <Text style={visual(styles.titulo)}>Dados acadêmicos</Text>
        <Text style={visual(styles.descricao)}>
          A edição de dados acadêmicos estará disponível em breve.
        </Text>
      </View>
    );
  }

  const recurso = recursos[route.name];

  return (
    <ScrollView style={visual(styles.container)} contentContainerStyle={visual(styles.conteudo)}>
      <Text style={visual(styles.titulo)}>{recurso.titulo}</Text>
      <Text style={visual(styles.descricao)}>{recurso.descricao}</Text>
      {recurso.itens.length === 0 ? (
        <Text style={visual(styles.vazio)}>{recurso.vazio}</Text>
      ) : (
        recurso.itens.map((item) => (
          <View key={item.id} style={visual(styles.card)}>
            <Text style={visual(styles.tituloItem)}>{item.titulo}</Text>
            <Text style={visual(styles.detalheItem)}>{item.detalhe}</Text>
          </View>
        ))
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
    padding: 22,
  },
  titulo: {
    color: '#172B4D',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
  },
  descricao: {
    color: '#63728A',
    fontSize: 15,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E4EAF3',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  tituloItem: {
    color: '#172B4D',
    fontSize: 16,
    fontWeight: '700',
  },
  detalheItem: {
    color: '#63728A',
    fontSize: 14,
    marginTop: 5,
  },
  vazio: {
    color: '#63728A',
    fontSize: 15,
    marginTop: 8,
  },
});
