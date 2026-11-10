
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';

import professores from './data/professores.json';
import { autenticarProfessor } from './utils/autenticacaoProf';

// Tela responsável pela autenticação do professor.
export default function LoginProfessor({ onEntrar, onAcessoAdministrador }) {
  // Armazena os dados digitados e as mensagens de erro.
  const [codigo, setCodigo] = useState('');
  const [cpf, setCpf] = useState('');
  const [erro, setErro] = useState('');

  // Verifica os dados informados pelo professor.
  function entrar() {
    setErro('');

    if (!codigo.trim() || !cpf.trim()) {
      setErro('Preencha o código do professor e o CPF.');
      return;
    }

    // Consulta a função de autenticação.
    const professor = autenticarProfessor({ codigo, cpf }, professores);

    if (!professor) {
      setErro('Código do professor ou CPF inválidos.');
      return;
    }

    // Informa ao App.js que o professor foi autenticado.
    onEntrar(professor);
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
        <Text style={styles.title}>Login do Professor</Text>

        <Text style={styles.subtitle}>
          Informe seus dados para continuar.
        </Text>

        <Text style={styles.label}>Código do professor</Text>

        <TextInput
          accessibilityLabel="Código do professor"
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
          onSubmitEditing={entrar}
          returnKeyType="done"
        />

        {erro ? (
          <Text style={styles.error}>{erro}</Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={entrar}
        >
          <Text style={styles.buttonText}>Entrar</Text>
        </Pressable>
        {onAcessoAdministrador && (
          <Pressable
            accessibilityRole="button"
            style={styles.botaoAdministrador}
            onPress={onAcessoAdministrador}
          >
            <Text style={styles.textoAdministrador}>Entrar como administrador</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Estilos do formulário de login.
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
  botaoAdministrador: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  textoAdministrador: {
    color: '#2457C5',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
