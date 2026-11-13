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
  useWindowDimensions,
} from 'react-native';

import professores from '../../data/professores.json';
import { autenticarProfessor } from '../../utils/autenticacaoProf';
import { colors, spacing, borderRadius, layout } from '../../styles/theme';

// Tela responsável pela autenticação do professor.
export default function LoginProfessor({ onEntrar, onAcessoAdministrador, navigation }) {
  const { width } = useWindowDimensions();
  const formWidth = Math.min(width - spacing.lg * 2, layout.maxFormWidth);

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
        contentContainerStyle={styles.scrollContainer}
      >
        <View style={[styles.card, { width: formWidth }]}>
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
            placeholder="Digite seu código (ex: PROF123)"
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
            placeholder="Digite seu CPF (apenas números)"
            placeholderTextColor="#777"
            keyboardType="numeric"
            autoComplete="off"
            maxLength={14}
            onSubmitEditing={entrar}
            returnKeyType="done"
          />

          {erro ? <Text style={styles.error}>{erro}</Text> : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Entrar"
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={entrar}
          >
            <Text style={styles.buttonText}>Entrar</Text>
          </Pressable>

          {(navigation || onAcessoAdministrador) && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Acessar como administrador"
              style={styles.switchButton}
              onPress={() => {
                if (onAcessoAdministrador) {
                  onAcessoAdministrador();
                } else {
                  navigation.navigate('LoginAdm');
                }
              }}
            >
              <Text style={styles.switchButtonText}>
                É administrador? Acesse por aqui
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    marginBottom: spacing.xs,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: '#fff',
  },
  error: {
    color: colors.error,
    marginBottom: spacing.md,
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: spacing.md,
    alignItems: 'center',
    padding: spacing.xs,
  },
  switchButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
