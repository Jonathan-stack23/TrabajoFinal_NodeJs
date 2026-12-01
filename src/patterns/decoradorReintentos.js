/**
 * src/patterns/decoradorReintentos.js
 * -----------------------------------------------------------------------------
 * PATRON: DECORATOR (Decorador).
 *
 * Por que se usa aqui:
 *   La llamada HTTPS al microservicio de gestion es la operacion mas fragil del
 *   servicio (red, timeouts, caidas momentaneas). En vez de meter la logica de
 *   reintentos y cronometraje DENTRO del cliente, la envolvemos con un decorador
 *   que AGREGA comportamiento sin modificar la funcion original.
 *
 *   Asi obtenemos el mismo contrato ("recibe... devuelve una promesa") pero con:
 *     - Reintentos ante fallos transitorios.
 *     - Medicion del tiempo de ejecucion (para trazabilidad).
 *
 * El decorador es agnostico: puede envolver CUALQUIER funcion asincrona.
 * -----------------------------------------------------------------------------
 */

/**
 * Envuelve una funcion asincrona para agregarle reintentos y medicion de tiempo.
 * @param {Function} funcionOriginal - Funcion async a decorar.
 * @param {Object}   opciones
 * @param {number}   [opciones.reintentos=2]   - Reintentos ADICIONALES tras el primer intento.
 * @param {number}   [opciones.esperaMs=300]   - Espera entre intentos (ms), se duplica cada vez.
 * @param {boolean}  [opciones.debeReintentar] - Predicado (error) => boolean. Por defecto reintenta todo.
 * @param {string}   [opciones.nombre=''])     - Nombre para los logs.
 * @returns {Function} Funcion decorada (misma firma que la original).
 */
function conReintentos(funcionOriginal, opciones = {}) {
  const reintentos = Number.isInteger(opciones.reintentos) ? opciones.reintentos : 2;
  const esperaBase = Number.isFinite(opciones.esperaMs) ? opciones.esperaMs : 300;
  const nombre = opciones.nombre || funcionOriginal.name || 'operacion';
  const debeReintentar = typeof opciones.debeReintentar === 'function'
    ? opciones.debeReintentar
    : () => true;

  // La funcion devuelta mantiene la firma original (...args).
  return async function funcionDecorada(...args) {
    const inicio = Date.now();
    let ultimoError;

    // Intento inicial + reintentos configurados.
    for (let intento = 0; intento <= reintentos; intento += 1) {
      try {
        const resultado = await funcionOriginal(...args);
        const duracion = Date.now() - inicio;
        // Medicion de tiempo (parte del decorador).
        console.log(`[decoradorReintentos] ${nombre} OK en ${duracion} ms (intento ${intento + 1}).`);
        return resultado;
      } catch (error) {
        ultimoError = error;

        const esUltimo = intento === reintentos;
        if (esUltimo || !debeReintentar(error)) {
          const duracion = Date.now() - inicio;
          console.error(
            `[decoradorReintentos] ${nombre} FALLO tras ${intento + 1} intento(s) en ${duracion} ms.`
          );
          throw error;
        }

        // Espera exponencial simple antes del siguiente intento.
        const espera = esperaBase * Math.pow(2, intento);
        console.warn(
          `[decoradorReintentos] ${nombre} fallo (intento ${intento + 1}). Reintentando en ${espera} ms...`
        );
        await new Promise((resolver) => setTimeout(resolver, espera));
      }
    }

    // Salvaguarda: nunca deberia llegarse aqui.
    throw ultimoError;
  };
}

module.exports = { conReintentos };
