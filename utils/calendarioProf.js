// Sem professor autenticado, nenhuma aula deve ser exibida.
export function aulasAgendadasDoProfessor(aulas, professorId) {
  if (!professorId) return [];
  return aulas.filter(
    (aula) => aula.professorId === professorId && aula.status === 'agendada'
  );
}
