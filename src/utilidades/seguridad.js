/**
 * Utilidades de seguridad basadas en el módulo nativo "crypto" de Node.
 *
 * Se centralizan aquí para no repetir lógica en servicios y modelos.
 */
const crypto = require('crypto');

/**
 * Genera una "sal" aleatoria (16 bytes en hexadecimal = 32 caracteres).
 * La sal se combina con la contraseña antes de calcular el hash.
 */
function generarSal() {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Calcula el hash SHA-256 de (sal + contraseña).
 * Se guarda el hash, NUNCA la contraseña en texto plano.
 * @param {string} sal
 * @param {string} password
 */
function hashPassword(sal, password) {
  return crypto.createHash('sha256').update(`${sal}${password}`).digest('hex');
}

/**
 * Calcula el hash SHA-256 de un texto cualquiera.
 * Se usa para almacenar códigos y tokens sin guardarlos en claro.
 */
function hashTexto(texto) {
  return crypto.createHash('sha256').update(String(texto)).digest('hex');
}

/**
 * Genera un código numérico de 6 dígitos (rellenado con ceros a la izquierda).
 * Usa crypto.randomInt para obtener aleatoriedad segura.
 */
function generarCodigoNumerico() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

/**
 * Genera un token aleatorio en hexadecimal.
 * @param {number} bytes Cantidad de bytes de entropía (por defecto 32).
 */
function generarToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

module.exports = {
  generarSal,
  hashPassword,
  hashTexto,
  generarCodigoNumerico,
  generarToken,
};
