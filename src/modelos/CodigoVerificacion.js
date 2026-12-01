/**
 * Entidad de dominio "CodigoVerificacion".
 *
 * Guarda códigos de verificación (tipo 'codigo') y tokens de enlace
 * (tipo 'enlace'). El valor real SIEMPRE se almacena hasheado (codigo_hash).
 *
 * Columnas de la tabla "authentication.codigo_verificacion":
 *   id, cuenta_id, tipo, codigo_hash, expira_en, usado, intentos, creado_en
 */
class CodigoVerificacion {
  #id;
  #cuentaId;
  #tipo;
  #codigoHash;
  #expiraEn;
  #usado;
  #intentos;
  #creadoEn;

  constructor({
    id = null,
    cuentaId,
    tipo,
    codigoHash,
    expiraEn,
    usado = false,
    intentos = 0,
    creadoEn = null,
  }) {
    this.#id = id !== null && id !== undefined ? String(id) : null;
    this.#cuentaId = String(cuentaId);
    this.#tipo = tipo;
    this.#codigoHash = codigoHash;
    this.#expiraEn = expiraEn;
    this.#usado = Boolean(usado);
    this.#intentos = Number(intentos);
    this.#creadoEn = creadoEn;
  }

  // ------------------------- Getters / Setters -------------------------

  get id() {
    return this.#id;
  }

  get cuentaId() {
    return this.#cuentaId;
  }

  get tipo() {
    return this.#tipo;
  }

  get codigoHash() {
    return this.#codigoHash;
  }

  set codigoHash(valor) {
    if (!valor) {
      throw new Error('El hash del código es obligatorio');
    }
    this.#codigoHash = valor;
  }

  get expiraEn() {
    return this.#expiraEn;
  }

  get usado() {
    return this.#usado;
  }

  set usado(valor) {
    this.#usado = Boolean(valor);
  }

  get intentos() {
    return this.#intentos;
  }

  set intentos(valor) {
    this.#intentos = Number(valor);
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  // --------------------------- Utilidades ------------------------------

  /** Indica si el registro ya venció según la fecha actual. */
  estaVencido() {
    if (!this.#expiraEn) {
      return true;
    }
    return new Date(this.#expiraEn).getTime() < Date.now();
  }

  /** Representación pública (nunca expone el hash). */
  aDatosPublicos() {
    return {
      id: this.#id,
      cuentaId: this.#cuentaId,
      tipo: this.#tipo,
      expiraEn: this.#expiraEn,
      usado: this.#usado,
      intentos: this.#intentos,
    };
  }

  /** Construye la entidad a partir de una fila de la base de datos. */
  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new CodigoVerificacion({
      id: fila.id,
      cuentaId: fila.cuenta_id,
      tipo: fila.tipo,
      codigoHash: fila.codigo_hash,
      expiraEn: fila.expira_en,
      usado: fila.usado,
      intentos: fila.intentos,
      creadoEn: fila.creado_en,
    });
  }
}

module.exports = { CodigoVerificacion };
