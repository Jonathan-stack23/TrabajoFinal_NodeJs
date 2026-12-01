/**
 * Servicio de correo basado en EmailJS.
 *
 * PATRÓN SINGLETON: existe una única instancia del servicio en toda la app.
 *
 * IMPORTANTE: el correo SIEMPRE se envía desde el backend (requiere la clave
 * privada). Si el envío falla por cualquier motivo, el flujo NO se detiene:
 * se registra el error y se continúa.
 */
const emailjs = require('@emailjs/nodejs');
const { config } = require('../config/env');
const logger = require('../patterns/logger');

class EmailService {
  static #instancia = null;

  constructor() {
    if (EmailService.#instancia) {
      return EmailService.#instancia;
    }
    EmailService.#instancia = this;
  }

  /** Devuelve (creando si hace falta) la instancia única del servicio. */
  static obtenerInstancia() {
    if (!EmailService.#instancia) {
      EmailService.#instancia = new EmailService();
    }
    return EmailService.#instancia;
  }

  /**
   * Envía el correo de verificación con los parámetros esperados por la plantilla.
   * @param {{ correo:string, nombre:string, codigo:string, enlace:string }} datos
   * @returns {Promise<{enviado:boolean, motivo?:string}>} Nunca lanza excepción.
   */
  async enviarVerificacion({ correo, nombre, codigo, enlace }) {
    try {
      // Si EmailJS no está configurado, se omite el envío pero el flujo continúa.
      if (!config.EMAILJS_SERVICE_ID || !config.EMAILJS_TEMPLATE_ID) {
        logger.advertencia('EmailJS sin configurar: se omite el envío del correo de verificación.');
        return { enviado: false, motivo: 'EmailJS no configurado' };
      }

      // Parámetros que consume la plantilla de EmailJS.
      const parametros = {
        to_email: correo,
        nombre,
        codigo,
        enlace,
      };

      await emailjs.send(
        config.EMAILJS_SERVICE_ID,
        config.EMAILJS_TEMPLATE_ID,
        parametros,
        {
          publicKey: config.EMAILJS_PUBLIC_KEY,
          privateKey: config.EMAILJS_PRIVATE_KEY,
        },
      );

      logger.info(`Correo de verificación enviado a ${correo}`);
      return { enviado: true };
    } catch (error) {
      // Un fallo de correo NUNCA debe detener el registro ni la verificación.
      logger.error(`No se pudo enviar el correo a ${correo}: ${error.message}`);
      return { enviado: false, motivo: error.message };
    }
  }
}

// Se exporta la instancia única (Singleton).
module.exports = EmailService.obtenerInstancia();
