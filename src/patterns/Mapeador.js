// ============================================================================
// patterns/Mapeador.js
// PATRÓN: ADAPTER / MAPPER
// ----------------------------------------------------------------------------
// ¿Por qué? Las filas que devuelve PostgreSQL son objetos "planos". El resto de
// la aplicación trabaja con MODELOS DE DOMINIO (Persona, Telefono, RedSocial,
// PerfilSocial) que validan y calculan (por ejemplo, la edad). Este adaptador
// convierte filas de BD -> modelos de dominio, aislando el código SQL de la
// lógica de negocio.
// ============================================================================

const { Persona } = require('../modelos/Persona');
const { Telefono } = require('../modelos/Telefono');
const { RedSocial } = require('../modelos/RedSocial');
const { PerfilSocial } = require('../modelos/PerfilSocial');

// Convierte una fila de la tabla usuario en una Persona.
function aPersona(fila) {
  return new Persona(fila);
}

// Convierte una fila de la tabla telefono en un Telefono.
function aTelefono(fila) {
  return new Telefono(fila);
}

// Convierte una fila de la tabla red_social en una RedSocial.
function aRedSocial(fila) {
  return new RedSocial(fila);
}

// Convierte una fila (con JOIN a red_social) en un PerfilSocial.
function aPerfilSocial(fila) {
  return new PerfilSocial(fila);
}

module.exports = { aPersona, aTelefono, aRedSocial, aPerfilSocial };
