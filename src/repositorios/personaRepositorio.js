// ============================================================================
// repositorios/personaRepositorio.js
// PATRÓN: REPOSITORY
// Encapsula TODO el SQL de la tabla `usuario`. No conoce Express (req/res):
// solo recibe datos y devuelve filas. Todas las consultas usan plantillas
// parametrizadas sql`...` (nunca concatenación de strings).
// ============================================================================

const { sql } = require('../config/db');
const { ejecutar } = require('./utilRepositorio');

// Columnas que se devuelven siempre (evita traer columnas de más).
const COLUMNAS = sql`id, nombre, apellido, correo, fecha_nacimiento, ciudad, estado, creado_en`;

// Lista solo las personas ACTIVAS (estado = 1).
async function listarActivos() {
  return sql`
    select ${COLUMNAS}
    from usuario
    where estado = 1
    order by id
  `;
}

// Obtiene una persona por id (sin importar su estado).
async function obtenerPorId(id) {
  const filas = await sql`
    select ${COLUMNAS}
    from usuario
    where id = ${id}
  `;
  return filas[0] || null;
}

// Crea una persona. El id, estado y creado_en los genera la BD.
async function crear({ nombre, apellido, correo, fecha_nacimiento, ciudad }) {
  return ejecutar('INSERT', async () => {
    const filas = await sql`
      insert into usuario (nombre, apellido, correo, fecha_nacimiento, ciudad)
      values (${nombre}, ${apellido}, ${correo}, ${fecha_nacimiento}, ${ciudad})
      returning ${COLUMNAS}
    `;
    return filas[0];
  });
}

// Actualiza una persona. Devuelve la fila actualizada o null si no existe.
async function actualizar(id, { nombre, apellido, correo, fecha_nacimiento, ciudad }) {
  return ejecutar('UPDATE', async () => {
    const filas = await sql`
      update usuario
      set nombre = ${nombre},
          apellido = ${apellido},
          correo = ${correo},
          fecha_nacimiento = ${fecha_nacimiento},
          ciudad = ${ciudad}
      where id = ${id}
      returning ${COLUMNAS}
    `;
    return filas[0] || null;
  });
}

// BORRADO LÓGICO: pone estado = 0. Devuelve la fila o null si no existe.
async function bajaLogica(id) {
  return ejecutar('DELETE', async () => {
    const filas = await sql`
      update usuario
      set estado = 0
      where id = ${id}
      returning ${COLUMNAS}
    `;
    return filas[0] || null;
  });
}

module.exports = {
  listarActivos,
  obtenerPorId,
  crear,
  actualizar,
  bajaLogica,
};
