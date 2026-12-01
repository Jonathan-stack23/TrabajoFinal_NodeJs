// ============================================================================
// repositorios/utilRepositorio.js
// Utilidad compartida por los repositorios. Envuelve la ejecución de SQL para
// anotar cada error con la OPERACIÓN que se estaba realizando (INSERT, UPDATE o
// DELETE). Esto permite que el manejador central de errores distinga, por
// ejemplo, una violación de clave foránea (código 23503) al insertar (400) de
// una al borrar (409).
// ============================================================================

/**
 * Ejecuta una función que hace SQL y, si falla, etiqueta el error con la
 * operación para el mapeo posterior.
 * @param {'INSERT'|'UPDATE'|'DELETE'|'SELECT'} operacion Nombre de la operación.
 * @param {() => Promise<any>} fn Función que realiza la consulta.
 */
async function ejecutar(operacion, fn) {
  try {
    return await fn();
  } catch (error) {
    error.operacion = operacion; // Marca el error para el manejador central.
    throw error;
  }
}

module.exports = { ejecutar };
