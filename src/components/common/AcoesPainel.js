import { useVisual } from './Preferencias';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useNotificacoes from '../../utils/useNotificacoes';
import { usePreferencias } from './Preferencias';
export default function AcoesPainel({ navigation, perfil, nome, codigo }) {
  const { visual, cor: corVisual } = useVisual();
  const { itens } = useNotificacoes(perfil, codigo);
  const { preferencias, leituras } = usePreferencias();
  const lidas = leituras[perfil + ':' + (codigo || '')] || [];
  const total = itens.filter(i => !lidas.includes(i.id)).length;
  const parametros = { perfil, nome, codigo };
  return <View style={visual({ flexDirection: 'row', marginRight: 8 })}>
    <Pressable accessibilityRole="button" accessibilityLabel={'Notificações' + (total ? ', ' + total + ' não lidas' : '')} onPress={() => navigation.navigate('Notificacoes', parametros)} style={visual({ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' })}>
      <Ionicons name="notifications-outline" color={corVisual("#2457C5")} size={24} />
      {preferencias.indicadores && total > 0 && <Text style={visual({ position: 'absolute', top: 0, right: 0, backgroundColor: '#B42318', color: '#FFFFFF', borderRadius: 10, paddingHorizontal: 4, fontSize: 11 })}>{total > 99 ? '99+' : total}</Text>}
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Configurações" onPress={() => navigation.navigate('Configuracoes', parametros)} style={visual({ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' })}><Ionicons name="settings-outline" color={corVisual("#2457C5")} size={24} /></Pressable>
  </View>;
}
