/**
 * PATRÓN STRATEGY - Base para las estrategias OAuth (Google y Facebook).
 *
 * Reutiliza el mismo flujo para ambos proveedores:
 *   iniciarSesion({ code })  ->  canjea el código  ->  obtiene el perfil  ->  vincula la cuenta.
 *
 * Las subclases solo definen los detalles propios de cada proveedor:
 *   - nombre
 *   - obtenerUrlAutorizacion(state)
 *   - intercambiarCodigo(code)  -> devuelve un access_token
 *   - obtenerPerfil(accessToken) -> devuelve { id, correo, nombre }
 */
const { EstrategiaBase } = require('./EstrategiaBase');
const { ErrorAplicacion } = require('../../errores/ErrorAplicacion');
const { vincularOCrearCuenta } = require('./vinculacionCuenta');

class EstrategiaOAuthBase extends EstrategiaBase {
  /** Firma común: recibe el código de autorización entregado por el proveedor. */
  async iniciarSesion({ code }) {
    if (!code) {
      throw new ErrorAplicacion('Falta el código de autorización', 400);
    }

    // 1) Cambiar el "code" por un access_token del proveedor.
    const tokenAcceso = await this.intercambiarCodigo(code);

    // 2) Consultar el perfil del usuario en el proveedor.
    const perfil = await this.obtenerPerfil(tokenAcceso);

    // Si el proveedor no entrega correo, no podemos identificar la cuenta.
    if (!perfil || !perfil.correo) {
      throw new ErrorAplicacion(`El proveedor ${this.nombre} no entregó un correo electrónico`, 400);
    }

    // 3) Vincular a una cuenta existente o crear una nueva.
    return vincularOCrearCuenta({
      proveedor: this.nombre,
      proveedorUsuarioId: perfil.id,
      correo: perfil.correo,
      nombre: perfil.nombre,
    });
  }
}

module.exports = { EstrategiaOAuthBase };
