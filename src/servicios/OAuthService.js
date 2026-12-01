/**
 * Servicio del flujo OAuth (Google / Facebook).
 *
 * Orquesta el patrón Strategy mediante la FabricaEstrategias:
 *   - obtenerUrlAutorizacion(): genera y guarda el "state", devuelve la URL.
 *   - procesarCallback(): valida el state, autentica con la estrategia y genera
 *     un código de un solo uso (codigo_oauth) para redirigir al cliente.
 *
 * El JWT NUNCA viaja en la URL: solo se envía el código de un solo uso.
 */
const { config } = require('../config/env');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');
const { FabricaEstrategias } = require('./estrategias/FabricaEstrategias');
const { OAuthStateRepositorio } = require('../modelos/repositorios/OAuthStateRepositorio');
const { CodigoOAuthRepositorio } = require('../modelos/repositorios/CodigoOAuthRepositorio');
const { generarToken } = require('../utilidades/seguridad');

// Vigencia del state (10 minutos) según la convención del proyecto.
const MINUTOS_STATE = 10;

class OAuthService {
  /**
   * Inicia el flujo OAuth: crea el state, lo guarda y devuelve la URL de autorización.
   * @param {'google'|'facebook'} proveedor
   */
  async obtenerUrlAutorizacion(proveedor) {
    // Factory Method: se obtiene la estrategia del proveedor solicitado.
    const estrategia = FabricaEstrategias.crear(proveedor);

    // state aleatorio, de un solo uso y con expiración corta.
    const state = generarToken(24);
    const expiraEn = new Date(Date.now() + MINUTOS_STATE * 60 * 1000);
    await OAuthStateRepositorio.crear({ state, proveedor: estrategia.nombre, expiraEn });

    return estrategia.obtenerUrlAutorizacion(state);
  }

  /**
   * Procesa el callback del proveedor.
   * @param {'google'|'facebook'} proveedor
   * @param {{ code?:string, state?:string, error?:string }} query Parámetros de la URL.
   * @returns {Promise<string>} URL de redirección del cliente con el código de un solo uso.
   */
  async procesarCallback(proveedor, query = {}) {
    // Si el usuario cancela la autorización, el proveedor envía "error".
    if (query.error) {
      throw new ErrorAplicacion('El usuario canceló o rechazó la autorización', 400);
    }

    // Debe venir el state para validarlo.
    if (!query.state) {
      throw new ErrorAplicacion('Falta el parámetro state en el callback', 400);
    }

    // Verificar que el state existe, no se usó y no venció (protección CSRF).
    const registroState = await OAuthStateRepositorio.buscarVigente(query.state, proveedor);
    if (!registroState) {
      throw new ErrorAplicacion('state inválido, usado o vencido', 403);
    }
    await OAuthStateRepositorio.marcarUsado(registroState.id);

    // Debe venir el código de autorización.
    if (!query.code) {
      throw new ErrorAplicacion('Falta el código de autorización en el callback', 400);
    }

    // Strategy: la estrategia del proveedor autentica y devuelve la cuenta.
    const estrategia = FabricaEstrategias.crear(proveedor);
    const { cuenta } = await estrategia.iniciarSesion({ code: query.code });

    // Código de un solo uso que el cliente canjeará por el JWT.
    const codigoOAuth = generarToken(24);
    const expiraEn = new Date(Date.now() + config.OAUTH_CODE_MINUTES * 60 * 1000);
    await CodigoOAuthRepositorio.crear({ codigo: codigoOAuth, cuentaId: cuenta.id, expiraEn });

    // Redirección al cliente con el código (NUNCA con el JWT).
    return `${config.APP_REDIRECT_URL}?codigo=${codigoOAuth}`;
  }

  /**
   * Ruta de prueba para el navegador: simplemente muestra el código recibido.
   */
  async obtenerResultado(codigo) {
    if (!codigo) {
      throw new ErrorAplicacion('Falta el parámetro codigo', 400);
    }
    return {
      mensaje: 'Código OAuth recibido correctamente. Envíalo en POST /api/auth/oauth/token para obtener el JWT.',
      codigo,
    };
  }
}

module.exports = { OAuthService };
