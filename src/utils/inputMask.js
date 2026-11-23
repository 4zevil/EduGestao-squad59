// Simple input masks for date (YYYY‑MM‑DD) and time (HH:MM)
// They keep only numeric characters and automatically insert the separators.

export function formatarDataEntrada(text) {
  // Remove tudo que não for número
  const digitos = String(text).replace(/\D/g, '');
  // Constrói a data no formato ISO‑like "AAAA-MM-DD"
  if (digitos.length <= 4) return digitos;
  if (digitos.length <= 6) return `${digitos.slice(0, 4)}-${digitos.slice(4)}`;
  return `${digitos.slice(0, 4)}-${digitos.slice(4, 6)}-${digitos.slice(6, 8)}`;
}

export function formatarHorarioEntrada(text) {
  const digitos = String(text).replace(/\D/g, '');
  if (digitos.length <= 2) return digitos;
  return `${digitos.slice(0, 2)}:${digitos.slice(2, 4)}`;
}
