// ============================================================================
// repositorios/redSocialRepositorio.js
// PATRÓN: REPOSITORY
// Encapsula TODO el SQL de la tabla `red_social`.
// ============================================================================

const { sql } = require('../config/db');
const { ejecutar } = require('./utilRepositorio');

const COLUMNAS = sql`id, nombre, url_base, estado`;

// Lista las redes sociales activas.
async function listarActivas() {
  return sql`
    select ${COLUMNAS}
    from red_social
    where estado = 1
    order by id
  `;
}

// Obtiene una red social por id.
async function obtenerPorId(id) {
  const filas = await sql`
    select ${COLUMNAS}
    from red_social
    where id = ${id}
  `;
  return filas[0] || null;
}

// Crea una red social.
async function crear({ nombre, url_base }) {
  return ejecutar('INSERT', async () => {
    const filas = await sql`
      insert into red_social (nombre, url_base)
      values (${nombre}, ${url_base})
      returning ${COLUMNAS}
    `;
    return filas[0];
  });
}

// Actualiza una red social. Devuelve la fila o null si no existe.
async function actualizar(id, { nombre, url_base }) {
  return ejecutar('UPDATE', async () => {
    const filas = await sql`
      update red_social
      set nombre = ${nombre},
          url_base = ${url_base}
      where id = ${id}
      returning ${COLUMNAS}
    `;
    return filas[0] || null;
  });
}

// BORRADO LÓGICO de una red social.
async function bajaLogica(id) {
  return ejecutar('DELETE', async () => {
    const filas = await sql`
      update red_social
      set estado = 0
      where id = ${id}
      returning ${COLUMNAS}
    `;
    return filas[0] || null;
  });
}

// Cuenta cuántos perfiles sociales usan una red (para bloquear su borrado).
async function contarPerfiles(redSocialId) {
  const filas = await sql`
    select count(*)::int as total
    from perfil_social
    where red_social_id = ${redSocialId}
  `;
  return filas[0] ? filas[0].total : 0;
}

module.exports = {
  listarActivas,
  obtenerPorId,
  crear,
  actualizar,
  bajaLogica,
  contarPerfiles,
};
