// ============================================================================
// validadores/validadorTelefono.js
// Reglas de validación de un TELÉFONO (tabla telefono).
// ============================================================================

const { CadenaValidacion } = require('../patterns/CadenaValidacion');
const { esEnteroPositivo, esNumeroTelefonoValido } = require('./comunes');

// Tipos de teléfono permitidos.
const TIPOS_PERMITIDOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

// usuario_id: entero positivo obligatorio.
function validarUsuarioId(datos, errores) {
  if (!esEnteroPositivo(datos.usuario_id)) {
    errores.push({ campo: 'usuario_id', mensaje: 'El usuario_id debe ser un entero positivo' });
  }
}

// numero: entre 7 y 15 dígitos, con '+' inicial opcional.
function validarNumero(datos, errores) {
  if (!esNumeroTelefonoValido(datos.numero)) {
    errores.push({ campo: 'numero', mensaje: 'El número debe tener entre 7 y 15 dígitos (se admite + inicial)' });
  }
}

// tipo: debe pertenecer al conjunto permitido.
function validarTipo(datos, errores) {
  if (!TIPOS_PERMITIDOS.includes(datos.tipo)) {
    errores.push({ campo: 'tipo', mensaje: `El tipo debe ser uno de: ${TIPOS_PERMITIDOS.join(', ')}` });
  }
}

// Construye y devuelve la cadena de validación de teléfono.
function crearCadenaTelefono() {
  return new CadenaValidacion()
    .agregar(validarUsuarioId)
    .agregar(validarNumero)
    .agregar(validarTipo);
}

module.exports = { crearCadenaTelefono, TIPOS_PERMITIDOS };
