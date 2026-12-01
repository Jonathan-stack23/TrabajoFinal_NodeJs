// ============================================================================
// patterns/CadenaValidacion.js
// PATRÓN: CHAIN OF RESPONSIBILITY (Cadena de Responsabilidad)
// ----------------------------------------------------------------------------
// ¿Por qué? Antes de ejecutar cualquier operación (crear persona, teléfono,
// red social, perfil) debemos validar los datos. En lugar de un único método
// gigante con muchos `if`, cada regla de validación es un ESLABÓN independiente.
// Cada eslabón valida su parte y SIEMPRE llama al siguiente; al final, si se
// acumuló algún error, se lanza un ErrorAplicacion con estado 400 y el detalle
// de cada campo inválido. Esto hace el código extensible y fácil de mantener.
// ============================================================================

const { ErrorAplicacion } = require('../errores/ErrorAplicacion');

// Un eslabón envuelve una función de validación concreta.
class Eslabon {
  /**
   * @param {(datos:object, errores:Array)=>void} validarFn Regla de validación.
   */
  constructor(validarFn) {
    this.validarFn = validarFn; // La regla que este eslabón ejecuta.
    this.siguiente = null;      // El próximo eslabón de la cadena.
  }

  // Enlaza el siguiente eslabón y lo devuelve (facilita el encadenamiento).
  establecerSiguiente(siguiente) {
    this.siguiente = siguiente;
    return siguiente;
  }

  // Ejecuta su validación y delega en el siguiente eslabón.
  manejar(datos, errores) {
    this.validarFn(datos, errores);
    if (this.siguiente) {
      return this.siguiente.manejar(datos, errores);
    }
    return errores; // Fin de la cadena.
  }
}

// Cadena completa de validación.
class CadenaValidacion {
  constructor() {
    this.cabeza = null; // Primer eslabón.
    this.cola = null;   // Último eslabón.
  }

  // Agrega un eslabón (regla) al final de la cadena.
  agregar(validarFn) {
    const eslabon = new Eslabon(validarFn);
    if (!this.cabeza) {
      this.cabeza = eslabon;
      this.cola = eslabon;
    } else {
      this.cola = this.cola.establecerSiguiente(eslabon);
    }
    return this; // Permite encadenar: new CadenaValidacion().agregar(...).agregar(...)
  }

  /**
   * Ejecuta la cadena sobre los datos.
   * @param {object} datos Datos recibidos del cliente.
   * @throws {ErrorAplicacion} 400 si hay al menos un error de validación.
   */
  ejecutar(datos) {
    const errores = [];
    if (this.cabeza) {
      this.cabeza.manejar(datos, errores);
    }
    if (errores.length > 0) {
      // PATRÓN aplicado: lanzamos 400 con el detalle de cada campo inválido.
      throw new ErrorAplicacion(400, 'Datos inválidos', errores);
    }
    return true;
  }
}

module.exports = { CadenaValidacion, Eslabon };
