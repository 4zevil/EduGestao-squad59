import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import professores from '../../data/professores.json';
import disciplinas from '../../data/disciplinas.json';
import DetalhesRecolhiveis from './DetalhesRecolhiveis';

export function Selecao({ rotulo, value, onChange, opcoes }) {
  return (
    <View style={styles.grupo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <View style={styles.selecao}>
        <Picker accessibilityLabel={rotulo} selectedValue={value} onValueChange={onChange} style={styles.picker}>
          <Picker.Item label="Selecione..." value="" />
          {opcoes.map((opcao) => <Picker.Item key={opcao.valor} label={opcao.rotulo} value={opcao.valor} />)}
        </Picker>
      </View>
    </View>
  );
}

export default function VinculosTurma({ alunos, alunosIds, setAlunosIds, vinculos, setVinculos }) {
  const [professorId, setProfessor] = useState('');
  const [disciplinaId, setDisciplina] = useState('');
  const podeAdicionar = professorId && disciplinaId && !vinculos.some((v) => v.professorId === professorId && v.disciplinaId === disciplinaId);
  return (
    <>
      <DetalhesRecolhiveis titulo={`Professores e disciplinas (${vinculos.length})`}>
        {vinculos.map((v) => (
          <View key={`${v.professorId}-${v.disciplinaId}`} style={styles.linha}>
            <Text style={styles.texto}>{professores.find((p) => p.codigo === v.professorId)?.nome || v.professorId} · {disciplinas.find((d) => d.id === v.disciplinaId)?.nome || v.disciplinaId}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Remover vínculo ${v.professorId} ${v.disciplinaId}`} style={styles.icone} onPress={() => setVinculos(vinculos.filter((item) => item !== v))}>
              <Ionicons name="trash-outline" size={21} color="#B42318" />
            </Pressable>
          </View>
        ))}
        <Selecao rotulo="Professor" value={professorId} onChange={setProfessor} opcoes={professores.map((p) => ({ valor: p.codigo, rotulo: p.nome }))} />
        <Selecao rotulo="Disciplina" value={disciplinaId} onChange={setDisciplina} opcoes={disciplinas.map((d) => ({ valor: d.id, rotulo: d.nome }))} />
        <Pressable accessibilityRole="button" disabled={!podeAdicionar} style={[styles.adicionar, !podeAdicionar && styles.desabilitado]} onPress={() => { setVinculos([...vinculos, { professorId, disciplinaId, aulasSemanais: 1, diasSemana: [] }]); setProfessor(''); setDisciplina(''); }}>
          <Text style={styles.textoAdicionar}>Adicionar professor e disciplina</Text>
        </Pressable>
      </DetalhesRecolhiveis>
      <DetalhesRecolhiveis titulo={`Alunos selecionados (${alunosIds.length})`}>
        <Text style={styles.ajuda}>A matrícula e a remoção de alunos serão efetivadas após aprovação do D.I.</Text>
        {alunos.map((aluno) => (
          <Pressable key={aluno.id} accessibilityRole="checkbox" accessibilityLabel={aluno.nome} accessibilityState={{ checked: alunosIds.includes(aluno.id) }} style={styles.linha} onPress={() => setAlunosIds(alunosIds.includes(aluno.id) ? alunosIds.filter((id) => id !== aluno.id) : [...alunosIds, aluno.id])}>
            <Ionicons name={alunosIds.includes(aluno.id) ? 'checkbox' : 'square-outline'} color="#2457C5" size={22} />
            <Text style={styles.texto}>{aluno.nome}</Text>
          </Pressable>
        ))}
      </DetalhesRecolhiveis>
    </>
  );
}

const styles = StyleSheet.create({
  grupo: { marginBottom: 14 }, rotulo: { fontSize: 14, color: '#334155', fontWeight: '600', marginBottom: 6 },
  selecao: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, overflow: 'hidden', backgroundColor: '#FFFFFF' },
  picker: { minHeight: 48, width: '100%', color: '#172B4D', backgroundColor: '#FFFFFF' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 6 },
  texto: { flex: 1, fontSize: 15, color: '#172B4D' }, icone: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  adicionar: { minHeight: 48, backgroundColor: '#E8EEFA', borderRadius: 10, justifyContent: 'center', alignItems: 'center', padding: 10 },
  textoAdicionar: { fontSize: 15, color: '#2457C5', fontWeight: '600' }, desabilitado: { opacity: 0.5 },
  ajuda: { fontSize: 13, color: '#64748B', lineHeight: 19, marginBottom: 8 },
});
