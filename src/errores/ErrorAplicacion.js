/**
 * Clase de error de la aplicación.
 *
 * Permite transportar, a través de las capas (servicios -> controladores ->
 * middleware), un mensaje legible, un código HTTP ("status") y una lista de
 * detalles de validación reutilizables por el manejador de errores central.
 */
class ErrorAplicacion extends Error {
  /**
   * @param {string} mensaje   Mensaje legible para el cliente.
   * @param {number} status    Código HTTP a devolver (por defecto 500).
   * @param {string[]} detalles Lista de detalles (por defecto vacía).
   */
  constructor(mensaje, status = 500, detalles = []) {
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.status = status;
    this.detalles = Array.isArray(detalles) ? detalles : [];
  }
}

module.exports = { ErrorAplicacion };
