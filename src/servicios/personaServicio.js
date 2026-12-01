// ============================================================================
// servicios/personaServicio.js
// Lógica de negocio de las PERSONAS. Orquesta: validación (Chain of
// Responsibility) -> repositorio (Repository) -> mapeo (Adapter) -> respuesta.
// No contiene SQL y no conoce req/res (eso es responsabilidad de controladores).
// ============================================================================

const personaRepositorio = require('../repositorios/personaRepositorio');
const telefonoRepositorio = require('../repositorios/telefonoRepositorio');
const perfilSocialRepositorio = require('../repositorios/perfilSocialRepositorio');
const mapa = require('../patterns/Mapeador');
const { crearCadenaPersona } = require('../validadores/validadorPersona');
const { validarIdPositivo, agruparPor } = require('./ayudasServicio');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

// Normaliza el cuerpo recibido: solo se toman los campos permitidos.
// `estado` y `edad` se ignoran a propósito (los controla/calcula el servidor).
function normalizarPersona(datos) {
  return {
    nombre: String(datos.nombre).trim(),
    apellido: String(datos.apellido).trim(),
    correo: datos.correo == null || String(datos.correo).trim() === ''
      ? null
      : String(datos.correo).trim(),
    fecha_nacimiento: String(datos.fecha_nacimiento).trim().slice(0, 10),
    ciudad: String(datos.ciudad).trim(),
  };
}

// Lista las personas activas incluyendo sus teléfonos y perfiles sociales.
async function listar() {
  const filas = await personaRepositorio.listarActivos();
  const ids = filas.map((f) => Number(f.id));

  // Se traen en bloque los teléfonos y perfiles de todas las personas.
  const telefonos = (await telefonoRepositorio.listarPorUsuarios(ids)).map(mapa.aTelefono);
  const perfiles = (await perfilSocialRepositorio.listarPorUsuarios(ids)).map(mapa.aPerfilSocial);

  const telPorUsuario = agruparPor(telefonos, (t) => t.usuarioId);
  const perfilPorUsuario = agruparPor(perfiles, (p) => p.usuarioId);

  const personas = filas.map((fila) => mapa.aPersona({
    ...fila,
    telefonos: telPorUsuario.get(Number(fila.id)) || [],
    perfiles: perfilPorUsuario.get(Number(fila.id)) || [],
  }));

  return personas.map((p) => p.toJson());
}

// Detalle de una persona (con teléfonos y perfiles). 404 si no existe.
async function obtener(id) {
  const idNum = validarIdPositivo(id);
  const fila = await personaRepositorio.obtenerPorId(idNum);
  if (!fila) {
    throw new ErrorAplicacion(404, 'Usuario no encontrado');
  }
  const telefonos = (await telefonoRepositorio.listarPorUsuario(idNum)).map(mapa.aTelefono);
  const perfiles = (await perfilSocialRepositorio.listarPorUsuario(idNum)).map(mapa.aPerfilSocial);
  const persona = mapa.aPersona({ ...fila, telefonos, perfiles });
  return persona.toJson();
}

// Crea una persona tras validar los datos.
async function crear(datos) {
  crearCadenaPersona().ejecutar(datos); // Lanza 400 si hay errores.
  const fila = await personaRepositorio.crear(normalizarPersona(datos));
  return mapa.aPersona({ ...fila, telefonos: [], perfiles: [] }).toJson();
}

// Actualiza una persona. 404 si no existe.
async function actualizar(id, datos) {
  const idNum = validarIdPositivo(id);
  crearCadenaPersona().ejecutar(datos);
  const fila = await personaRepositorio.actualizar(idNum, normalizarPersona(datos));
  if (!fila) {
    throw new ErrorAplicacion(404, 'Usuario no encontrado');
  }
  return mapa.aPersona({ ...fila, telefonos: [], perfiles: [] }).toJson();
}

// Borrado lógico (estado = 0). 404 si no existe.
async function eliminar(id) {
  const idNum = validarIdPositivo(id);
  const fila = await personaRepositorio.bajaLogica(idNum);
  if (!fila) {
    throw new ErrorAplicacion(404, 'Usuario no encontrado');
  }
  return { mensaje: 'Usuario desactivado correctamente', id: idNum };
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
