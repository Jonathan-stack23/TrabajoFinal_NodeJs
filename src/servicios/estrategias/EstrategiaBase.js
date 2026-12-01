/**
 * PATRÓN STRATEGY - Interfaz común de estrategias de ingreso.
 *
 * Cada forma de iniciar sesión (correo, google, facebook) implementa esta
 * interfaz con el mismo método "iniciarSesion(datos)". Así, el servicio de
 * autenticación puede tratar todas las estrategias de forma uniforme.
 */
const { ErrorAplicacion } = require('../../errores/ErrorAplicacion');

class EstrategiaBase {
  /** Nombre identificador de la estrategia (lo sobrescriben las hijas). */
  get nombre() {
    return 'base';
  }

  /**
   * Método común de la interfaz. Las subclases DEBEN sobrescribirlo.
   * @param {object} datos Datos necesarios para autenticar (varían por estrategia).
   * @returns {Promise<{cuenta:object}>} La cuenta autenticada.
   */
  async iniciarSesion() {
    // Si alguna estrategia no implementa el método, se avisa con un error claro.
    throw new ErrorAplicacion(`La estrategia "${this.nombre}" no implementa iniciarSesion()`, 500);
  }
}

module.exports = { EstrategiaBase };
