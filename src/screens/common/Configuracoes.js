import { useVisual } from '../../components/common/Preferencias';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferencias } from '../../components/common/Preferencias';

export default function Configuracoes({ route, navigation, aoSair }) {
  const { visual, cor: corVisual } = useVisual();
  const { preferencias, atualizar, pronto, erro } = usePreferencias();
  const { perfil, nome, codigo } = route.params || {};
  const [salvando, setSalvando] = React.useState(false);
  async function alterar(chave, valor) { setSalvando(true); await atualizar(chave, valor); setSalvando(false); }
  function opcao(chave, titulo, descricao) {
    return <View style={visual(styles.linha)}><View style={visual(styles.flex)}><Text style={visual(styles.nome)}>{titulo}</Text><Text style={visual(styles.descricao)}>{descricao}</Text></View>
      <Switch accessibilityLabel={titulo} disabled={!pronto || salvando} value={preferencias[chave]} onValueChange={v => alterar(chave, v)} /></View>;
  }
  return <ScrollView style={visual(styles.tela)} contentContainerStyle={visual(styles.conteudo)}>
    <Text style={visual(styles.secao)}>Perfil</Text>
    <View style={visual(styles.cartao)}>
      <Ionicons name="person-circle-outline" size={40} color={corVisual("#2457C5")} />
      <Text style={visual(styles.nome)}>{nome || 'Usuário'}</Text>
      <Text style={visual(styles.descricao)}>{perfil === 'professor' ? 'Professor' : perfil === 'DI' ? 'Diretoria de Inspeção' : 'Gestão de Unidades Escolares'}</Text>
      {codigo ? <Text style={visual(styles.descricao)}>Código: {codigo}</Text> : null}
      <Text style={visual(styles.descricao)}>Dados cadastrais gerenciados pela administração.</Text>
    </View>
    <Text style={visual(styles.secao)}>Aparência</Text>
    <View style={visual(styles.cartao)}>
      {['sistema', 'claro', 'escuro'].map(tema => <Pressable key={tema} accessibilityRole="radio" accessibilityState={{ checked: preferencias.tema === tema, disabled: !pronto || salvando }} disabled={!pronto || salvando} onPress={() => alterar('tema', tema)} style={visual(styles.linha)}>
        <Text style={visual(styles.nome)}>{tema === 'sistema' ? 'Usar tema do dispositivo' : tema === 'claro' ? 'Modo claro' : 'Modo escuro'}</Text>
        <Ionicons name={preferencias.tema === tema ? 'radio-button-on' : 'radio-button-off'} size={24} color={corVisual("#2457C5")} />
      </Pressable>)}
    </View>
    <Text style={visual(styles.secao)}>Acessibilidade</Text>
    <View style={visual(styles.cartao)}>{opcao('textoAmpliado', 'Texto ampliado', 'Aumenta o texto nas telas do aplicativo.')}{opcao('contraste', 'Contraste reforçado', 'Reforça textos e contornos de campos.')}</View>
    <Text style={visual(styles.secao)}>Geral</Text>
    <View style={visual(styles.cartao)}>{opcao('indicadores', 'Indicador de notificações', 'Mostra a quantidade de itens não lidos no sino.')}
      <Text style={visual(styles.descricao)}>Preferências salvas apenas neste dispositivo. As notificações são atualizadas ao abrir o painel; não são notificações push.</Text>
    </View>
    {erro ? <Text accessibilityRole="alert" style={visual(styles.erro)}>{erro}</Text> : null}
    <Pressable accessibilityRole="button" accessibilityLabel="Sair da conta" style={visual(styles.sair)} onPress={() => { aoSair(); navigation.reset({ index: 0, routes: [{ name: 'Inicio' }] }); }}>
      <Ionicons name="log-out-outline" size={24} color={corVisual("#B42318")} /><Text style={visual(styles.erro)}>Sair da conta</Text>
    </Pressable>
  </ScrollView>;
}
const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F4F7FC' }, conteudo: { padding: 16, gap: 12, paddingBottom: 32 },
  secao: { fontSize: 16, fontWeight: '700', color: '#172B4D', marginTop: 8 },
  cartao: { padding: 16, backgroundColor: '#FFFFFF', borderRadius: 12, gap: 8 },
  nome: { fontSize: 16, fontWeight: '600', color: '#172B4D', flexShrink: 1 },
  descricao: { fontSize: 14, color: '#5B6B84', lineHeight: 21 },
  linha: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 8 },
  flex: { flex: 1 }, erro: { color: '#B42318', fontSize: 16 },
  sair: { minHeight: 52, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, marginTop: 20 },
});
