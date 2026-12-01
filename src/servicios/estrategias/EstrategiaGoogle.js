/**
 * PATRÓN STRATEGY - Estrategia de ingreso con GOOGLE (OAuth 2.0, Authorization Code).
 *
 * Scopes solicitados: openid email profile.
 * Se usa "fetch" nativo de Node 20 para hablar con los endpoints de Google.
 */
const { EstrategiaOAuthBase } = require('./EstrategiaOAuthBase');
const { ErrorAplicacion } = require('../../errores/ErrorAplicacion');
const { config } = require('../../config/env');

class EstrategiaGoogle extends EstrategiaOAuthBase {
  get nombre() {
    return 'google';
  }

  /** Construye la URL de autorización de Google (incluye el state). */
  obtenerUrlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: config.GOOGLE_CLIENT_ID,
      redirect_uri: config.GOOGLE_REDIRECT_URI,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'offline',
      prompt: 'consent',
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${parametros.toString()}`;
  }

  /** Canjea el "code" por un access_token en el endpoint de tokens de Google. */
  async intercambiarCodigo(code) {
    const respuesta = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: config.GOOGLE_CLIENT_ID,
        client_secret: config.GOOGLE_CLIENT_SECRET,
        redirect_uri: config.GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      }),
    });

    const datos = await respuesta.json();
    if (!respuesta.ok || !datos.access_token) {
      throw new ErrorAplicacion('No se pudo obtener el token de Google', 400);
    }
    return datos.access_token;
  }

  /** Obtiene el perfil del usuario desde el endpoint userinfo de Google. */
  async obtenerPerfil(accessToken) {
    const respuesta = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const datos = await respuesta.json();
    if (!respuesta.ok) {
      throw new ErrorAplicacion('No se pudo obtener el perfil de Google', 400);
    }

    // Mapear a la forma común { id, correo, nombre }.
    return {
      id: datos.sub,
      correo: datos.email,
      nombre: datos.name,
    };
  }
}

module.exports = { EstrategiaGoogle };
