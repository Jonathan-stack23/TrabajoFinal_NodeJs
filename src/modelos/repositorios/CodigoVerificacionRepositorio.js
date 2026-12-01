/**
 * Repositorio de "codigo_verificacion".
 *
 * CAPA MODELO: contiene todo el SQL de códigos (tipo 'codigo') y de enlaces
 * (tipo 'enlace'). Siempre usa plantillas parametrizadas sql`...`.
 */
const { sql } = require('../../config/db');
const { CodigoVerificacion } = require('../CodigoVerificacion');

const CodigoVerificacionRepositorio = {
  /** Inserta un nuevo código/enlace (con su hash y fecha de expiración). */
  async crear({ cuentaId, tipo, codigoHash, expiraEn }) {
    const [fila] = await sql`
      INSERT INTO codigo_verificacion (cuenta_id, tipo, codigo_hash, expira_en)
      VALUES (${cuentaId}, ${tipo}, ${codigoHash}, ${expiraEn})
      RETURNING *`;
    return CodigoVerificacion.desdeFila(fila);
  },

  /**
   * Busca el código ACTIVO de una cuenta (no usado y no vencido) para un tipo
   * determinado. Se usa al verificar el código de 6 dígitos.
   */
  async buscarActivoPorCuenta(cuentaId, tipo) {
    const [fila] = await sql`
      SELECT * FROM codigo_verificacion
      WHERE cuenta_id = ${cuentaId}
        AND tipo = ${tipo}
        AND usado = FALSE
        AND expira_en > NOW()
      ORDER BY creado_en DESC
      LIMIT 1`;
    return CodigoVerificacion.desdeFila(fila);
  },

  /**
   * Busca un registro ACTIVO a partir del hash (sin exponer el valor original).
   * Se usa al verificar el enlace enviado por correo.
   */
  async buscarActivoPorHash(codigoHash, tipo) {
    const [fila] = await sql`
      SELECT * FROM codigo_verificacion
      WHERE codigo_hash = ${codigoHash}
        AND tipo = ${tipo}
        AND usado = FALSE
        AND expira_en > NOW()
      ORDER BY creado_en DESC
      LIMIT 1`;
    return CodigoVerificacion.desdeFila(fila);
  },

  /** Marca como usados todos los registros activos de una cuenta para un tipo. */
  async marcarUsadosPorCuenta(cuentaId, tipo) {
    await sql`
      UPDATE codigo_verificacion
      SET usado = TRUE
      WHERE cuenta_id = ${cuentaId}
        AND tipo = ${tipo}
        AND usado = FALSE`;
  },

  /** Incrementa en 1 el contador de intentos de un registro. */
  async incrementarIntentos(id) {
    const [fila] = await sql`
      UPDATE codigo_verificacion
      SET intentos = intentos + 1
      WHERE id = ${id}
      RETURNING *`;
    return CodigoVerificacion.desdeFila(fila);
  },

  /** Marca un registro como usado (por ejemplo al superar el máximo de intentos). */
  async marcarUsado(id) {
    const [fila] = await sql`
      UPDATE codigo_verificacion
      SET usado = TRUE
      WHERE id = ${id}
      RETURNING *`;
    return CodigoVerificacion.desdeFila(fila);
  },
};

module.exports = { CodigoVerificacionRepositorio };
