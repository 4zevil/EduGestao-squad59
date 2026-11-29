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
import { Ionicons } from '@expo/vector-icons';

import administradores from '../../data/administradores.json';
import { autenticarAdministrador } from '../../utils/autenticacaoAdm';
import { colors, spacing, borderRadius, layout } from '../../styles/theme';

const setores = [
  { valor: 'DI', rotulo: 'D.I' },
  { valor: 'GUE', rotulo: 'G.U.E' },
];

export default function LoginAdm({ navigation }) {
  const { width } = useWindowDimensions();
  const formWidth = Math.min(width - spacing.lg * 2, layout.maxFormWidth);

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
        contentContainerStyle={styles.scrollContainer}
      >
        <View style={[styles.card, { width: formWidth }]}>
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
            placeholder="Digite seu código (ex: ADMDI001)"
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
            <Ionicons name={opcoesAbertas ? 'chevron-up' : 'chevron-down'} size={18} color="#555" />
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
            accessibilityLabel="Entrar"
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={entrar}
          >
            <Text style={styles.buttonText}>Entrar</Text>
          </Pressable>

          {navigation && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Acessar como professor"
              style={styles.switchButton}
              onPress={() => navigation.navigate('LoginProfessor')}
            >
              <Text style={styles.switchButtonText}>É professor? Acesse por aqui</Text>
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
  select: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    backgroundColor: '#fff',
  },
  selectText: {
    fontSize: 16,
    color: colors.textPrimary,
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
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    marginTop: -spacing.xs,
    marginBottom: spacing.md,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  option: {
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
