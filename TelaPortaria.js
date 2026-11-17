import React, { useState } from 'react';

const TOKEN_API = process.env.EXPO_PUBLIC_API_TOKEN;

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';

// Importação da solicitação governamental
import solicitacoes from './src/data/solicitacoesPortaria.json';

export default function TelaCriarPortaria({ onVoltar }) {

  // Guarda o texto escrito pelo usuário
  const [documento, setDocumento] = useState('');

  // Controla o carregamento do envio
  const [enviando, setEnviando] = useState(false);

  // Obtém a primeira solicitação do JSON
  const solicitacao = solicitacoes[0];

  // Função para enviar o documento
  const enviarPortaria = async () => {

    if (!documento.trim()) {
      Alert.alert(
        'Atenção',
        'Escreva o documento da portaria antes de enviar.'
      );
      return;
    }

    try {

      setEnviando(true);

      const novaPortaria = {
        id: `PORT-${Date.now()}`,
        solicitacaoId: solicitacao?.id,
        titulo: solicitacao?.titulo || 'Nova Portaria',
        documento: documento,
        status: 'Enviado',
        dataEnvio: new Date().toISOString()
      };

      // Envia o documento para o servidor
      const resposta = await fetch(
        'http://SEU_IP:3001/portarias',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${TOKEN_API}`
        },
          body: JSON.stringify(novaPortaria)
        }
      );

      if (!resposta.ok) {
        throw new Error('Não foi possível salvar a portaria.');
      }

      Alert.alert(
        'Sucesso',
        'Portaria enviada e salva com sucesso!'
      );

      setDocumento('');

    } catch (erro) {

      Alert.alert(
        'Erro',
        'Não foi possível enviar a portaria. Verifique a conexão com o servidor.'
      );

      console.log(erro);

    } finally {
      setEnviando(false);
    }
  };

  return (

    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.titulo}>
        Criação de Nova Portaria
      </Text>

      {/* Solicitação governamental */}

      <View style={styles.caixaSolicitacao}>

        <Text style={styles.subtitulo}>
          Solicitação Governamental
        </Text>

        <Text style={styles.texto}>
          {solicitacao?.descricao ||
            'Nenhuma solicitação governamental encontrada.'}
        </Text>

      </View>

      {/* Campo para escrever a portaria */}

      <Text style={styles.subtitulo}>
        Documento da Portaria
      </Text>

      <TextInput
        style={styles.campoDocumento}
        placeholder="Escreva aqui o documento completo da portaria..."
        multiline
        textAlignVertical="top"
        value={documento}
        onChangeText={setDocumento}
        editable={!enviando}
      />

      {/* Botão enviar */}

      <Pressable
        style={[
          styles.botaoEnviar,
          enviando && styles.botaoDesabilitado
        ]}
        onPress={enviarPortaria}
        disabled={enviando}
      >

        {enviando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.textoBotao}>
            Enviar Portaria
          </Text>
        )}

      </Pressable>

      {/* Botão voltar */}

      <Pressable
        style={styles.botaoVoltar}
        onPress={onVoltar}
        disabled={enviando}
      >

        <Text style={styles.textoBotao}>
          Voltar
        </Text>

      </Pressable>

    </ScrollView>
  );
}

// Estilização da tela

const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    backgroundColor: '#F3F5F9',
    padding: 24,
  },

  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2457C5',
    marginBottom: 24,
  },

  caixaSolicitacao: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 10,
    marginBottom: 24,
    elevation: 2,
  },

  subtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
  },

  texto: {
    fontSize: 15,
    color: '#555555',
    lineHeight: 23,
  },

  campoDocumento: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    minHeight: 280,
    fontSize: 15,
    marginBottom: 20,
  },

  botaoEnviar: {
    backgroundColor: '#2457C5',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  botaoVoltar: {
    backgroundColor: '#666666',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

});