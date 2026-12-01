// ============================================================================
// middleware/noEncontrado.js
// Middleware para rutas no reconocidas: responde 404 con el formato único.
// Se registra después de todas las rutas y antes del manejador de errores.
// ============================================================================

function noEncontrado(req, res) {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    detalles: [],
  });
}

module.exports = { noEncontrado };
