/**
 * src/config/env.js
 * -----------------------------------------------------------------------------
 * Centraliza la lectura de variables de entorno.
 * Se carga "dotenv" UNA sola vez aqui para que el resto del codigo lea
 * valores ya normalizados (con respaldos y tipos correctos).
 * -----------------------------------------------------------------------------
 */

// Carga las variables del archivo .env al process.env (si existe).
require('dotenv').config();

/**
 * Lee una variable de entorno con respaldo y valor por defecto.
 * @param {string[]} nombres - Lista de nombres posibles (orden de prioridad).
 * @param {string} porDefecto - Valor a usar si ninguno esta definido.
 * @returns {string}
 */
function leerVariable(nombres, porDefecto = '') {
  for (const nombre of nombres) {
    const valor = process.env[nombre];
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      return String(valor).trim();
    }
  }
  return porDefecto;
}

// Puerto del microservicio: se prioriza PORT y se usa SERVER_PORT como respaldo.
const puerto = Number(leerVariable(['PORT', 'SERVER_PORT'], '3002'));

// Objeto de configuracion exportado (inmutable por convencion de uso).
const configuracion = {
  // Puerto de escucha (por defecto 3002 si nada esta definido).
  puerto: Number.isFinite(puerto) && puerto > 0 ? puerto : 3002,

  // Secreto JWT y expiracion esperada del token.
  jwtSecreto: leerVariable(['JWT_SECRET'], ''),
  jwtExpiraEn: leerVariable(['JWT_EXPIRES_IN'], '1h'),

  // Origen(es) permitidos por CORS. "*" permite todos.
  corsOrigen: leerVariable(['CORS_ORIGIN'], '*'),

  // URL base del microservicio de gestion de personal.
  gestionUrl: leerVariable(['GESTION_URL'], ''),

  // Timeout (ms) de la llamada HTTPS a gestion (default 8000).
  gestionTimeoutMs: Number(leerVariable(['GESTION_TIMEOUT_MS'], '8000')) || 8000,

  // Cantidad de reintentos que aplicara el decorador al llamar a gestion.
  gestionReintentos: Number(leerVariable(['GESTION_REINTENTOS'], '2')) || 0
};

module.exports = configuracion;
