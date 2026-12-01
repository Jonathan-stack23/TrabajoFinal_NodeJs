// ============================================================================
// modelos/RedSocial.js
// MODELO DE DOMINIO de una red social. Campos privados + getters/setters.
// ============================================================================

const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

class RedSocial {
  #id;
  #nombre;
  #urlBase;
  #estado;

  constructor({
    id = null,
    nombre,
    url_base = null,
    estado = 1,
  } = {}) {
    this.#id = id === null ? null : Number(id);
    this.nombre = nombre;
    this.urlBase = url_base;
    this.#estado = Number(estado);
  }

  get id() { return this.#id; }

  get nombre() { return this.#nombre; }
  set nombre(valor) {
    const texto = String(valor ?? '').trim();
    if (texto === '' || texto.length > 60) {
      throw new ErrorAplicacion(400, 'El nombre es obligatorio y no puede superar 60 caracteres');
    }
    this.#nombre = texto;
  }

  get urlBase() { return this.#urlBase; }
  set urlBase(valor) {
    if (valor == null || String(valor).trim() === '') { this.#urlBase = null; return; }
    const texto = String(valor).trim();
    if (texto.length > 255) {
      throw new ErrorAplicacion(400, 'La url_base no puede superar 255 caracteres');
    }
    this.#urlBase = texto;
  }

  get estado() { return this.#estado; }

  toJson() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      url_base: this.#urlBase,
      estado: this.#estado,
    };
  }
}

module.exports = { RedSocial };
