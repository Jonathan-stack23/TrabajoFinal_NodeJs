/**
 * Repositorio de "oauth_state".
 *
 * Guarda los valores "state" usados para proteger el flujo OAuth (evitar CSRF).
 * Se crean con expiración corta y se marcan como usados al consumirlos.
 */
const { sql } = require('../../config/db');

const OAuthStateRepositorio = {
  /** Crea un nuevo state asociado a un proveedor con su expiración. */
  async crear({ state, proveedor, expiraEn }) {
    const [fila] = await sql`
      INSERT INTO oauth_state (state, proveedor, expira_en)
      VALUES (${state}, ${proveedor}, ${expiraEn})
      RETURNING *`;
    return fila;
  },

  /** Busca un state VIGENTE (no usado y no vencido) para el proveedor indicado. */
  async buscarVigente(state, proveedor) {
    const [fila] = await sql`
      SELECT * FROM oauth_state
      WHERE state = ${state}
        AND proveedor = ${proveedor}
        AND usado = FALSE
        AND expira_en > NOW()
      LIMIT 1`;
    return fila || null;
  },

  /** Marca un state como usado (un solo uso). */
  async marcarUsado(id) {
    await sql`
      UPDATE oauth_state
      SET usado = TRUE
      WHERE id = ${id}`;
  },
};

module.exports = { OAuthStateRepositorio };
