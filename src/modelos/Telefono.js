// ============================================================================
// modelos/Telefono.js
// MODELO DE DOMINIO de un teléfono. Campos privados + getters/setters que validan.
// ============================================================================

const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

class Telefono {
  #id;
  #usuarioId;
  #numero;
  #tipo;
  #estado;
  #creadoEn;

  constructor({
    id = null,
    usuario_id,
    numero,
    tipo,
    estado = 1,
    creado_en = null,
  } = {}) {
    this.#id = id === null ? null : Number(id);
    this.usuarioId = usuario_id;
    this.numero = numero;
    this.tipo = tipo;
    this.#estado = Number(estado);
    this.#creadoEn = creado_en;
  }

  get id() { return this.#id; }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) {
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new ErrorAplicacion(400, 'El usuario_id debe ser un entero positivo');
    }
    this.#usuarioId = numero;
  }

  get numero() { return this.#numero; }
  set numero(valor) {
    const texto = String(valor ?? '').trim();
    if (texto === '' || texto.length > 20) {
      throw new ErrorAplicacion(400, 'El número es obligatorio y no puede superar 20 caracteres');
    }
    this.#numero = texto;
  }

  get tipo() { return this.#tipo; }
  set tipo(valor) {
    const texto = String(valor ?? '').trim();
    if (texto === '' || texto.length > 20) {
      throw new ErrorAplicacion(400, 'El tipo es obligatorio y no puede superar 20 caracteres');
    }
    this.#tipo = texto;
  }

  get estado() { return this.#estado; }
  get creadoEn() { return this.#creadoEn; }

  toJson() {
    return {
      id: this.#id,
      usuario_id: this.#usuarioId,
      numero: this.#numero,
      tipo: this.#tipo,
      estado: this.#estado,
      creado_en: this.#creadoEn,
    };
  }
}

module.exports = { Telefono };
