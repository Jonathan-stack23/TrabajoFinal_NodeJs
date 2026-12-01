/**
 * Controlador HTTP de autenticación.
 *
 * CAPA CONTROLADOR: recibe req/res, valida la entrada con los validadores y
 * delega en los SERVICIOS. NO contiene SQL. Cada handler está envuelto en
 * try/catch y llama a next(err) para delegar en el manejador de errores.
 */
const { AuthService } = require('../servicios/AuthService');
const { OAuthService } = require('../servicios/OAuthService');
const {
  validarRegistro,
  validarLogin,
  validarCodigo,
  validarReenvio,
  validarTokenEnlace,
  validarCodigoOAuth,
} = require('../validadores/authValidadores');

const authService = new AuthService();
const oauthService = new OAuthService();

/** Responde 400 con el formato único cuando hay errores de validación. */
function responderValidacion(res, errores) {
  return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
}

// ------------------------------ REGISTRO ------------------------------

/** POST /api/auth/registro */
async function registro(req, res, next) {
  try {
    const errores = validarRegistro(req.body);
    if (errores.length) {
      return responderValidacion(res, errores);
    }
    const resultado = await authService.registrar(req.body);
    return res.status(201).json(resultado);
  } catch (err) {
    return next(err);
  }
}

// --------------------------- VERIFICACIÓN -----------------------------

/** POST /api/auth/verificar  { correo, codigo } */
async function verificarCodigo(req, res, next) {
  try {
    const errores = validarCodigo(req.body);
    if (errores.length) {
      return responderValidacion(res, errores);
    }
    const resultado = await authService.verificarCodigo(req.body);
    return res.status(200).json(resultado);
  } catch (err) {
    return next(err);
  }
}

/** GET /api/auth/verificar?token=... */
async function verificarEnlace(req, res, next) {
  try {
    const errores = validarTokenEnlace(req.query);
    if (errores.length) {
      return responderValidacion(res, errores);
    }
    const resultado = await authService.verificarEnlace({ token: req.query.token });
    return res.status(200).json(resultado);
  } catch (err) {
    return next(err);
  }
}

/** POST /api/auth/reenviar-verificacion { correo } */
async function reenviarVerificacion(req, res, next) {
  try {
    const errores = validarReenvio(req.body);
    if (errores.length) {
      return responderValidacion(res, errores);
    }
    const resultado = await authService.reenviarVerificacion(req.body);
    return res.status(200).json(resultado);
  } catch (err) {
    return next(err);
  }
}

// -------------------------------- LOGIN -------------------------------

/** POST /api/auth/login { correo, password } */
async function login(req, res, next) {
  try {
    const errores = validarLogin(req.body);
    if (errores.length) {
      return responderValidacion(res, errores);
    }
    const resultado = await authService.login(req.body);
    return res.status(200).json(resultado);
  } catch (err) {
    return next(err);
  }
}

// -------------------------------- OAuth -------------------------------

/** GET /api/auth/google -> redirige al proveedor. */
async function inicioGoogle(req, res, next) {
  try {
    const url = await oauthService.obtenerUrlAutorizacion('google');
    return res.redirect(url);
  } catch (err) {
    return next(err);
  }
}

/** GET /api/auth/google/callback -> procesa la respuesta de Google. */
async function callbackGoogle(req, res, next) {
  try {
    const url = await oauthService.procesarCallback('google', req.query);
    return res.redirect(url);
  } catch (err) {
    return next(err);
  }
}

/** GET /api/auth/facebook -> redirige al proveedor. */
async function inicioFacebook(req, res, next) {
  try {
    const url = await oauthService.obtenerUrlAutorizacion('facebook');
    return res.redirect(url);
  } catch (err) {
    return next(err);
  }
}

/** GET /api/auth/facebook/callback -> procesa la respuesta de Facebook. */
async function callbackFacebook(req, res, next) {
  try {
    const url = await oauthService.procesarCallback('facebook', req.query);
    return res.redirect(url);
  } catch (err) {
    return next(err);
  }
}

/** POST /api/auth/oauth/token { codigo } -> canjea el código por un JWT. */
async function canjearTokenOAuth(req, res, next) {
  try {
    const errores = validarCodigoOAuth(req.body);
    if (errores.length) {
      return responderValidacion(res, errores);
    }
    const resultado = await authService.canjearCodigoOAuth(req.body);
    return res.status(200).json(resultado);
  } catch (err) {
    return next(err);
  }
}

/** GET /api/auth/oauth/resultado?codigo=... -> ruta de prueba para el navegador. */
async function resultadoOAuth(req, res, next) {
  try {
    const resultado = await oauthService.obtenerResultado(req.query.codigo);
    return res.status(200).json(resultado);
  } catch (err) {
    return next(err);
  }
}

// -------------------------------- PERFIL ------------------------------

/** GET /api/auth/perfil (requiere Bearer) -> datos públicos de la cuenta. */
async function perfil(req, res, next) {
  try {
    const datos = await authService.perfil(req.usuario.sub);
    return res.status(200).json({ usuario: datos });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  registro,
  verificarCodigo,
  verificarEnlace,
  reenviarVerificacion,
  login,
  inicioGoogle,
  callbackGoogle,
  inicioFacebook,
  callbackFacebook,
  canjearTokenOAuth,
  resultadoOAuth,
  perfil,
};
