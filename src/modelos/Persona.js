// ============================================================================
// modelos/Persona.js
// MODELO DE DOMINIO (encapsulamiento).
// Usa campos privados (#prop) y getters/setters que validan. Las respuestas
// se generan con toJson(), exponiendo solo lo necesario (nunca el estado interno
// en bruto). La EDAD se calcula aquí, nunca se recibe del cliente ni se guarda.
// ============================================================================

const { ErrorAplicacion } = require('../errores/ErrorAplicacion');
const { formatearFecha } = require('../validadores/comunes');

class Persona {
  // Campos privados: no accesibles desde fuera de la clase.
  #id;
  #nombre;
  #apellido;
  #correo;
  #fechaNacimiento;
  #ciudad;
  #estado;
  #creadoEn;
  #telefonos; // Teléfonos asociados (para la respuesta anidada).
  #perfiles;  // Perfiles sociales asociados (para la respuesta anidada).

  constructor({
    id = null,
    nombre,
    apellido,
    correo = null,
    fecha_nacimiento,
    ciudad,
    estado = 1,
    creado_en = null,
    telefonos = [],
    perfiles = [],
  } = {}) {
    this.#id = id === null ? null : Number(id);
    this.nombre = nombre;             // Setter valida.
    this.apellido = apellido;         // Setter valida.
    this.correo = correo;             // Setter valida.
    this.fechaNacimiento = fecha_nacimiento; // Setter valida.
    this.ciudad = ciudad;             // Setter valida.
    this.#estado = Number(estado);
    this.#creadoEn = creado_en;
    this.#telefonos = telefonos;
    this.#perfiles = perfiles;
  }

  // ---- Getters / Setters con validación ----
  get id() { return this.#id; }
  set id(valor) {
    if (valor === null) { this.#id = null; return; }
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new ErrorAplicacion(400, 'El id debe ser un entero positivo');
    }
    this.#id = numero;
  }

  get nombre() { return this.#nombre; }
  set nombre(valor) {
    const texto = String(valor ?? '').trim();
    if (texto === '' || texto.length > 120) {
      throw new ErrorAplicacion(400, 'El nombre es obligatorio y no puede superar 120 caracteres');
    }
    this.#nombre = texto;
  }

  get apellido() { return this.#apellido; }
  set apellido(valor) {
    const texto = String(valor ?? '').trim();
    if (texto === '' || texto.length > 120) {
      throw new ErrorAplicacion(400, 'El apellido es obligatorio y no puede superar 120 caracteres');
    }
    this.#apellido = texto;
  }

  get correo() { return this.#correo; }
  set correo(valor) {
    if (valor == null || String(valor).trim() === '') { this.#correo = null; return; }
    const texto = String(valor).trim();
    if (texto.length > 150) {
      throw new ErrorAplicacion(400, 'El correo no puede superar 150 caracteres');
    }
    this.#correo = texto;
  }

  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(valor) {
    const texto = formatearFecha(valor);
    if (!texto) {
      throw new ErrorAplicacion(400, 'La fecha de nacimiento es obligatoria');
    }
    this.#fechaNacimiento = texto;
  }

  get ciudad() { return this.#ciudad; }
  set ciudad(valor) {
    const texto = String(valor ?? '').trim();
    if (texto === '' || texto.length > 120) {
      throw new ErrorAplicacion(400, 'La ciudad es obligatoria y no puede superar 120 caracteres');
    }
    this.#ciudad = texto;
  }

  // El estado es de solo lectura desde el modelo (lo controla el servidor).
  get estado() { return this.#estado; }
  get creadoEn() { return this.#creadoEn; }
  get telefonos() { return this.#telefonos; }
  set telefonos(valor) { this.#telefonos = Array.isArray(valor) ? valor : []; }
  get perfiles() { return this.#perfiles; }
  set perfiles(valor) { this.#perfiles = Array.isArray(valor) ? valor : []; }

  // La EDAD se calcula desde la fecha de nacimiento (no se almacena).
  get edad() {
    if (!this.#fechaNacimiento) return null;
    const nacimiento = new Date(`${this.#fechaNacimiento}T00:00:00Z`);
    if (Number.isNaN(nacimiento.getTime())) return null;
    const hoy = new Date();
    let edad = hoy.getUTCFullYear() - nacimiento.getUTCFullYear();
    const diferenciaMes = hoy.getUTCMonth() - nacimiento.getUTCMonth();
    if (diferenciaMes < 0 || (diferenciaMes === 0 && hoy.getUTCDate() < nacimiento.getUTCDate())) {
      edad -= 1;
    }
    return edad < 0 ? 0 : edad;
  }

  // Representación pública (lo que se envía al cliente).
  toJson() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellido: this.#apellido,
      correo: this.#correo,
      fecha_nacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad,
      estado: this.#estado,
      creado_en: this.#creadoEn,
      telefonos: this.#telefonos.map((t) => (typeof t.toJson === 'function' ? t.toJson() : t)),
      perfiles: this.#perfiles.map((p) => (typeof p.toJson === 'function' ? p.toJson() : p)),
    };
  }
}

module.exports = { Persona };
