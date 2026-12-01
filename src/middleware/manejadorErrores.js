/**
 * src/middleware/manejadorErrores.js
 * -----------------------------------------------------------------------------
 * Manejador de errores centralizado (middleware de 4 argumentos).
 * Debe registrarse AL FINAL de la cadena de middlewares.
 *
 * Responsabilidades:
 *   - Traducir errores (ErrorAplicacion u otros) a codigos HTTP.
 *   - Responder SIEMPRE con el formato unico { error, detalles: [] }.
 *   - NUNCA exponer el stack al cliente.
 *   - Registrar el error con console.error.
 * -----------------------------------------------------------------------------
 */

const ErrorAplicacion = require('../errores/ErrorAplicacion');

// eslint-disable-next-line no-unused-vars -- Express requiere 4 argumentos
function manejadorErrores(err, req, res, next) {
  // 1) Registrar en consola SIEMPRE (incluye stack solo en el log del servidor).
  console.error(`[manejadorErrores] ${req.method} ${req.originalUrl} ->`, err.message);
  if (err.stack) {
    console.error(err.stack);
  }

  // 2) Si ya se envio la respuesta, delega a Express para no duplicar cabeceras.
  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let mensaje = 'Error interno del servidor.';
  let detalles = [];

  if (err instanceof ErrorAplicacion) {
    // Error de negocio: usamos su status/mensaje/detalles.
    status = err.status;
    mensaje = err.message;
    detalles = err.detalles;
  } else if (err && err.name === 'SyntaxError' && 'body' in err) {
    // Body JSON mal formado enviado por el cliente.
    status = 400;
    mensaje = 'El cuerpo de la peticion no es un JSON valido.';
  } else if (err && typeof err.status === 'number' && err.status >= 400 && err.status < 600) {
    // Errores con "status" propio (por ejemplo de librerias).
    status = err.status;
    mensaje = err.message || mensaje;
  }

  // 3) Respuesta con formato unico. NO se incluye stack.
  return res.status(status).json({
    error: mensaje,
    detalles: Array.isArray(detalles) ? detalles : []
  });
}

module.exports = manejadorErrores;
