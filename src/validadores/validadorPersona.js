// ============================================================================
// validadores/validadorPersona.js
// Reglas de validación de una PERSONA (tabla usuario).
// Cada regla es un eslabón de la CadenaValidacion (Chain of Responsibility).
// ============================================================================

const { CadenaValidacion } = require('../patterns/CadenaValidacion');
const {
  esFechaValida,
  esFechaFutura,
  longitudTexto,
} = require('./comunes');

// nombre: obligatorio, máximo 120 caracteres.
function validarNombre(datos, errores) {
  const valor = datos.nombre;
  if (valor == null || longitudTexto(valor) === 0) {
    errores.push({ campo: 'nombre', mensaje: 'El nombre es obligatorio' });
    return;
  }
  if (longitudTexto(valor) > 120) {
    errores.push({ campo: 'nombre', mensaje: 'El nombre no puede superar 120 caracteres' });
  }
}

// apellido: obligatorio, máximo 120 caracteres.
function validarApellido(datos, errores) {
  const valor = datos.apellido;
  if (valor == null || longitudTexto(valor) === 0) {
    errores.push({ campo: 'apellido', mensaje: 'El apellido es obligatorio' });
    return;
  }
  if (longitudTexto(valor) > 120) {
    errores.push({ campo: 'apellido', mensaje: 'El apellido no puede superar 120 caracteres' });
  }
}

// correo: opcional. Si viene, máximo 150 caracteres y formato básico.
function validarCorreo(datos, errores) {
  const valor = datos.correo;
  if (valor == null || longitudTexto(valor) === 0) return; // Es opcional.
  if (longitudTexto(valor) > 150) {
    errores.push({ campo: 'correo', mensaje: 'El correo no puede superar 150 caracteres' });
  } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(valor).trim())) {
    errores.push({ campo: 'correo', mensaje: 'El correo no tiene un formato válido' });
  }
}

// fecha_nacimiento: obligatoria, fecha real y NO futura.
function validarFechaNacimiento(datos, errores) {
  const valor = datos.fecha_nacimiento;
  if (valor == null || String(valor).trim() === '') {
    errores.push({ campo: 'fecha_nacimiento', mensaje: 'La fecha de nacimiento es obligatoria' });
    return;
  }
  if (!esFechaValida(valor)) {
    errores.push({ campo: 'fecha_nacimiento', mensaje: 'La fecha de nacimiento no es válida (use YYYY-MM-DD)' });
    return;
  }
  if (esFechaFutura(valor)) {
    errores.push({ campo: 'fecha_nacimiento', mensaje: 'La fecha de nacimiento no puede ser futura' });
  }
}

// ciudad: obligatoria, máximo 120 caracteres.
function validarCiudad(datos, errores) {
  const valor = datos.ciudad;
  if (valor == null || longitudTexto(valor) === 0) {
    errores.push({ campo: 'ciudad', mensaje: 'La ciudad es obligatoria' });
    return;
  }
  if (longitudTexto(valor) > 120) {
    errores.push({ campo: 'ciudad', mensaje: 'La ciudad no puede superar 120 caracteres' });
  }
}

// NOTA: los campos `estado` y `edad` que envíe el cliente se IGNORAN a propósito:
// `estado` lo controla el servidor y `edad` se calcula desde fecha_nacimiento.

// Construye y devuelve la cadena de validación de persona.
function crearCadenaPersona() {
  return new CadenaValidacion()
    .agregar(validarNombre)
    .agregar(validarApellido)
    .agregar(validarCorreo)
    .agregar(validarFechaNacimiento)
    .agregar(validarCiudad);
}

module.exports = { crearCadenaPersona };
