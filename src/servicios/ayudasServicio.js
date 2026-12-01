// ============================================================================
// servicios/ayudasServicio.js
// Utilidades compartidas por los servicios (no contienen SQL ni conocen req/res).
// ============================================================================

const { ErrorAplicacion } = require('../errores/ErrorAplicacion');
const { esEnteroPositivo } = require('../validadores/comunes');

// Valida que un identificador sea entero positivo; si no, lanza 400.
// Devuelve el id ya convertido a número.
function validarIdPositivo(valor, campo = 'id') {
  if (!esEnteroPositivo(valor)) {
    throw new ErrorAplicacion(400, 'Datos inválidos', [
      { campo, mensaje: `El ${campo} debe ser un entero positivo` },
    ]);
  }
  return Number(valor);
}

// Agrupa una lista de objetos por una clave calculada (devuelve un Map).
function agruparPor(lista, obtenerClave) {
  const mapa = new Map();
  for (const item of lista) {
    const clave = obtenerClave(item);
    if (!mapa.has(clave)) mapa.set(clave, []);
    mapa.get(clave).push(item);
  }
  return mapa;
}

module.exports = { validarIdPositivo, agruparPor };
