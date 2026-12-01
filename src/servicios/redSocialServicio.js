// ============================================================================
// servicios/redSocialServicio.js
// Lógica de negocio de las REDES SOCIALES.
// ============================================================================

const redSocialRepositorio = require('../repositorios/redSocialRepositorio');
const mapa = require('../patterns/Mapeador');
const { crearCadenaRedSocial } = require('../validadores/validadorRedSocial');
const { validarIdPositivo } = require('./ayudasServicio');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

// Normaliza el cuerpo tomando solo los campos permitidos.
function normalizarRedSocial(datos) {
  return {
    nombre: String(datos.nombre).trim(),
    url_base: datos.url_base == null || String(datos.url_base).trim() === ''
      ? null
      : String(datos.url_base).trim(),
  };
}

// Lista las redes sociales activas.
async function listar() {
  const filas = await redSocialRepositorio.listarActivas();
  return filas.map((f) => mapa.aRedSocial(f).toJson());
}

// Crea una red social.
async function crear(datos) {
  crearCadenaRedSocial().ejecutar(datos);
  const fila = await redSocialRepositorio.crear(normalizarRedSocial(datos));
  return mapa.aRedSocial(fila).toJson();
}

// Actualiza una red social. 404 si no existe.
async function actualizar(id, datos) {
  const idNum = validarIdPositivo(id);
  crearCadenaRedSocial().ejecutar(datos);
  const fila = await redSocialRepositorio.actualizar(idNum, normalizarRedSocial(datos));
  if (!fila) {
    throw new ErrorAplicacion(404, 'Red social no encontrada');
  }
  return mapa.aRedSocial(fila).toJson();
}

// Borrado lógico. 409 si la red tiene perfiles sociales asociados; 404 si no existe.
async function eliminar(id) {
  const idNum = validarIdPositivo(id);
  const existente = await redSocialRepositorio.obtenerPorId(idNum);
  if (!existente) {
    throw new ErrorAplicacion(404, 'Red social no encontrada');
  }
  const totalPerfiles = await redSocialRepositorio.contarPerfiles(idNum);
  if (totalPerfiles > 0) {
    throw new ErrorAplicacion(409, 'No se puede eliminar la red social porque tiene perfiles asociados');
  }
  await redSocialRepositorio.bajaLogica(idNum);
  return { mensaje: 'Red social desactivada correctamente', id: idNum };
}

module.exports = { listar, crear, actualizar, eliminar };
