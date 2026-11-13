export function autenticarProfessor({ codigo, cpf }, professores) {
  if (typeof codigo !== 'string' || typeof cpf !== 'string') {
    return null;
  }

  const codigoNormalizado = codigo.trim().toUpperCase();
  const cpfNormalizado = cpf.replace(/\D/g, '');

  if (!codigoNormalizado || cpfNormalizado.length !== 11) {
    return null;
  }

  return (
    professores.find(
      (professor) =>
        professor.codigo.toUpperCase() === codigoNormalizado &&
        professor.cpf.replace(/\D/g, '') === cpfNormalizado,
    ) ?? null
  );
}
