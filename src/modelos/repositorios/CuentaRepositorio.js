/**
 * Repositorio de "cuenta".
 *
 * CAPA MODELO: aquí vive TODO el SQL de la tabla cuenta. Los repositorios NO
 * conocen req/res; solo reciben datos, devuelven entidades de dominio y usan
 * plantillas parametrizadas sql`...` (NUNCA concatenación de strings).
 */
const { sql } = require('../../config/db');
const { Cuenta } = require('../Cuenta');

const CuentaRepositorio = {
  /**
   * Inserta una nueva cuenta y devuelve la entidad creada.
   */
  async crear({ correo, nombre, passwordHash, sal }) {
    const [fila] = await sql`
      INSERT INTO cuenta (correo, nombre, password_hash, sal)
      VALUES (${correo}, ${nombre}, ${passwordHash}, ${sal})
      RETURNING *`;
    return Cuenta.desdeFila(fila);
  },

  /** Busca una cuenta por su correo (normalizado). */
  async buscarPorCorreo(correo) {
    const [fila] = await sql`
      SELECT * FROM cuenta
      WHERE correo = ${correo}
      LIMIT 1`;
    return Cuenta.desdeFila(fila);
  },

  /** Busca una cuenta por su identificador. */
  async buscarPorId(id) {
    const [fila] = await sql`
      SELECT * FROM cuenta
      WHERE id = ${id}
      LIMIT 1`;
    return Cuenta.desdeFila(fila);
  },

  /** Marca la cuenta como verificada. */
  async marcarVerificada(id) {
    const [fila] = await sql`
      UPDATE cuenta
      SET verificado = TRUE
      WHERE id = ${id}
      RETURNING *`;
    return Cuenta.desdeFila(fila);
  },

  /**
   * Regla de negocio OAuth: si la cuenta ya existía pero NO estaba verificada,
   * se anula su contraseña (password_hash = NULL, sal = NULL) y se marca verificada,
   * porque el proveedor externo confirma el correo.
   */
  async anularPasswordYVerificar(id) {
    const [fila] = await sql`
      UPDATE cuenta
      SET password_hash = NULL, sal = NULL, verificado = TRUE
      WHERE id = ${id}
      RETURNING *`;
    return Cuenta.desdeFila(fila);
  },
};

module.exports = { CuentaRepositorio };
