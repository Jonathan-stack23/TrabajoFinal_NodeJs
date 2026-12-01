/**
 * src/servicios/ReporteFacade.js
 * -----------------------------------------------------------------------------
 * PATRON: FACADE (Fachada).
 *
 * Por que se usa aqui:
 *   Generar el reporte implica varios pasos y subsistemas:
 *     1. Consultar los datos al microservicio de gestion (ClienteGestion).
 *     2. Adaptar la respuesta a un formato interno uniforme (AdaptadorPersonal).
 *     3. Obtener el generador adecuado (FabricaGeneradores) y dibujar el PDF.
 *
 *   El controlador NO debe conocer ninguno de esos detalles. La Fachada expone
 *   UN solo metodo sencillo, generarReporte(), que orquesta todo el flujo y
 *   devuelve un resultado limpio ({ buffer, nombreArchivo, tipoContenido }).
 * -----------------------------------------------------------------------------
 */

const ClienteGestion = require('./ClienteGestion');
const AdaptadorPersonal = require('./AdaptadorPersonal');
const FabricaGeneradores = require('./generadores/FabricaGeneradores');

/**
 * Construye el nombre del archivo del reporte con la fecha de generacion.
 * Formato: reporte_personas_AAAA-MM-DD.pdf
 * @param {string} extension
 * @param {Date} fecha
 * @returns {string}
 */
function construirNombreArchivo(extension, fecha) {
  const aa = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `reporte_personas_${aa}-${mm}-${dd}.${extension}`;
}

class ReporteFacade {
  /**
   * Orquesta TODO el flujo de generacion del reporte de personas.
   * @param {Object} parametros
   * @param {string} parametros.token  - Token Bearer del usuario.
   * @param {string} parametros.correo - Correo del solicitante (del JWT).
   * @param {string} [parametros.tipo='pdf'] - Tipo de reporte.
   * @returns {Promise<{buffer:Buffer, nombreArchivo:string, tipoContenido:string}>}
   */
  static async generarReporte({ token, correo, tipo = 'pdf' }) {
    // PASO 1: consultar al microservicio de gestion reenviando el token.
    const respuestaGestion = await ClienteGestion.consultarPersonas(token);

    // PASO 2: adaptar la respuesta externa al formato interno de "filas".
    const filas = AdaptadorPersonal.adaptarPersonas(respuestaGestion.datos);

    // PASO 3: obtener el generador adecuado mediante la fabrica (Factory Method).
    const generador = FabricaGeneradores.crear(tipo);

    // PASO 4: generar el documento (genera el PDF completo en memoria).
    const fechaGeneracion = new Date();
    const meta = {
      correo,
      fechaGeneracion,
      total: filas.length,
      tipo: generador.tipo
    };
    const buffer = await generador.generar(filas, meta);

    // PASO 5: armar el resultado final para el controlador.
    const nombreArchivo = construirNombreArchivo(generador.extension, fechaGeneracion);

    return {
      buffer,
      nombreArchivo,
      tipoContenido: generador.tipoContenido
    };
  }
}

module.exports = ReporteFacade;
