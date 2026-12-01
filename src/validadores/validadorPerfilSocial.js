// ============================================================================
// validadores/validadorPerfilSocial.js
// Reglas de validación de un PERFIL SOCIAL (tabla perfil_social).
// ============================================================================

const { CadenaValidacion } = require('../patterns/CadenaValidacion');
const { esEnteroPositivo, esUrlHttp, longitudTexto } = require('./comunes');

// red_social_id: entero positivo obligatorio.
function validarRedSocialId(datos, errores) {
  if (!esEnteroPositivo(datos.red_social_id)) {
    errores.push({ campo: 'red_social_id', mensaje: 'El red_social_id debe ser un entero positivo' });
  }
}

// usuario_id: entero positivo obligatorio.
function validarUsuarioId(datos, errores) {
  if (!esEnteroPositivo(datos.usuario_id)) {
    errores.push({ campo: 'usuario_id', mensaje: 'El usuario_id debe ser un entero positivo' });
  }
}

// url_perfil: obligatoria, debe empezar por http:// o https:// y máx. 255.
function validarUrlPerfil(datos, errores) {
  const valor = datos.url_perfil;
  if (valor == null || longitudTexto(valor) === 0) {
    errores.push({ campo: 'url_perfil', mensaje: 'La url_perfil es obligatoria' });
    return;
  }
  if (longitudTexto(valor) > 255) {
    errores.push({ campo: 'url_perfil', mensaje: 'La url_perfil no puede superar 255 caracteres' });
    return;
  }
  if (!esUrlHttp(valor)) {
    errores.push({ campo: 'url_perfil', mensaje: 'La url_perfil debe empezar por http:// o https://' });
  }
}

// Construye y devuelve la cadena de validación de perfil social.
function crearCadenaPerfilSocial() {
  return new CadenaValidacion()
    .agregar(validarRedSocialId)
    .agregar(validarUsuarioId)
    .agregar(validarUrlPerfil);
}

// Cadena para actualizar un perfil: solo se valida url_perfil.
function crearCadenaActualizarPerfilSocial() {
  return new CadenaValidacion().agregar(validarUrlPerfil);
}

module.exports = { crearCadenaPerfilSocial, crearCadenaActualizarPerfilSocial };
