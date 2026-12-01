/**
 * Middleware de autenticación (JWT).
 *
 * Lee la cabecera "Authorization: Bearer <token>", verifica el token y, si es
 * válido, deja el payload en "req.usuario" para el resto de la cadena.
 * Si falta, es inválido o expiró, responde 401 con el formato de error único.
 */
const { verificarToken } = require('../utilidades/jwt');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

function autenticar(req, res, next) {
  try {
    const cabecera = req.headers.authorization || '';

    // Debe venir con el esquema "Bearer".
    if (!cabecera.startsWith('Bearer ')) {
      throw new ErrorAplicacion('Token de autenticación ausente o mal formado', 401);
    }

    const token = cabecera.slice(7).trim();
    if (!token) {
      throw new ErrorAplicacion('Token de autenticación ausente o mal formado', 401);
    }

    // Verifica firma y expiración; lanza excepción si algo falla.
    const payload = verificarToken(token);

    // Payload disponible para los controladores posteriores ({ sub, correo, iat, exp }).
    req.usuario = payload;
    next();
  } catch (error) {
    // Si ya es un error de la aplicación, se deja pasar tal cual.
    if (error instanceof ErrorAplicacion) {
      return next(error);
    }
    // Cualquier error de jsonwebtoken (vencido / inválido) se traduce a 401.
    return next(new ErrorAplicacion('Token inválido o expirado', 401));
  }
}

module.exports = { autenticar };
