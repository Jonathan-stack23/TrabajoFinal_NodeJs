// ============================================================================
// repositorios/perfilSocialRepositorio.js
// PATRÓN: REPOSITORY
// Encapsula TODO el SQL de la tabla `perfil_social` (clave compuesta:
// red_social_id + usuario_id). Se hace JOIN con red_social para incluir el
// nombre de la red en las respuestas.
// ============================================================================

const { sql } = require('../config/db');
const { ejecutar } = require('./utilRepositorio');

const COLUMNAS = sql`
  ps.red_social_id, ps.usuario_id, ps.url_perfil,
  rs.nombre as red_social_nombre
`;

// Lista todos los perfiles sociales.
async function listarTodos() {
  return sql`
    select ${COLUMNAS}
    from perfil_social ps
    join red_social rs on rs.id = ps.red_social_id
    order by ps.usuario_id, ps.red_social_id
  `;
}

// Lista los perfiles sociales de un usuario.
async function listarPorUsuario(usuarioId) {
  return sql`
    select ${COLUMNAS}
    from perfil_social ps
    join red_social rs on rs.id = ps.red_social_id
    where ps.usuario_id = ${usuarioId}
    order by ps.red_social_id
  `;
}

// Lista los perfiles sociales de VARIOS usuarios (para respuestas anidadas).
async function listarPorUsuarios(ids) {
  if (!ids || ids.length === 0) return [];
  return sql`
    select ${COLUMNAS}
    from perfil_social ps
    join red_social rs on rs.id = ps.red_social_id
    where ps.usuario_id in ${sql(ids)}
    order by ps.usuario_id, ps.red_social_id
  `;
}

// Crea un perfil social. La PK (red_social_id, usuario_id) impide duplicados.
async function crear({ red_social_id, usuario_id, url_perfil }) {
  return ejecutar('INSERT', async () => {
    await sql`
      insert into perfil_social (red_social_id, usuario_id, url_perfil)
      values (${red_social_id}, ${usuario_id}, ${url_perfil})
    `;
    // Devolvemos el registro recién creado con el nombre de la red.
    const filas = await sql`
      select ${COLUMNAS}
      from perfil_social ps
      join red_social rs on rs.id = ps.red_social_id
      where ps.red_social_id = ${red_social_id} and ps.usuario_id = ${usuario_id}
    `;
    return filas[0];
  });
}

// Actualiza la url_perfil. Devuelve la fila o null si no existe.
async function actualizar(redSocialId, usuarioId, { url_perfil }) {
  return ejecutar('UPDATE', async () => {
    const filas = await sql`
      update perfil_social
      set url_perfil = ${url_perfil}
      where red_social_id = ${redSocialId} and usuario_id = ${usuarioId}
      returning red_social_id, usuario_id, url_perfil
    `;
    if (!filas[0]) return null;
    // Releemos para incluir el nombre de la red social.
    const completas = await sql`
      select ${COLUMNAS}
      from perfil_social ps
      join red_social rs on rs.id = ps.red_social_id
      where ps.red_social_id = ${redSocialId} and ps.usuario_id = ${usuarioId}
    `;
    return completas[0] || null;
  });
}

// Elimina físicamente un perfil social (la tabla no tiene estado). Devuelve la
// fila eliminada o null si no existía.
async function eliminar(redSocialId, usuarioId) {
  return ejecutar('DELETE', async () => {
    const filas = await sql`
      delete from perfil_social
      where red_social_id = ${redSocialId} and usuario_id = ${usuarioId}
      returning red_social_id, usuario_id, url_perfil
    `;
    return filas[0] || null;
  });
}

module.exports = {
  listarTodos,
  listarPorUsuario,
  listarPorUsuarios,
  crear,
  actualizar,
  eliminar,
};
