// Verificação local provisória. Em produção, credenciais e CPF devem ser
// validados em um servidor, nunca distribuídos dentro do aplicativo.
export function autenticarAdministrador({ codigo, cpf, setor }, administradores) {
  if (!codigo?.trim() || !cpf?.trim() || !['DI', 'GUE'].includes(setor)) {
    return null;
  }

  const codigoNormalizado = codigo.trim().toUpperCase();
  const cpfNormalizado = cpf.replace(/\D/g, '');

  return (
    administradores.find(
      (administrador) =>
        administrador.codigo.toUpperCase() === codigoNormalizado &&
        administrador.cpf.replace(/\D/g, '') === cpfNormalizado &&
        administrador.setor === setor,
    ) ?? null
  );
}
