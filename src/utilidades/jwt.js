/**
 * Utilidades para firmar y verificar JSON Web Tokens.
 *
 * Algoritmo: HS256 (simétrico, con el secreto JWT_SECRET).
 * Payload: { sub: String(id), correo }  (el "sub" identifica la cuenta).
 */
const jwt = require('jsonwebtoken');
const { config } = require('../config/env');

/**
 * Firma un token para una cuenta.
 * @param {{ id: string|number, correo: string }} cuenta
 * @returns {string} El token firmado.
 */
function firmarToken(cuenta) {
  const payload = {
    sub: String(cuenta.id),
    correo: cuenta.correo,
  };
  return jwt.sign(payload, config.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: config.JWT_EXPIRES_IN,
  });
}

/**
 * Verifica un token y devuelve su payload.
 * Lanza un error si es inválido o si ya expiró.
 * @param {string} token
 */
function verificarToken(token) {
  return jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] });
}

module.exports = { firmarToken, verificarToken };
