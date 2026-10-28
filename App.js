import React, { useState } from 'react';
import LoginProfessor from './LoginProfessor';
import MinhasTurmas from './MinhasTurmas';

export default function App() {
  // Controla se o professor já realizou o login.
  const [logado, setLogado] = useState(false);

  // Armazena todos os dados do professor autenticado.
  const [professorLogado, setProfessorLogado] = useState(null);

  // Função chamada quando o login é realizado com sucesso.
  const handleEntrar = (professor) => {
    setProfessorLogado(professor);
    setLogado(true);
  };

  // Se estiver autenticado, mostra a tela de turmas.
  if (logado) {
    return (
      <MinhasTurmas
        professor={professorLogado}
        onVoltar={() => {
          // Retorna à tela de login.
          setLogado(false);

          // Limpa os dados do professor ao sair.
          setProfessorLogado(null);
        }}
      />
    );
  }

  // Caso contrário, mostra a tela de login.
  return <LoginProfessor onEntrar={handleEntrar} />;
}