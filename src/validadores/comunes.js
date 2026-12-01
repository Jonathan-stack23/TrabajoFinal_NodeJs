// ============================================================================
// validadores/comunes.js
// Funciones auxiliares reutilizables por todos los validadores.
// No dependen de Express ni de la base de datos: son utilidades puras.
// ============================================================================

// Verifica que el valor sea un entero positivo (acepta number o string numérico).
function esEnteroPositivo(valor) {
  if (typeof valor === 'number') {
    return Number.isInteger(valor) && valor > 0;
  }
  if (typeof valor === 'string' && /^\d+$/.test(valor.trim())) {
    return Number(valor) > 0;
  }
  return false;
}

// Convierte un valor seguro a entero (uso interno tras validar).
function aEntero(valor) {
  return Number(valor);
}

// Verifica que el texto sea una URL http(s):// válida en su forma básica.
function esUrlHttp(valor) {
  if (typeof valor !== 'string') return false;
  return /^https?:\/\/.+/i.test(valor.trim());
}

// Valida que el teléfono tenga entre 7 y 15 dígitos, con '+' inicial opcional.
function esNumeroTelefonoValido(valor) {
  if (typeof valor !== 'string') return false;
  const limpio = valor.trim();
  if (!/^\+?\d+$/.test(limpio)) return false; // Solo dígitos y, opcional, '+' al inicio.
  const cantidadDigitos = limpio.replace(/\D/g, '').length;
  return cantidadDigitos >= 7 && cantidadDigitos <= 15;
}

// Valida que un texto sea una fecha real en formato YYYY-MM-DD.
function esFechaValida(valor) {
  if (valor instanceof Date) return !Number.isNaN(valor.getTime());
  if (typeof valor !== 'string') return false;
  const texto = valor.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  if (Number.isNaN(fecha.getTime())) return false;
  // Comprueba que no se normalizó (p. ej. 2023-02-31 -> 2023-03-03).
  return fecha.toISOString().slice(0, 10) === texto;
}

// Indica si la fecha (real) es futura respecto a hoy.
function esFechaFutura(valor) {
  const fecha = valor instanceof Date
    ? valor
    : new Date(`${String(valor).trim()}T00:00:00Z`);
  return fecha.getTime() > Date.now();
}

// Normaliza una fecha a la cadena YYYY-MM-DD para enviarla en las respuestas.
function formatearFecha(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor.toISOString().slice(0, 10);
  return String(valor).slice(0, 10);
}

// Longitud de un texto ya recortado (0 si es nulo/indefinido).
function longitudTexto(valor) {
  return valor == null ? 0 : String(valor).trim().length;
}

module.exports = {
  esEnteroPositivo,
  aEntero,
  esUrlHttp,
  esNumeroTelefonoValido,
  esFechaValida,
  esFechaFutura,
  formatearFecha,
  longitudTexto,
};
