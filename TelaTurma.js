import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  Modal,
  Switch 
} from 'react-native';

export default function CriacaoTurmaScreen() {
  const [escola, setEscola] = useState('');
  const [serie, setSerie] = useState('');
  
  // Estados para Disciplinas e Professores
  const [disciplinas, setDisciplinas] = useState([]);
  const [modalDisciplinaVisible, setModalDisciplinaVisible] = useState(false);
  const [novaDisciplina, setNovaDisciplina] = useState('');
  const [novoProfessor, setNovoProfessor] = useState('');

  // Estados para Alunos
  const [alunosSelecionados, setAlunosSelecionados] = useState([]);
  const [modalAlunosVisible, setModalAlunosVisible] = useState(false);

  // Mock de alunos para a seleção
  const listaAlunosMock = [
    { id: '1', nome: 'Ana Beatriz' },
    { id: '2', nome: 'Carlos Eduardo' },
    { id: '3', nome: 'Fernanda Lima' },
    { id: '4', nome: 'João Pedro' },
  ];

  const handleAdicionarDisciplina = () => {
    if (novaDisciplina && novoProfessor) {
      setDisciplinas([...disciplinas, { id: Date.now().toString(), disciplina: novaDisciplina, professor: novoProfessor }]);
      setNovaDisciplina('');
      setNovoProfessor('');
      setModalDisciplinaVisible(false);
    }
  };

  const toggleAluno = (aluno) => {
    const jaSelecionado = alunosSelecionados.find(a => a.id === aluno.id);
    if (jaSelecionado) {
      setAlunosSelecionados(alunosSelecionados.filter(a => a.id !== aluno.id));
    } else {
      setAlunosSelecionados([...alunosSelecionados, aluno]);
    }
  };

  const handleSalvarTurma = () => {
    const payload = {
      escola,
      serie,
      disciplinas,
      alunos: alunosSelecionados
    };
    console.log('Turma salva com sucesso:', payload);
    // Integração com a API ou navegação (ex: navigation.goBack())
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Criar Nova Turma</Text>

      {/* SEÇÃO 1: ESCOLA E SÉRIE */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Escola</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Selecione ou digite a escola" 
          value={escola}
          onChangeText={setEscola}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Série</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ex: 1º Ano do Ensino Médio" 
          value={serie}
          onChangeText={setSerie}
        />
      </View>

      {/* SEÇÃO 2: DISCIPLINAS E PROFESSORES */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Disciplinas e Professores</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => setModalDisciplinaVisible(true)}>
            <Text style={styles.addButtonText}>+ Adicionar</Text>
          </TouchableOpacity>
        </View>

        {disciplinas.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.cardTitle}>{item.disciplina}</Text>
            <Text style={styles.cardSubtitle}>Prof. {item.professor}</Text>
          </View>
        ))}
      </View>

      {/* SEÇÃO 3: ALUNOS */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Alunos da Turma</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => setModalAlunosVisible(true)}>
            <Text style={styles.addButtonText}>+ Selecionar</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.infoText}>
          {alunosSelecionados.length} aluno(s) selecionado(s)
        </Text>
      </View>

      {/* BOTÃO FINALIZAR */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSalvarTurma}>
        <Text style={styles.saveButtonText}>Cadastrar Turma</Text>
      </TouchableOpacity>

      {/* ================= MODAIS ================= */}

      {/* MODAL: Adicionar Disciplina */}
      <Modal visible={modalDisciplinaVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nova Disciplina</Text>
            
            <TextInput 
              style={styles.input} 
              placeholder="Nome da Disciplina" 
              value={novaDisciplina}
              onChangeText={setNovaDisciplina}
            />
            <TextInput 
              style={styles.input} 
              placeholder="Nome do Professor" 
              value={novoProfessor}
              onChangeText={setNovoProfessor}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalDisciplinaVisible(false)} style={[styles.modalBtn, styles.modalBtnCancel]}>
                <Text style={styles.modalBtnTextCancel}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAdicionarDisciplina} style={[styles.modalBtn, styles.modalBtnConfirm]}>
                <Text style={styles.modalBtnTextConfirm}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: Selecionar Alunos */}
      <Modal visible={modalAlunosVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecionar Alunos</Text>
            
            <ScrollView style={styles.studentList}>
              {listaAlunosMock.map(aluno => {
                const isSelected = !!alunosSelecionados.find(a => a.id === aluno.id);
                return (
                  <View key={aluno.id} style={styles.studentItem}>
                    <Text style={styles.studentName}>{aluno.nome}</Text>
                    <Switch 
                      value={isSelected} 
                      onValueChange={() => toggleAluno(aluno)} 
                      trackColor={{ false: '#ccc', true: '#c82333' }}
                    />
                  </View>
                )
              })}
            </ScrollView>

            <TouchableOpacity onPress={() => setModalAlunosVisible(false)} style={[styles.modalBtn, styles.modalBtnConfirm, { marginTop: 20 }]}>
              <Text style={styles.modalBtnTextConfirm}>Concluído</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
    padding: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
    marginTop: 10,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 10,
  },
  section: {
    marginTop: 24,
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#e3f2fd',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#1976d2',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#1976d2',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  saveButton: {
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  modalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    marginLeft: 10,
  },
  modalBtnCancel: {
    backgroundColor: '#f8f9fa',
  },
  modalBtnTextCancel: {
    color: '#555',
  },
  modalBtnConfirm: {
    backgroundColor: '#1976d2',
    alignItems: 'center',
  },
  modalBtnTextConfirm: {
    color: '#fff',
    fontWeight: 'bold',
  },
  studentList: {
    maxHeight: 300,
  },
  studentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  studentName: {
    fontSize: 16,
    color: '#333',
  }
});