/**
 * Repositorio de "identidad".
 *
 * CAPA MODELO: gestiona el vínculo entre una cuenta y un proveedor externo
 * (google / facebook). SQL siempre parametrizado.
 */
const { sql } = require('../../config/db');
const { Identidad } = require('../Identidad');

const IdentidadRepositorio = {
  /** Crea el vínculo cuenta <-> proveedor. */
  async crear({ cuentaId, proveedor, proveedorUsuarioId }) {
    const [fila] = await sql`
      INSERT INTO identidad (cuenta_id, proveedor, proveedor_usuario_id)
      VALUES (${cuentaId}, ${proveedor}, ${proveedorUsuarioId})
      RETURNING *`;
    return Identidad.desdeFila(fila);
  },

  /** Busca una identidad por proveedor y el id del usuario en ese proveedor. */
  async buscarPorProveedorUsuario(proveedor, proveedorUsuarioId) {
    const [fila] = await sql`
      SELECT * FROM identidad
      WHERE proveedor = ${proveedor}
        AND proveedor_usuario_id = ${proveedorUsuarioId}
      LIMIT 1`;
    return Identidad.desdeFila(fila);
  },
};

module.exports = { IdentidadRepositorio };
