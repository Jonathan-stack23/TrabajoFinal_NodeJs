/**
 * PATRÓN STRATEGY - Estrategia de ingreso con FACEBOOK (OAuth 2.0, Authorization Code).
 *
 * Scopes solicitados: email public_profile.
 * Se usa "fetch" nativo de Node 20 para hablar con los endpoints de Facebook.
 */
const { EstrategiaOAuthBase } = require('./EstrategiaOAuthBase');
const { ErrorAplicacion } = require('../../errores/ErrorAplicacion');
const { config } = require('../../config/env');

class EstrategiaFacebook extends EstrategiaOAuthBase {
  get nombre() {
    return 'facebook';
  }

  /** Construye la URL de autorización de Facebook (incluye el state). */
  obtenerUrlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: config.FACEBOOK_APP_ID,
      redirect_uri: config.FACEBOOK_REDIRECT_URI,
      response_type: 'code',
      scope: 'email public_profile',
      state,
    });
    return `https://www.facebook.com/v19.0/dialog/oauth?${parametros.toString()}`;
  }

  /** Canjea el "code" por un access_token en el endpoint de Facebook. */
  async intercambiarCodigo(code) {
    const parametros = new URLSearchParams({
      client_id: config.FACEBOOK_APP_ID,
      client_secret: config.FACEBOOK_APP_SECRET,
      redirect_uri: config.FACEBOOK_REDIRECT_URI,
      code,
    });

    const respuesta = await fetch(`https://graph.facebook.com/v19.0/oauth/access_token?${parametros.toString()}`);
    const datos = await respuesta.json();

    if (!respuesta.ok || !datos.access_token) {
      throw new ErrorAplicacion('No se pudo obtener el token de Facebook', 400);
    }
    return datos.access_token;
  }

  /** Obtiene el perfil del usuario desde el Graph API de Facebook. */
  async obtenerPerfil(accessToken) {
    const parametros = new URLSearchParams({
      fields: 'id,name,email',
      access_token: accessToken,
    });

    const respuesta = await fetch(`https://graph.facebook.com/me?${parametros.toString()}`);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new ErrorAplicacion('No se pudo obtener el perfil de Facebook', 400);
    }

    // Mapear a la forma común { id, correo, nombre }.
    // (Facebook puede NO devolver "email" si el usuario no lo autoriza.)
    return {
      id: datos.id,
      correo: datos.email,
      nombre: datos.name,
    };
  }
}

module.exports = { EstrategiaFacebook };
