/**
 * PATRÓN STRATEGY - Estrategia de ingreso por CORREO y contraseña.
 *
 * Implementa iniciarSesion({ correo, password }) verificando las credenciales
 * contra la base de datos.
 */
const { EstrategiaBase } = require('./EstrategiaBase');
const { ErrorAplicacion } = require('../../errores/ErrorAplicacion');
const { CuentaRepositorio } = require('../../modelos/repositorios/CuentaRepositorio');
const { hashPassword } = require('../../utilidades/seguridad');

class EstrategiaCorreo extends EstrategiaBase {
  get nombre() {
    return 'correo';
  }

  /**
   * Verifica correo + contraseña.
   *
   * REGLAS DE SEGURIDAD:
   *  - Si el correo no existe o la contraseña es incorrecta -> MISMO mensaje (401),
   *    para no revelar qué correos están registrados.
   *  - Si las credenciales son correctas pero la cuenta NO está verificada -> 403.
   */
  async iniciarSesion({ correo, password }) {
    const mensajeGenerico = 'Correo o contraseña inválidos';

    const correoLimpio = String(correo).trim().toLowerCase();
    const cuenta = await CuentaRepositorio.buscarPorCorreo(correoLimpio);

    // Correo inexistente o cuenta sin contraseña (solo OAuth) -> error genérico.
    if (!cuenta || !cuenta.passwordHash || !cuenta.sal) {
      throw new ErrorAplicacion(mensajeGenerico, 401);
    }

    // Comparamos el hash de (sal + password) con el almacenado.
    const hashCalculado = hashPassword(cuenta.sal, password);
    if (hashCalculado !== cuenta.passwordHash) {
      throw new ErrorAplicacion(mensajeGenerico, 401);
    }

    // Contraseña correcta pero la cuenta no está verificada.
    if (!cuenta.verificado) {
      throw new ErrorAplicacion('La cuenta no está verificada. Revisa tu correo.', 403);
    }

    return { cuenta };
  }
}

module.exports = { EstrategiaCorreo };
