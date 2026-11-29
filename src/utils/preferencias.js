export const PADRAO = { tema: 'sistema', textoAmpliado: false, contraste: false, indicadores: true };
export function validarPreferencias(valor = {}) {
  return { tema: ['claro', 'escuro', 'sistema'].includes(valor.tema) ? valor.tema : 'sistema',
    ...Object.fromEntries(['textoAmpliado', 'contraste', 'indicadores'].map(chave =>
      [chave, typeof valor[chave] === 'boolean' ? valor[chave] : PADRAO[chave]])) };
}

// Mantém cores semânticas e distingue superfícies, bordas e texto.
export function adaptarCor(valor, propriedade, escuro, contraste) {
  if (typeof valor !== 'string') return valor;
  const hex = valor.toLowerCase();
  const match = hex.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (!match) return valor;
  const h = match[1].length === 3 ? [...match[1]].map(c => c + c).join('') : match[1];
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  const brilho = (r * 299 + g * 587 + b * 114) / 1000;
  if (propriedade.toLowerCase().includes('background')) {
    if (escuro && brilho > 200) return Math.max(r,g,b)-Math.min(r,g,b) > 28 ? '#24364B' : brilho > 250 ? '#182433' : '#101923';
    return valor;
  }
  if (propriedade.toLowerCase().includes('border')) return escuro ? (contraste ? '#B8C8DB' : '#63758A') : contraste ? '#475569' : valor;
  if (escuro) {
    if (contraste) return '#FFFFFF';
    if (brilho > 240) return '#FFFFFF';
    if (b > 110 && b > r * 1.15 && b > g * 1.1) return '#94BDFF';
    if (r > g * 1.4) return '#FFB4AB';
    if (g > r * 1.25) return '#86EFAC';
    return contraste ? '#FFFFFF' : '#E2E8F0';
  }
  return contraste && brilho > 90 && brilho < 210 ? '#172B4D' : valor;
}
