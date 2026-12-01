// ============================================================================
// repositorios/telefonoRepositorio.js
// PATRÓN: REPOSITORY
// Encapsula TODO el SQL de la tabla `telefono`.
// ============================================================================

const { sql } = require('../config/db');
const { ejecutar } = require('./utilRepositorio');

const COLUMNAS = sql`id, usuario_id, numero, tipo, estado, creado_en`;

// Lista todos los teléfonos activos.
async function listarActivos() {
  return sql`
    select ${COLUMNAS}
    from telefono
    where estado = 1
    order by id
  `;
}

// Lista los teléfonos activos de un usuario.
async function listarPorUsuario(usuarioId) {
  return sql`
    select ${COLUMNAS}
    from telefono
    where estado = 1 and usuario_id = ${usuarioId}
    order by id
  `;
}

// Lista los teléfonos activos de VARIOS usuarios (para armar respuestas anidadas).
async function listarPorUsuarios(ids) {
  if (!ids || ids.length === 0) return [];
  return sql`
    select ${COLUMNAS}
    from telefono
    where estado = 1 and usuario_id in ${sql(ids)}
    order by id
  `;
}

// Obtiene un teléfono por id.
async function obtenerPorId(id) {
  const filas = await sql`
    select ${COLUMNAS}
    from telefono
    where id = ${id}
  `;
  return filas[0] || null;
}

// Crea un teléfono.
async function crear({ usuario_id, numero, tipo }) {
  return ejecutar('INSERT', async () => {
    const filas = await sql`
      insert into telefono (usuario_id, numero, tipo)
      values (${usuario_id}, ${numero}, ${tipo})
      returning ${COLUMNAS}
    `;
    return filas[0];
  });
}

// Actualiza un teléfono. Devuelve la fila o null si no existe.
async function actualizar(id, { usuario_id, numero, tipo }) {
  return ejecutar('UPDATE', async () => {
    const filas = await sql`
      update telefono
      set usuario_id = ${usuario_id},
          numero = ${numero},
          tipo = ${tipo}
      where id = ${id}
      returning ${COLUMNAS}
    `;
    return filas[0] || null;
  });
}

// BORRADO LÓGICO de un teléfono.
async function bajaLogica(id) {
  return ejecutar('DELETE', async () => {
    const filas = await sql`
      update telefono
      set estado = 0
      where id = ${id}
      returning ${COLUMNAS}
    `;
    return filas[0] || null;
  });
}

module.exports = {
  listarActivos,
  listarPorUsuario,
  listarPorUsuarios,
  obtenerPorId,
  crear,
  actualizar,
  bajaLogica,
};
