/**
 * src/middleware/noEncontrado.js
 * -----------------------------------------------------------------------------
 * Middleware para rutas no encontradas (404).
 * Se registra despues de todas las rutas y antes del manejador de errores.
 * Responde con el formato unico { error, detalles: [] }.
 * -----------------------------------------------------------------------------
 */
function noEncontrado(req, res) {
  return res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    detalles: []
  });
}

module.exports = noEncontrado;
