/**
 * Repositorio de "codigo_oauth".
 *
 * Código de UN SOLO USO que se entrega al cliente tras un callback OAuth
 * exitoso. El cliente lo canjea por un JWT. De esta forma el token NUNCA
 * viaja en la URL de redirección.
 */
const { sql } = require('../../config/db');

const CodigoOAuthRepositorio = {
  /** Crea un nuevo código OAuth para una cuenta, con su expiración. */
  async crear({ codigo, cuentaId, expiraEn }) {
    const [fila] = await sql`
      INSERT INTO codigo_oauth (codigo, cuenta_id, expira_en)
      VALUES (${codigo}, ${cuentaId}, ${expiraEn})
      RETURNING *`;
    return fila;
  },

  /** Busca un código VIGENTE (no usado y no vencido). */
  async buscarVigente(codigo) {
    const [fila] = await sql`
      SELECT * FROM codigo_oauth
      WHERE codigo = ${codigo}
        AND usado = FALSE
        AND expira_en > NOW()
      LIMIT 1`;
    return fila || null;
  },

  /** Marca un código como usado (un solo uso). */
  async marcarUsado(id) {
    await sql`
      UPDATE codigo_oauth
      SET usado = TRUE
      WHERE id = ${id}`;
  },
};

module.exports = { CodigoOAuthRepositorio };
