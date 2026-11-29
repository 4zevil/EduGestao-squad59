import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { adaptarCor, PADRAO, validarPreferencias } from '../../utils/preferencias';

const Contexto = createContext(null);
export function PreferenciasProvider({ children }) {
  const [preferencias, setPreferencias] = useState(PADRAO);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState('');
  const [leituras, setLeituras] = useState({});
  const sistema = useColorScheme();
  useEffect(() => {
    let ativo = true;
    AsyncStorage.multiGet(['edugestao.preferencias', 'edugestao.notificacoesLidas'])
      .then(([p, l]) => { if (ativo) { setPreferencias(validarPreferencias(p[1] ? JSON.parse(p[1]) : {})); setLeituras(l[1] ? JSON.parse(l[1]) : {}); } })
      .catch(() => { if (ativo) setErro('Não foi possível recuperar suas preferências.'); })
      .finally(() => { if (ativo) setPronto(true); });
    return () => { ativo = false; };
  }, []);
  async function atualizar(chave, valor) {
    const novas = validarPreferencias({ ...preferencias, [chave]: valor });
    try {
      await AsyncStorage.setItem('edugestao.preferencias', JSON.stringify(novas));
      setPreferencias(novas); setErro('');
    } catch { setErro('Não foi possível salvar a preferência. Tente novamente.'); }
  }
  async function marcarLidas(conta, ids) {
    const novas = { ...leituras, [conta]: [...new Set([...(leituras[conta] || []), ...ids])].slice(-1000) };
    await AsyncStorage.setItem('edugestao.notificacoesLidas', JSON.stringify(novas));
    setLeituras(novas);
  }
  const escuro = preferencias.tema === 'escuro' || (preferencias.tema === 'sistema' && sistema === 'dark');
  const valor = useMemo(() => ({ preferencias, atualizar, escuro, pronto, erro, leituras, marcarLidas }), [preferencias, escuro, pronto, erro, leituras]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
export function usePreferencias() { return useContext(Contexto); }

export function useVisual() {
  const { preferencias, escuro } = usePreferencias();
  const cor = (valor, propriedade = 'color') => adaptarCor(valor, propriedade, escuro, preferencias.contraste);
  function visual(entrada) {
    if (!entrada) return entrada;
    if (typeof entrada === 'function') return estado => visual(entrada(estado));
    const estilo = StyleSheet.flatten(entrada);
    if (!estilo) return entrada;
    return Object.fromEntries(Object.entries(estilo).map(([chave, valor]) => {
      if (chave.toLowerCase().includes('color')) return [chave, cor(valor, chave)];
      if (preferencias.textoAmpliado && ['fontSize', 'lineHeight'].includes(chave) && typeof valor === 'number') return [chave, Math.round(valor * 1.2)];
      return [chave, valor];
    }));
  }
  return { visual, cor };
}
