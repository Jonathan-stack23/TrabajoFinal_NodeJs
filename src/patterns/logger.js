/**
 * PATRÓN SINGLETON (logger)
 *
 * Un único objeto de registro compartido por toda la aplicación. Se usa para
 * dejar trazas de información, advertencias y errores en consola sin crear
 * múltiples instancias ni depender de librerías externas.
 */
class Logger {
  // Instancia única (estado privado de la clase).
  static #instancia = null;

  constructor() {
    // Si ya existe una instancia, devuelve la misma (evita duplicados).
    if (Logger.#instancia) {
      return Logger.#instancia;
    }
    Logger.#instancia = this;
  }

  /** Devuelve (creando si hace falta) la instancia única del logger. */
  static obtenerInstancia() {
    if (!Logger.#instancia) {
      Logger.#instancia = new Logger();
    }
    return Logger.#instancia;
  }

  /** Marca de tiempo uniforme para todas las trazas. */
  #marcaTiempo() {
    return new Date().toISOString();
  }

  info(mensaje, ...extra) {
    console.log(`[INFO]  ${this.#marcaTiempo()} - ${mensaje}`, ...extra);
  }

  advertencia(mensaje, ...extra) {
    console.warn(`[WARN]  ${this.#marcaTiempo()} - ${mensaje}`, ...extra);
  }

  error(mensaje, ...extra) {
    console.error(`[ERROR] ${this.#marcaTiempo()} - ${mensaje}`, ...extra);
  }
}

// Se exporta directamente la instancia única (Singleton).
module.exports = Logger.obtenerInstancia();
