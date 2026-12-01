// ============================================================================
// middleware/manejadorErrores.js
// MANEJADOR CENTRAL DE ERRORES (middleware de 4 argumentos).
// Traduce cualquier error a la respuesta única { error, detalles } con su
// código HTTP. NUNCA expone el stack ni el SQL; el detalle técnico se registra
// con console.error.
// ============================================================================

const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

// Traduce una fila de error de PostgreSQL a { status, mensaje }.
function traducirErrorPostgres(error) {
  switch (error.code) {
    case '23505': // unique_violation (duplicado)
      return { status: 409, mensaje: 'El registro ya existe (duplicado)' };
    case '23503': // foreign_key_violation
      // Si se estaba BORRANDO, el registro tiene dependencias -> 409.
      // Si se estaba INSERTANDO/ACTUALIZANDO, la referencia no existe -> 400.
      return error.operacion === 'DELETE'
        ? { status: 409, mensaje: 'No se puede eliminar: el registro tiene datos relacionados' }
        : { status: 400, mensaje: 'La referencia indicada no existe' };
    case '23502': // not_null_violation
      return { status: 400, mensaje: 'Falta un campo obligatorio' };
    case '23514': // check_violation
      return { status: 400, mensaje: 'Un valor no cumple una restricción de la base de datos' };
    case '22P02': // invalid_text_representation (p. ej. id no numérico)
      return { status: 400, mensaje: 'Formato de dato inválido' };
    default:
      return null; // No reconocido -> se tratará como 500.
  }
}

// Middleware de error (4 argumentos obligatorios para que Express lo reconozca).
// eslint-disable-next-line no-unused-vars
function manejadorErrores(error, req, res, next) {
  // Registro técnico (queda en consola, no se envía al cliente).
  console.error('[Error]', error);

  // 1) Errores de aplicación (los que lanzamos con ErrorAplicacion).
  if (error instanceof ErrorAplicacion) {
    return res.status(error.status).json({
      error: error.message,
      detalles: error.detalles || [],
    });
  }

  // 2) Errores de JSON mal formado enviados por express.json().
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      error: 'El cuerpo de la petición no es un JSON válido',
      detalles: [],
    });
  }

  // 3) Errores provenientes de PostgreSQL.
  const traducido = traducirErrorPostgres(error);
  if (traducido) {
    return res.status(traducido.status).json({
      error: traducido.mensaje,
      detalles: [],
    });
  }

  // 4) Cualquier otro error: 500 interno (sin filtrar detalles internos).
  return res.status(500).json({
    error: 'Error interno del servidor',
    detalles: [],
  });
}

module.exports = { manejadorErrores };
