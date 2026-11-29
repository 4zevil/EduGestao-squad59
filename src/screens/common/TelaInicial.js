import { useVisual } from '../../components/common/Preferencias';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors, spacing, borderRadius } from '../../styles/theme';

export default function TelaInicial({ navigation }) {
  const { visual } = useVisual();
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - spacing.xl * 2, 420);

  return (
    <View style={visual(styles.container)}>
      <View style={visual([styles.card, { width: cardWidth }])}>
        <Text style={visual(styles.title)}>EduGestão</Text>
        <Text style={visual(styles.subtitle)}>Como gostaria de entrar?</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Entrar como professor"
          style={visual(({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ])}
          onPress={() => navigation.navigate('LoginProfessor')}
        >
          <Text style={visual(styles.buttonText)}>Entrar como professor</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Entrar como administrador"
          style={visual(({ pressed }) => [
            styles.button,
            styles.buttonSecondary,
            pressed && styles.buttonPressed,
          ])}
          onPress={() => navigation.navigate('LoginAdm')}
        >
          <Text style={visual([styles.buttonText, styles.buttonTextSecondary])}>Entrar como administrador</Text>
        </Pressable>
      </View>

      <StatusBar style={visual("auto")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  buttonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonTextSecondary: {
    color: colors.primary,
  },
});
