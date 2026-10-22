import React, { useState } from 'react';
import LoginProfessor from './LoginProfessor';
import MinhasTurmas from './MinhasTurmas';

export default function App() {
  const [logado, setLogado] = useState(false);
  const [nomeProfessor, setNomeProfessor] = useState('');

  // Função chamada pelo LoginProfessor quando a autenticação dá certo
  const handleEntrar = (nome) => {
    setNomeProfessor(nome);
    setLogado(true); // Muda o estado para mostrar as turmas
  };

  // Se estiver logado, mostra o ecrã de turmas
  if (logado) {
    return (
      <MinhasTurmas 
        nomeProfessor={nomeProfessor} 
        onVoltar={() => setLogado(false)} // Permite voltar ao login se necessário
      />
    );
  }

  // Caso contrário, mostra o ecrã de login que já criaste
  return (
    <LoginProfessor onEntrar={handleEntrar} />
  );
}