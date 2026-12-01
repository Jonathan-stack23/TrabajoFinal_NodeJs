/**
 * src/middleware/authMiddleware.js
 * -----------------------------------------------------------------------------
 * Middleware de autenticacion JWT (HS256).
 * Lee el encabezado "Authorization: Bearer <token>", valida el token con
 * jsonwebtoken y deja el payload en "req.usuario".
 * Si falta, es invalido o esta expirado responde 401 con el formato unico
 * { error, detalles: [] }.
 * -----------------------------------------------------------------------------
 */

const jwt = require('jsonwebtoken');
const configuracion = require('../config/env');

/**
 * Extrae el token del encabezado Authorization.
 * @param {import('express').Request} req
 * @returns {string} token o cadena vacia si no viene con formato Bearer.
 */
function extraerToken(req) {
  const encabezado = req.headers['authorization'] || req.headers['Authorization'];
  if (!encabezado || typeof encabezado !== 'string') {
    return '';
  }
  const partes = encabezado.split(' ');
  // Se espera exactamente "Bearer <token>".
  if (partes.length !== 2 || partes[0].toLowerCase() !== 'bearer') {
    return '';
  }
  return partes[1].trim();
}

/**
 * Middleware que valida el JWT. Deja el payload en req.usuario.
 */
function authMiddleware(req, res, next) {
  const token = extraerToken(req);

  // 1) Falta el token -> 401.
  if (!token) {
    return res.status(401).json({
      error: 'No se proporciono un token de autenticacion Bearer valido.',
      detalles: []
    });
  }

  // 2) No hay secreto configurado -> error de servidor (no se puede validar).
  if (!configuracion.jwtSecreto) {
    console.error('[authMiddleware] JWT_SECRET no esta configurado.');
    return res.status(500).json({
      error: 'Configuracion del servidor incompleta (JWT_SECRET).',
      detalles: []
    });
  }

  try {
    // Verifica firma (HS256) y expiracion.
    const payload = jwt.verify(token, configuracion.jwtSecreto, {
      algorithms: ['HS256']
    });

    // Guarda el payload para los controladores (sub, correo).
    req.usuario = {
      sub: payload.sub,
      correo: payload.correo
    };

    return next();
  } catch (error) {
    // Token invalido o expirado -> 401.
    const motivo = error.name === 'TokenExpiredError'
      ? 'El token ha expirado.'
      : 'El token es invalido.';

    return res.status(401).json({
      error: motivo,
      detalles: []
    });
  }
}

module.exports = authMiddleware;
