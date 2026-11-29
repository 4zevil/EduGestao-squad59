import { useVisual } from './Preferencias';
import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { layout, spacing } from '../../styles/theme';

// Componente utilitário para envolver o conteúdo das telas
// mantendo largura máxima proporcional em telas maiores (tablets, navegadores web)
export default function ResponsiveContainer({ children, maxWidth = layout.maxContentWidth, style }) {
  const { visual } = useVisual();
  const { width } = useWindowDimensions();

  return (
    <View style={visual([styles.outerContainer, style])}>
      <View style={visual([styles.innerContainer, { maxWidth: Math.min(width, maxWidth) }])}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    width: '100%',
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    paddingHorizontal: spacing.md,
  },
});
