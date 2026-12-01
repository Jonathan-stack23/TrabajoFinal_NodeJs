/**
 * Entidad de dominio "Identidad".
 *
 * Representa el vínculo entre una cuenta y un proveedor externo (google/facebook).
 *
 * Columnas de la tabla "authentication.identidad":
 *   id, cuenta_id, proveedor, proveedor_usuario_id, creado_en
 */
class Identidad {
  #id;
  #cuentaId;
  #proveedor;
  #proveedorUsuarioId;
  #creadoEn;

  constructor({ id = null, cuentaId, proveedor, proveedorUsuarioId, creadoEn = null }) {
    this.#id = id !== null && id !== undefined ? String(id) : null;
    this.#cuentaId = String(cuentaId);
    this.#proveedor = String(proveedor).trim().toLowerCase();
    this.#proveedorUsuarioId = String(proveedorUsuarioId);
    this.#creadoEn = creadoEn;
  }

  // ------------------------- Getters / Setters -------------------------

  get id() {
    return this.#id;
  }

  get cuentaId() {
    return this.#cuentaId;
  }

  get proveedor() {
    return this.#proveedor;
  }

  get proveedorUsuarioId() {
    return this.#proveedorUsuarioId;
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  /** Representación pública. */
  aDatosPublicos() {
    return {
      id: this.#id,
      cuentaId: this.#cuentaId,
      proveedor: this.#proveedor,
      creadoEn: this.#creadoEn,
    };
  }

  /** Construye la entidad a partir de una fila de la base de datos. */
  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new Identidad({
      id: fila.id,
      cuentaId: fila.cuenta_id,
      proveedor: fila.proveedor,
      proveedorUsuarioId: fila.proveedor_usuario_id,
      creadoEn: fila.creado_en,
    });
  }
}

module.exports = { Identidad };
