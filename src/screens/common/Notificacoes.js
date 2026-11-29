import { useVisual } from '../../components/common/Preferencias';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useNotificacoes from '../../utils/useNotificacoes';
import { usePreferencias } from '../../components/common/Preferencias';

export default function Notificacoes({ route, navigation }) {
  const { visual, cor: corVisual } = useVisual();
  const { perfil, codigo } = route.params || {};
  const { itens, erro, carregando, atualizar } = useNotificacoes(perfil, codigo);
  const { leituras, marcarLidas } = usePreferencias();
  const conta = perfil + ':' + (codigo || '');
  const [erroLeitura, setErroLeitura] = React.useState('');
  const [salvando, setSalvando] = React.useState(false);
  async function marcar(ids) {
    setSalvando(true);
    try { await marcarLidas(conta, ids); setErroLeitura(''); return true; }
    catch { setErroLeitura('Não foi possível salvar a leitura. Tente novamente.'); return false; }
    finally { setSalvando(false); }
  }
  return <ScrollView style={visual(styles.tela)} contentContainerStyle={visual(styles.conteudo)}>
    <Text style={visual(styles.descricao)}>Solicitações e atualizações do seu perfil.</Text>
    {perfil === 'professor' && <Pressable accessibilityRole="button" style={visual(styles.acao)} onPress={() => navigation.navigate('Avisos')}><Text style={visual(styles.link)}>Ver avisos e aulas de hoje</Text></Pressable>}
    <Pressable accessibilityRole="button" onPress={atualizar} style={visual(styles.acao)}><Text style={visual(styles.link)}>Atualizar</Text></Pressable>
    {carregando ? <ActivityIndicator accessibilityLabel="Atualizando notificações" /> : erro ? <Text accessibilityRole="alert" style={visual(styles.erro)}>{erro}</Text> : <>
      {itens.length > 0 && <Pressable accessibilityRole="button" disabled={salvando} onPress={() => marcar(itens.map(i => i.id))} style={visual(styles.acao)}><Text style={visual(styles.link)}>Marcar todas como lidas</Text></Pressable>}
      {!itens.length && <Text style={visual(styles.nome)}>Nenhuma notificação no momento.</Text>}
      {itens.map(item => {
        const lida = (leituras[conta] || []).includes(item.id);
        return <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.titulo + (lida ? ', lida' : ', não lida')} style={visual(styles.cartao)} disabled={salvando}
          onPress={async () => { if (await marcar([item.id])) navigation.navigate(item.rota); }}>
          <Ionicons name={lida ? 'checkmark-circle-outline' : 'notifications-outline'} size={24} color={corVisual("#2457C5")} />
          <View style={visual(styles.flex)}><Text style={visual(styles.nome)}>{item.titulo}</Text><Text style={visual(styles.descricao)}>{item.detalhe}</Text><Text style={visual(styles.link)}>{lida ? 'Lida' : 'Não lida'}</Text></View>
        </Pressable>;
      })}
    </>}
    {erroLeitura ? <Text accessibilityRole="alert" style={visual(styles.erro)}>{erroLeitura}</Text> : null}
  </ScrollView>;
}
const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F4F7FC' }, conteudo: { padding: 16, gap: 12, paddingBottom: 32 },
  descricao: { fontSize: 14, color: '#5B6B84', lineHeight: 21 }, nome: { color: '#172B4D', fontSize: 16, fontWeight: '600' },
  acao: { minHeight: 48, justifyContent: 'center' }, link: { color: '#2457C5', fontSize: 14, paddingVertical: 4 },
  cartao: { flexDirection: 'row', padding: 16, gap: 12, borderRadius: 12, backgroundColor: '#FFFFFF' }, flex: { flex: 1, gap: 6 }, erro: { color: '#B42318', fontSize: 16 },
});
