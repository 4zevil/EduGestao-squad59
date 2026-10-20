import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const enderecoPadrao =
  Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
const apiUrl = (process.env.EXPO_PUBLIC_API_URL || enderecoPadrao).replace(/\/+$/, '');

export default function App() {
  const [cpf, setCpf] = useState('');
  const [codigo, setCodigo] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [nomeProfessor, setNomeProfessor] = useState(null);

  async function entrar() {
    if (!cpf.trim() || !codigo.trim()) {
      setErro('Por favor, preencha o CPF e o código.');
      return;
    }

    setCarregando(true);
    setErro('');

    try {
      const resposta = await fetch(`${apiUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cpf: cpf.trim(), codigo: codigo.trim() }),
      });
      const dados = await resposta.json();

      if (resposta.ok && dados.success && dados.professor?.nome) {
        setCodigo('');
        setNomeProfessor(dados.professor.nome);
      } else {
        setErro(dados.message || 'CPF ou código incorretos.');
      }
    } catch {
      setErro('Não foi possível conectar ao servidor. Verifique o endereço e tente novamente.');
    } finally {
      setCarregando(false);
    }
  }

  function sair() {
    setNomeProfessor(null);
    setCpf('');
    setCodigo('');
    setErro('');
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {nomeProfessor ? (
        <>
          <Text style={styles.welcomeText}>Bem-vindo(a),</Text>
          <Text style={styles.nameText}>{nomeProfessor}!</Text>

          <TouchableOpacity style={styles.logoutButton} onPress={sair}>
            <Text style={styles.logoutButtonText}>Sair</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.form}>
          <Text style={styles.title}>Portal do Professor</Text>

          <TextInput
            accessibilityLabel="CPF"
            style={styles.input}
            placeholder="CPF"
            placeholderTextColor="#888"
            keyboardType="numeric"
            autoComplete="off"
            maxLength={14}
            value={cpf}
            onChangeText={setCpf}
          />

          <TextInput
            accessibilityLabel="Código de Acesso"
            style={styles.input}
            placeholder="Código de Acesso"
            placeholderTextColor="#888"
            secureTextEntry
            autoCapitalize="characters"
            autoCorrect={false}
            value={codigo}
            onChangeText={setCodigo}
          />

          {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

          <TouchableOpacity
            style={styles.button}
            onPress={entrar}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Entrar</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
      <StatusBar style="light" />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  form: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 30,
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#007acc',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: '#ff8888',
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 22,
    color: '#aaa',
  },
  nameText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007acc',
    marginBottom: 40,
    textAlign: 'center',
  },
  logoutButton: {
    width: '60%',
    height: 45,
    backgroundColor: '#d9534f',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
