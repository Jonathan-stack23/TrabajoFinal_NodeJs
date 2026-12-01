/**
 * Validadores manuales de entrada.
 *
 * Cada función devuelve un ARREGLO de errores (strings). Si el arreglo está
 * vacío, los datos son válidos. El controlador responde 400 con esos detalles
 * cuando hay errores.
 */

// Formato básico de correo electrónico.
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Contraseña: mínimo 8 caracteres, con al menos una mayúscula, una minúscula y un número.
const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/** Valida los datos de REGISTRO. */
function validarRegistro({ correo, password, nombre } = {}) {
  const errores = [];

  if (!correo || !String(correo).trim()) {
    errores.push('El correo es obligatorio');
  } else if (!REGEX_CORREO.test(String(correo).trim())) {
    errores.push('El correo no tiene un formato válido');
  }

  if (!password) {
    errores.push('La contraseña es obligatoria');
  } else if (!REGEX_PASSWORD.test(String(password))) {
    errores.push('La contraseña debe tener mínimo 8 caracteres, con al menos una mayúscula, una minúscula y un número');
  }

  if (!nombre || !String(nombre).trim()) {
    errores.push('El nombre es obligatorio');
  }

  return errores;
}

/** Valida los datos de LOGIN. */
function validarLogin({ correo, password } = {}) {
  const errores = [];

  if (!correo || !String(correo).trim()) {
    errores.push('El correo es obligatorio');
  }
  if (!password) {
    errores.push('La contraseña es obligatoria');
  }

  return errores;
}

/** Valida la VERIFICACIÓN por código de 6 dígitos. */
function validarCodigo({ correo, codigo } = {}) {
  const errores = [];

  if (!correo || !String(correo).trim()) {
    errores.push('El correo es obligatorio');
  }
  if (!codigo || !String(codigo).trim()) {
    errores.push('El código es obligatorio');
  } else if (!/^\d{6}$/.test(String(codigo).trim())) {
    errores.push('El código debe tener 6 dígitos');
  }

  return errores;
}

/** Valida el REENVÍO de verificación. */
function validarReenvio({ correo } = {}) {
  const errores = [];
  if (!correo || !String(correo).trim()) {
    errores.push('El correo es obligatorio');
  }
  return errores;
}

/** Valida la presencia del token del enlace de verificación (GET). */
function validarTokenEnlace({ token } = {}) {
  const errores = [];
  if (!token || !String(token).trim()) {
    errores.push('El parámetro token es obligatorio');
  }
  return errores;
}

/** Valida la presencia del código OAuth de un solo uso. */
function validarCodigoOAuth({ codigo } = {}) {
  const errores = [];
  if (!codigo || !String(codigo).trim()) {
    errores.push('El código es obligatorio');
  }
  return errores;
}

module.exports = {
  validarRegistro,
  validarLogin,
  validarCodigo,
  validarReenvio,
  validarTokenEnlace,
  validarCodigoOAuth,
};
