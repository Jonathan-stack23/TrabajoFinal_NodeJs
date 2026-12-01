/**
 * PATRÓN OBSERVER + SINGLETON (bus de eventos)
 *
 * Implementa un "bus" de eventos al que distintos módulos se pueden suscribir.
 * Cuando ocurre un hecho relevante (por ejemplo, "cuenta.registrada") el emisor
 * NO conoce a los observadores: solo notifica al bus, y este avisa a todos los
 * suscriptores. Así se desacopla el registro de cuentas del envío de correos.
 *
 * Además es SINGLETON: toda la aplicación comparte el mismo bus.
 */
const logger = require('./logger');

class EventBus {
  // Instancia única (Singleton).
  static #instancia = null;

  // Mapa: nombre del evento -> lista de funciones observadoras.
  #suscriptores = new Map();

  constructor() {
    if (EventBus.#instancia) {
      return EventBus.#instancia;
    }
    EventBus.#instancia = this;
  }

  /** Devuelve (creando si hace falta) la instancia única del bus. */
  static obtenerInstancia() {
    if (!EventBus.#instancia) {
      EventBus.#instancia = new EventBus();
    }
    return EventBus.#instancia;
  }

  /**
   * Suscribe un observador a un evento.
   * @param {string} evento     Nombre del evento ("cuenta.registrada", ...).
   * @param {Function} callback Función a ejecutar cuando se emita el evento.
   * @returns {Function} Función para cancelar la suscripción si se desea.
   */
  suscribir(evento, callback) {
    if (!this.#suscriptores.has(evento)) {
      this.#suscriptores.set(evento, []);
    }
    this.#suscriptores.get(evento).push(callback);

    // Devuelve una función de "des-suscripción".
    return () => {
      const lista = this.#suscriptores.get(evento) || [];
      this.#suscriptores.set(
        evento,
        lista.filter((cb) => cb !== callback),
      );
    };
  }

  /**
   * Notifica a todos los observadores suscritos a un evento.
   * @param {string} evento Nombre del evento.
   * @param {*} datos       Información enviada a los observadores.
   */
  emitir(evento, datos) {
    const lista = this.#suscriptores.get(evento) || [];
    lista.forEach((callback) => {
      try {
        // Se ejecuta el observador. Si devuelve una promesa, se captura su error
        // para que un fallo (por ejemplo de correo) no rompa el flujo principal.
        const resultado = callback(datos);
        if (resultado && typeof resultado.catch === 'function') {
          resultado.catch((err) => logger.error(`Observador de "${evento}" falló: ${err.message}`));
        }
      } catch (err) {
        logger.error(`Observador de "${evento}" falló: ${err.message}`);
      }
    });
  }
}

// Se exporta directamente la instancia única (Singleton).
module.exports = EventBus.obtenerInstancia();
