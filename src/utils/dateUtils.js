// Utility functions for normalizing date and time strings across the app
// Accepts "DD/MM/YYYY" or "YYYY-MM-DD" and returns the canonical ISO‑like format "YYYY-MM-DD"
// Accepts "HH:MM" (24h) and returns the same string after trimming

export function normalizarData(dataString) {
  if (!dataString) return '';
  const limpa = String(dataString).trim();
  // Caso esteja no formato DD/MM/AAAA
  if (limpa.includes('/')) {
    const partes = limpa.split('/');
    if (partes.length === 3) {
      const [dia, mes, ano] = partes;
      return `${ano.padStart(4, '0')}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
    }
  }
  // Caso já esteja no formato AAAA‑MM‑DD ou outro formato válido, devolve como está
  return limpa;
}

export function normalizarHorario(horarioString) {
  if (!horarioString) return '';
  return String(horarioString).trim();
}
