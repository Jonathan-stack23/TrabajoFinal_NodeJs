/**
 * src/errores/ErrorAplicacion.js
 * -----------------------------------------------------------------------------
 * Error de negocio/aplicacion. Extiende Error para transportar:
 *   - status: codigo HTTP que el manejador de errores debe devolver.
 *   - detalles: arreglo con informacion adicional (siempre arreglo).
 * Permite que los servicios/controladores lancen errores ya "traducidos" a HTTP
 * sin exponer detalles internos.
 * -----------------------------------------------------------------------------
 */
class ErrorAplicacion extends Error {
  /**
   * @param {string} mensaje  - Mensaje legible para el cliente.
   * @param {number} status   - Codigo HTTP a responder (por defecto 500).
   * @param {Array}  detalles - Detalles adicionales (por defecto vacio).
   */
  constructor(mensaje, status = 500, detalles = []) {
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.status = status;
    // Garantiza que "detalles" SIEMPRE sea un arreglo.
    this.detalles = Array.isArray(detalles) ? detalles : [detalles];
    // Marca el error como controlado (para distinguirlo en logs si se desea).
    this.esControlado = true;
  }
}

module.exports = ErrorAplicacion;
