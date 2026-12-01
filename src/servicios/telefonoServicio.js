// ============================================================================
// servicios/telefonoServicio.js
// Lógica de negocio de los TELÉFONOS.
// ============================================================================

const telefonoRepositorio = require('../repositorios/telefonoRepositorio');
const personaRepositorio = require('../repositorios/personaRepositorio');
const mapa = require('../patterns/Mapeador');
const { crearCadenaTelefono } = require('../validadores/validadorTelefono');
const { validarIdPositivo } = require('./ayudasServicio');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

// Verifica que el usuario referenciado exista; si no, lanza 400.
async function asegurarUsuarioExiste(usuarioId) {
  const fila = await personaRepositorio.obtenerPorId(usuarioId);
  if (!fila) {
    throw new ErrorAplicacion(400, 'Datos inválidos', [
      { campo: 'usuario_id', mensaje: 'El usuario indicado no existe' },
    ]);
  }
}

// Normaliza el cuerpo tomando solo los campos permitidos.
function normalizarTelefono(datos) {
  return {
    usuario_id: Number(datos.usuario_id),
    numero: String(datos.numero).trim(),
    tipo: String(datos.tipo).trim(),
  };
}

// Lista todos los teléfonos activos.
async function listar() {
  const filas = await telefonoRepositorio.listarActivos();
  return filas.map((f) => mapa.aTelefono(f).toJson());
}

// Lista los teléfonos activos de un usuario.
async function listarPorUsuario(usuarioId) {
  const idNum = validarIdPositivo(usuarioId, 'usuarioId');
  const filas = await telefonoRepositorio.listarPorUsuario(idNum);
  return filas.map((f) => mapa.aTelefono(f).toJson());
}

// Crea un teléfono.
async function crear(datos) {
  crearCadenaTelefono().ejecutar(datos);
  const limpio = normalizarTelefono(datos);
  await asegurarUsuarioExiste(limpio.usuario_id);
  const fila = await telefonoRepositorio.crear(limpio);
  return mapa.aTelefono(fila).toJson();
}

// Actualiza un teléfono. 404 si no existe.
async function actualizar(id, datos) {
  const idNum = validarIdPositivo(id);
  crearCadenaTelefono().ejecutar(datos);
  const limpio = normalizarTelefono(datos);
  await asegurarUsuarioExiste(limpio.usuario_id);
  const fila = await telefonoRepositorio.actualizar(idNum, limpio);
  if (!fila) {
    throw new ErrorAplicacion(404, 'Teléfono no encontrado');
  }
  return mapa.aTelefono(fila).toJson();
}

// Borrado lógico de un teléfono. 404 si no existe.
async function eliminar(id) {
  const idNum = validarIdPositivo(id);
  const fila = await telefonoRepositorio.bajaLogica(idNum);
  if (!fila) {
    throw new ErrorAplicacion(404, 'Teléfono no encontrado');
  }
  return { mensaje: 'Teléfono desactivado correctamente', id: idNum };
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
