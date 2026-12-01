// ============================================================================
// errores/ErrorAplicacion.js
// Clase de error propia de la aplicación. Lleva un código HTTP (`status`) y un
// arreglo de detalles (`detalles`). El manejador central de errores la traduce
// a la respuesta JSON con el formato único { error, detalles }.
// ============================================================================

class ErrorAplicacion extends Error {
  /**
   * @param {number} status  Código HTTP (400, 404, 409, 500...).
   * @param {string} mensaje Mensaje legible para el cliente.
   * @param {Array}  detalles Arreglo de detalles (por ejemplo, errores por campo).
   */
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.status = status;       // Código HTTP que se devolverá.
    this.detalles = detalles;   // Lista de detalles / errores de validación.
    // Mantiene un stack limpio cuando el runtime lo soporte.
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ErrorAplicacion);
    }
  }
}

module.exports = { ErrorAplicacion };
