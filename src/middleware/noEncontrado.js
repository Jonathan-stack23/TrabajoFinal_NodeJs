/**
 * Middleware de rutas no encontradas (404).
 *
 * Se registra después de todas las rutas y antes del manejador de errores.
 * Mantiene el formato de error único { error, detalles }.
 */
function noEncontrado(req, res) {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    detalles: [],
  });
}

module.exports = { noEncontrado };
