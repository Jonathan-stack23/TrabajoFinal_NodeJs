/**
 * Vinculación / creación de cuentas durante un ingreso OAuth.
 *
 * Función compartida por las estrategias de Google y Facebook. Aplica las
 * reglas de negocio de OAuth:
 *   1) Si ya existe la identidad (proveedor + id de usuario) -> usar su cuenta.
 *   2) Si existe una cuenta con ese correo -> vincular la identidad; si esa
 *      cuenta NO estaba verificada, se anula su contraseña y se marca verificada.
 *   3) Si no existe -> crear una cuenta nueva ya verificada y vincularla.
 *
 * (No es un patrón por sí sola; es lógica común de las estrategias OAuth.)
 */
const { CuentaRepositorio } = require('../../modelos/repositorios/CuentaRepositorio');
const { IdentidadRepositorio } = require('../../modelos/repositorios/IdentidadRepositorio');

async function vincularOCrearCuenta({ proveedor, proveedorUsuarioId, correo, nombre }) {
  const correoLimpio = String(correo).trim().toLowerCase();

  // 1) ¿Ya existe una identidad para este usuario del proveedor?
  const identidadExistente = await IdentidadRepositorio.buscarPorProveedorUsuario(proveedor, proveedorUsuarioId);
  if (identidadExistente) {
    const cuenta = await CuentaRepositorio.buscarPorId(identidadExistente.cuentaId);
    return { cuenta };
  }

  // 2) ¿Existe una cuenta con ese correo? -> vincular identidad.
  let cuenta = await CuentaRepositorio.buscarPorCorreo(correoLimpio);
  if (cuenta) {
    await IdentidadRepositorio.crear({ cuentaId: cuenta.id, proveedor, proveedorUsuarioId });

    // Si la cuenta no estaba verificada, el proveedor confirma el correo:
    // se anula su contraseña y se marca verificada.
    if (!cuenta.verificado) {
      cuenta = await CuentaRepositorio.anularPasswordYVerificar(cuenta.id);
    }
    return { cuenta };
  }

  // 3) Cuenta nueva: se crea sin contraseña y verificada (correo confiable del proveedor).
  cuenta = await CuentaRepositorio.crear({
    correo: correoLimpio,
    nombre: (nombre || correoLimpio).trim(),
    passwordHash: null,
    sal: null,
  });
  cuenta = await CuentaRepositorio.marcarVerificada(cuenta.id);
  await IdentidadRepositorio.crear({ cuentaId: cuenta.id, proveedor, proveedorUsuarioId });

  return { cuenta };
}

module.exports = { vincularOCrearCuenta };
