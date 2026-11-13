import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import administradores from './data/administradores.json';
import { autenticarAdministrador } from './utils/autenticacaoAdm';

const setores = [
  { valor: 'DI', rotulo: 'D.I' },
  { valor: 'GUE', rotulo: 'G.U.E' },
];

export default function LoginAdm({ navigation }) {
  const [codigo, setCodigo] = useState('');
  const [cpf, setCpf] = useState('');
  const [setor, setSetor] = useState('');
  const [opcoesAbertas, setOpcoesAbertas] = useState(false);
  const [erro, setErro] = useState('');

  function entrar() {
    setErro('');

    if (!codigo.trim() || !cpf.trim() || !setor) {
      setErro('Preencha o código do administrador, o CPF e selecione D.I ou G.U.E.');
      return;
    }

    const administrador = autenticarAdministrador(
      { codigo, cpf, setor },
      administradores.administradores,
    );

    if (!administrador) {
      setErro('Dados inválidos ou acesso não autorizado para a opção selecionada.');
      return;
    }

    navigation.replace(setor, { nome: administrador.nome });
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.container}
      >
        <Text style={styles.title}>Login dos ADMs</Text>
        <Text style={styles.subtitle}>Informe seus dados para continuar.</Text>

        <Text style={styles.label}>Código do administrador</Text>
        <TextInput
          accessibilityLabel="Código do administrador"
          style={styles.input}
          value={codigo}
          onChangeText={(valor) => {
            setCodigo(valor);
            setErro('');
          }}
          placeholder="Digite seu código"
          placeholderTextColor="#777"
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="next"
        />

        <Text style={styles.label}>CPF</Text>
        <TextInput
          accessibilityLabel="CPF"
          style={styles.input}
          value={cpf}
          onChangeText={(valor) => {
            setCpf(valor);
            setErro('');
          }}
          placeholder="Digite seu CPF"
          placeholderTextColor="#777"
          keyboardType="numeric"
          autoComplete="off"
          maxLength={14}
        />

        <Text style={styles.label}>Área de acesso</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Selecionar área de acesso"
          accessibilityState={{ expanded: opcoesAbertas }}
          style={styles.select}
          onPress={() => setOpcoesAbertas(!opcoesAbertas)}
        >
          <Text style={setor ? styles.selectText : styles.placeholder}>
            {setores.find((opcao) => opcao.valor === setor)?.rotulo ?? 'Selecione D.I ou G.U.E'}
          </Text>
          <Text style={styles.arrow}>{opcoesAbertas ? '▲' : '▼'}</Text>
        </Pressable>

        {opcoesAbertas && (
          <View style={styles.options}>
            {setores.map((opcao) => (
              <Pressable
                key={opcao.valor}
                accessibilityRole="button"
                style={styles.option}
                onPress={() => {
                  setSetor(opcao.valor);
                  setOpcoesAbertas(false);
                  setErro('');
                }}
              >
                <Text style={styles.selectText}>{opcao.rotulo}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {erro ? <Text style={styles.error}>{erro}</Text> : null}

        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={entrar}
        >
          <Text style={styles.buttonText}>Entrar</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 32,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 20,
    fontSize: 16,
    color: '#111',
    backgroundColor: '#fff',
  },
  select: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  selectText: {
    fontSize: 16,
    color: '#111',
  },
  placeholder: {
    fontSize: 16,
    color: '#777',
  },
  arrow: {
    color: '#555',
    fontSize: 12,
  },
  options: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    marginTop: -8,
    marginBottom: 16,
    overflow: 'hidden',
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  error: {
    color: '#b42318',
    marginBottom: 16,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#2457C5',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
