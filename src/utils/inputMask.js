// Máscaras de digitação usadas nos campos do aplicativo.
// Todas aceitam texto colado e mantêm apenas o que faz sentido para o campo.

export function somenteNumeros(texto, limite) {
  const digitos = String(texto ?? '').replace(/\D/g, '');
  return limite ? digitos.slice(0, limite) : digitos;
}

// CPF no formato 000.000.000-00 (no máximo 11 dígitos).
export function formatarCPF(texto) {
  const d = somenteNumeros(texto, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

// Data no formato DD/MM/AAAA. Aceita colar "2026-12-05", "05/12/2026" ou "05122026".
export function formatarData(texto) {
  const valor = String(texto ?? '').trim();
  const iso = valor.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (iso) {
    return `${iso[3].padStart(2, '0')}/${iso[2].padStart(2, '0')}/${iso[1]}`;
  }
  const br = valor.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (br) {
    return `${br[1].padStart(2, '0')}/${br[2].padStart(2, '0')}/${br[3]}`;
  }

  const d = somenteNumeros(valor, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

// Horário no formato HH:MM; horarioValido confere os limites antes de salvar.
export function formatarHorario(texto) {
  const d = somenteNumeros(texto, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}:${d.slice(2)}`;
}

// Confere se uma data DD/MM/AAAA existe no calendário.
export function dataValida(texto) {
  const m = String(texto ?? '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return false;
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

// Converte DD/MM/AAAA para AAAA-MM-DD (formato usado nos JSON de aulas e diários).
export function dataParaISO(texto) {
  const m = String(texto ?? '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : String(texto ?? '');
}

export function horarioValido(texto) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(texto ?? ''));
}

export function cpfCompleto(texto) {
  return somenteNumeros(texto).length === 11;
}

export const MASCARAS = {
  cpf: { formatar: formatarCPF, teclado: 'number-pad', maximo: 14, exemplo: '000.000.000-00' },
  data: { formatar: formatarData, teclado: 'number-pad', maximo: 10, exemplo: 'DD/MM/AAAA' },
  hora: { formatar: formatarHorario, teclado: 'number-pad', maximo: 5, exemplo: 'HH:MM' },
  numero: { formatar: (texto) => somenteNumeros(texto, 4), teclado: 'number-pad', maximo: 4 },
};
