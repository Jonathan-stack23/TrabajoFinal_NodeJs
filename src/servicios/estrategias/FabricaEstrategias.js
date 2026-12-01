/**
 * PATRÓN FACTORY METHOD - Fábrica de estrategias de ingreso.
 *
 * Centraliza la creación de estrategias: dado un tipo ('correo', 'google',
 * 'facebook') devuelve la instancia correspondiente. El resto del código no
 * necesita conocer las clases concretas, solo pide la estrategia que necesita.
 */
const { EstrategiaCorreo } = require('./EstrategiaCorreo');
const { EstrategiaGoogle } = require('./EstrategiaGoogle');
const { EstrategiaFacebook } = require('./EstrategiaFacebook');
const { ErrorAplicacion } = require('../../errores/ErrorAplicacion');

const FabricaEstrategias = {
  /**
   * Crea y devuelve la estrategia adecuada según el tipo solicitado.
   * @param {string} tipo 'correo' | 'google' | 'facebook'
   * @returns {import('./EstrategiaBase').EstrategiaBase}
   */
  crear(tipo) {
    switch (String(tipo).trim().toLowerCase()) {
      case 'correo':
        return new EstrategiaCorreo();
      case 'google':
        return new EstrategiaGoogle();
      case 'facebook':
        return new EstrategiaFacebook();
      default:
        throw new ErrorAplicacion(`Tipo de estrategia no soportado: ${tipo}`, 400);
    }
  },
};

module.exports = { FabricaEstrategias };
