/**
 * src/servicios/generadores/FabricaGeneradores.js
 * -----------------------------------------------------------------------------
 * PATRON: FACTORY METHOD (Metodo Fabrica).
 *
 * Por que se usa aqui:
 *   El tipo de reporte puede cambiar (hoy PDF, manana Excel/CSV). En lugar de
 *   instanciar las clases concretas en el Facade, se centraliza la creacion en
 *   esta fabrica. El Facade solo pide "dame un generador del tipo X" y la
 *   fabrica decide QUE clase concreta instanciar. Por defecto devuelve PDF.
 * -----------------------------------------------------------------------------
 */

const GeneradorPDF = require('./GeneradorPDF');
const ErrorAplicacion = require('../../errores/ErrorAplicacion');

class FabricaGeneradores {
  /**
   * Crea y devuelve el generador adecuado segun el tipo solicitado.
   * @param {string} [tipo='pdf'] - Tipo de reporte (por defecto 'pdf').
   * @returns {import('./GeneradorReporte')} Instancia de un generador.
   */
  static crear(tipo = 'pdf') {
    const normalizado = String(tipo || 'pdf').trim().toLowerCase();

    switch (normalizado) {
      case '':
      case 'pdf':
        // Por defecto se genera PDF.
        return new GeneradorPDF();
      default:
        // Tipo no soportado -> error de negocio (400).
        throw new ErrorAplicacion(
          `Tipo de reporte no soportado: "${tipo}".`,
          400,
          ['Los tipos disponibles son: pdf.']
        );
    }
  }
}

module.exports = FabricaGeneradores;
