/**
 * src/servicios/generadores/GeneradorReporte.js
 * -----------------------------------------------------------------------------
 * Clase base (abstracta) de los generadores de reporte.
 * Define el CONTRATO que deben cumplir todos los generadores:
 *   generar(filas, meta) -> Promise<Buffer|string>
 *
 * Sirve de "producto" del patron FACTORY METHOD (FabricaGeneradores) y permite
 * que el Facade pida un generador sin saber como esta implementado.
 * -----------------------------------------------------------------------------
 */
class GeneradorReporte {
  /**
   * Nombre del tipo de reporte (cada subclase lo define).
   * @returns {string}
   */
  get tipo() {
    return 'desconocido';
  }

  /**
   * Tipo MIME del contenido generado.
   * @returns {string}
   */
  get tipoContenido() {
    return 'application/octet-stream';
  }

  /**
   * Extension del archivo generado.
   * @returns {string}
   */
  get extension() {
    return 'bin';
  }

  /**
   * Genera el reporte. Debe ser implementado por cada subclase.
   * @param {Array<Object>} filas - Personas ya adaptadas al formato interno.
   * @param {Object} meta - Metadatos (correo del solicitante, fecha, total...).
   * @returns {Promise<Buffer>}
   */
  async generar(filas, meta) {
    throw new Error('El metodo generar() debe implementarse en la subclase.');
  }
}

module.exports = GeneradorReporte;
