/**
 * Entidad de dominio "Cuenta".
 *
 * ENCAPSULAMIENTO: los campos son PRIVADOS (#prop) y solo se accede a ellos
 * mediante getters/setters que validan. La representación pública (para las
 * respuestas HTTP) NUNCA incluye datos sensibles (hash de contraseña ni sal).
 *
 * Columnas de la tabla "authentication.cuenta":
 *   id, correo, nombre, password_hash, sal, verificado, creado_en
 */
class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #sal;
  #verificado;
  #creadoEn;

  constructor({ id = null, correo, nombre, passwordHash = null, sal = null, verificado = false, creadoEn = null }) {
    this.#id = id !== null && id !== undefined ? String(id) : null;
    this.#correo = String(correo || '').trim().toLowerCase();
    this.#nombre = String(nombre || '').trim();
    this.#passwordHash = passwordHash;
    this.#sal = sal;
    this.#verificado = Boolean(verificado);
    this.#creadoEn = creadoEn;
  }

  // ------------------------- Getters / Setters -------------------------

  get id() {
    return this.#id;
  }

  get correo() {
    return this.#correo;
  }

  /** El correo siempre se normaliza (sin espacios y en minúsculas). */
  set correo(valor) {
    if (!valor) {
      throw new Error('El correo es obligatorio');
    }
    this.#correo = String(valor).trim().toLowerCase();
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    if (!valor) {
      throw new Error('El nombre es obligatorio');
    }
    this.#nombre = String(valor).trim();
  }

  // El hash y la sal son de USO INTERNO (nunca se exponen en respuestas).

  get passwordHash() {
    return this.#passwordHash;
  }

  set passwordHash(valor) {
    this.#passwordHash = valor;
  }

  get sal() {
    return this.#sal;
  }

  set sal(valor) {
    this.#sal = valor;
  }

  get verificado() {
    return this.#verificado;
  }

  set verificado(valor) {
    this.#verificado = Boolean(valor);
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  // --------------------------- Comportamiento ---------------------------

  /**
   * Representación pública de la cuenta SIN datos sensibles.
   * Es lo único que debe viajar en las respuestas HTTP.
   */
  aDatosPublicos() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificado: this.#verificado,
      creadoEn: this.#creadoEn,
    };
  }

  /**
   * Construye una Cuenta a partir de una fila de la base de datos
   * (mapea las columnas exactas: password_hash -> passwordHash, etc.).
   */
  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new Cuenta({
      id: fila.id,
      correo: fila.correo,
      nombre: fila.nombre,
      passwordHash: fila.password_hash,
      sal: fila.sal,
      verificado: fila.verificado,
      creadoEn: fila.creado_en,
    });
  }
}

module.exports = { Cuenta };
