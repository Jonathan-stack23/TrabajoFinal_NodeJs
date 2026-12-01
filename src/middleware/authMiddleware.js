// ============================================================================
// middleware/authMiddleware.js
// Middleware de AUTENTICACIÓN con JWT (HS256).
// Lee la cabecera `Authorization: Bearer <token>`. Si falta, es inválido o
// expiró, responde 401 con el formato único { error, detalles: [] }. Si es
// válido, deja el payload en req.usuario y continúa.
// ============================================================================

const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');

function autenticar(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const partes = cabecera.split(' ');

  // Debe venir "Bearer <token>".
  if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
    return res.status(401).json({
      error: 'Token de autenticación no proporcionado o mal formado',
      detalles: [],
    });
  }

  const token = partes[1];
  try {
    // Verifica firma, expiración y algoritmo esperado.
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    req.usuario = payload; // { sub, correo, ... } disponible en los controladores.
    return next();
  } catch (error) {
    return res.status(401).json({
      error: 'Token inválido o expirado',
      detalles: [],
    });
  }
}

module.exports = { autenticar };
