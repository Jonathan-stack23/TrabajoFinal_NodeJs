// ============================================================================
// validadores/validadorRedSocial.js
// Reglas de validación de una RED SOCIAL (tabla red_social).
// ============================================================================

const { CadenaValidacion } = require('../patterns/CadenaValidacion');
const { esUrlHttp, longitudTexto } = require('./comunes');

// nombre: obligatorio, máximo 60 caracteres.
function validarNombre(datos, errores) {
  const valor = datos.nombre;
  if (valor == null || longitudTexto(valor) === 0) {
    errores.push({ campo: 'nombre', mensaje: 'El nombre de la red social es obligatorio' });
    return;
  }
  if (longitudTexto(valor) > 60) {
    errores.push({ campo: 'nombre', mensaje: 'El nombre no puede superar 60 caracteres' });
  }
}

// url_base: opcional. Si viene, debe empezar por http:// o https:// y máx. 255.
function validarUrlBase(datos, errores) {
  const valor = datos.url_base;
  if (valor == null || longitudTexto(valor) === 0) return; // Es opcional.
  if (longitudTexto(valor) > 255) {
    errores.push({ campo: 'url_base', mensaje: 'La url_base no puede superar 255 caracteres' });
    return;
  }
  if (!esUrlHttp(valor)) {
    errores.push({ campo: 'url_base', mensaje: 'La url_base debe empezar por http:// o https://' });
  }
}

// Construye y devuelve la cadena de validación de red social.
function crearCadenaRedSocial() {
  return new CadenaValidacion()
    .agregar(validarNombre)
    .agregar(validarUrlBase);
}

module.exports = { crearCadenaRedSocial };
