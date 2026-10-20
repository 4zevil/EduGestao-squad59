import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import LoginProfessor from './LoginProfessor';
import TelaProfessor from './TelaProfessor';

export default function App() {
  const [nomeProfessor, setNomeProfessor] = useState(null);

  return (
    <>
      {nomeProfessor ? (
        <TelaProfessor nome={nomeProfessor} onSair={() => setNomeProfessor(null)} />
      ) : (
        <LoginProfessor onEntrar={setNomeProfessor} />
      )}
      <StatusBar style="auto" />
    </>
  );
}
