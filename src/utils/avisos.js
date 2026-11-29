import { Alert, Platform } from 'react-native';

// Mostra um aviso ao usuário. No navegador o Alert do React Native não aparece,
// então usa o alerta nativo da página.
export function mostrarAviso(titulo, mensagem = '', aoFechar) {
  if (Platform.OS === 'web') {
    window.alert(mensagem ? `${titulo}\n\n${mensagem}` : titulo);
    if (aoFechar) aoFechar();
    return;
  }

  Alert.alert(
    titulo,
    mensagem,
    aoFechar ? [{ text: 'OK', onPress: aoFechar }] : undefined
  );
}
