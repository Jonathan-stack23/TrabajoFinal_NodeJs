/**
 * Manejador de errores centralizado.
 *
 * DEBE tener 4 argumentos (err, req, res, next) para que Express lo reconozca
 * como manejador de errores, y registrarse AL FINAL de la aplicación.
 *
 * Traduce los errores a códigos HTTP y responde SIEMPRE con el formato único
 * { error, detalles: [] }. NUNCA expone el stack trace ni el SQL: el detalle
 * técnico solo se registra en consola.
 */
const logger = require('../patterns/logger');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

// eslint-disable-next-line no-unused-vars
function manejadorErrores(err, req, res, next) {
  let status = 500;
  let mensaje = 'Error interno del servidor';
  let detalles = [];

  // Si es un error controlado de la aplicación, se usan sus datos.
  if (err instanceof ErrorAplicacion) {
    status = err.status;
    mensaje = err.message;
    detalles = err.detalles || [];
  }

  // El detalle técnico (mensaje real + stack) se registra, nunca se envía al cliente.
  logger.error(`Error ${status} en ${req.method} ${req.originalUrl}: ${err.message}`);
  if (err.stack) {
    logger.error(err.stack);
  }

  res.status(status).json({ error: mensaje, detalles });
}

module.exports = { manejadorErrores };
