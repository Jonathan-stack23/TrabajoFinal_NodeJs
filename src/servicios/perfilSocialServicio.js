// ============================================================================
// servicios/perfilSocialServicio.js
// Lógica de negocio de los PERFILES SOCIALES (clave compuesta
// red_social_id + usuario_id).
// ============================================================================

const perfilSocialRepositorio = require('../repositorios/perfilSocialRepositorio');
const redSocialRepositorio = require('../repositorios/redSocialRepositorio');
const personaRepositorio = require('../repositorios/personaRepositorio');
const mapa = require('../patterns/Mapeador');
const {
  crearCadenaPerfilSocial,
  crearCadenaActualizarPerfilSocial,
} = require('../validadores/validadorPerfilSocial');
const { validarIdPositivo } = require('./ayudasServicio');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

// Comprueba que existan la red social y el usuario referenciados; si no, 400.
async function asegurarReferencias(redSocialId, usuarioId) {
  const red = await redSocialRepositorio.obtenerPorId(redSocialId);
  if (!red) {
    throw new ErrorAplicacion(400, 'Datos inválidos', [
      { campo: 'red_social_id', mensaje: 'La red social indicada no existe' },
    ]);
  }
  const usuario = await personaRepositorio.obtenerPorId(usuarioId);
  if (!usuario) {
    throw new ErrorAplicacion(400, 'Datos inválidos', [
      { campo: 'usuario_id', mensaje: 'El usuario indicado no existe' },
    ]);
  }
}

// Lista todos los perfiles sociales.
async function listar() {
  const filas = await perfilSocialRepositorio.listarTodos();
  return filas.map((f) => mapa.aPerfilSocial(f).toJson());
}

// Lista los perfiles sociales de un usuario.
async function listarPorUsuario(usuarioId) {
  const idNum = validarIdPositivo(usuarioId, 'usuarioId');
  const filas = await perfilSocialRepositorio.listarPorUsuario(idNum);
  return filas.map((f) => mapa.aPerfilSocial(f).toJson());
}

// Crea un perfil social. Un duplicado (misma red + usuario) lo detecta la PK y
// el manejador central lo traduce a 409.
async function crear(datos) {
  crearCadenaPerfilSocial().ejecutar(datos);
  const limpio = {
    red_social_id: Number(datos.red_social_id),
    usuario_id: Number(datos.usuario_id),
    url_perfil: String(datos.url_perfil).trim(),
  };
  await asegurarReferencias(limpio.red_social_id, limpio.usuario_id);
  const fila = await perfilSocialRepositorio.crear(limpio);
  return mapa.aPerfilSocial(fila).toJson();
}

// Actualiza la url de un perfil. 404 si no existe la combinación.
async function actualizar(redSocialId, usuarioId, datos) {
  const redId = validarIdPositivo(redSocialId, 'redSocialId');
  const usuId = validarIdPositivo(usuarioId, 'usuarioId');
  crearCadenaActualizarPerfilSocial().ejecutar(datos);
  const fila = await perfilSocialRepositorio.actualizar(redId, usuId, {
    url_perfil: String(datos.url_perfil).trim(),
  });
  if (!fila) {
    throw new ErrorAplicacion(404, 'Perfil social no encontrado');
  }
  return mapa.aPerfilSocial(fila).toJson();
}

// Elimina un perfil social. 404 si no existe la combinación.
async function eliminar(redSocialId, usuarioId) {
  const redId = validarIdPositivo(redSocialId, 'redSocialId');
  const usuId = validarIdPositivo(usuarioId, 'usuarioId');
  const fila = await perfilSocialRepositorio.eliminar(redId, usuId);
  if (!fila) {
    throw new ErrorAplicacion(404, 'Perfil social no encontrado');
  }
  return { mensaje: 'Perfil social eliminado correctamente', red_social_id: redId, usuario_id: usuId };
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
