// ============================================================================
// modelos/PerfilSocial.js
// MODELO DE DOMINIO de un perfil social. La clave primaria es compuesta
// (red_social_id, usuario_id). Campos privados + getters/setters.
// ============================================================================

const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #redSocialNombre; // Dato de la red social (viene del JOIN), solo para respuesta.

  constructor({
    red_social_id,
    usuario_id,
    url_perfil,
    red_social_nombre = null,
  } = {}) {
    this.redSocialId = red_social_id;
    this.usuarioId = usuario_id;
    this.urlPerfil = url_perfil;
    this.#redSocialNombre = red_social_nombre;
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(valor) {
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new ErrorAplicacion(400, 'El red_social_id debe ser un entero positivo');
    }
    this.#redSocialId = numero;
  }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) {
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new ErrorAplicacion(400, 'El usuario_id debe ser un entero positivo');
    }
    this.#usuarioId = numero;
  }

  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(valor) {
    const texto = String(valor ?? '').trim();
    if (texto === '' || texto.length > 255) {
      throw new ErrorAplicacion(400, 'La url_perfil es obligatoria y no puede superar 255 caracteres');
    }
    this.#urlPerfil = texto;
  }

  get redSocialNombre() { return this.#redSocialNombre; }

  toJson() {
    return {
      red_social_id: this.#redSocialId,
      usuario_id: this.#usuarioId,
      url_perfil: this.#urlPerfil,
      red_social_nombre: this.#redSocialNombre,
    };
  }
}

module.exports = { PerfilSocial };
