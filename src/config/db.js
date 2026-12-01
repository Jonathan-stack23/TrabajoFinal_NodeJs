// ============================================================================
// config/db.js
// PATRÓN: SINGLETON (Singleton)
// ----------------------------------------------------------------------------
// ¿Por qué? Toda la aplicación debe compartir UN ÚNICO pool de conexiones a la
// base de datos. Si cada módulo creara su propio cliente tendríamos múltiples
// pools, desperdiciando conexiones. Aquí instanciamos el cliente una sola vez
// y lo exportamos; Node.js cachea el módulo, así que todos los `require('./db')`
// reciben exactamente la misma instancia (`sql`).
// ============================================================================

// Cliente de PostgreSQL: porsager/postgres (importa como función).
const postgres = require('postgres');

// Variables de configuración centralizadas.
const { DATABASE_URL, SUPABASE_SCHEMA } = require('./env');

// Instancia ÚNICA del cliente/pool (Singleton).
// Nota importante sobre el esquema: postgres.js NO reconoce una opción de nivel
// superior llamada `schema`. El esquema se fija enviando `search_path` como
// parámetro de conexión, de modo que las tablas del esquema se resuelvan sin
// necesidad de calificarlas con el nombre del esquema en cada consulta.
const sql = postgres(DATABASE_URL, {
  ssl: 'require',        // Supabase exige conexión cifrada.
  prepare: false,        // Necesario cuando se usa un pooler (pgbouncer).
  connection: { search_path: SUPABASE_SCHEMA }, // Equivale a SET search_path = <esquema>.
  max: 10,               // Máximo de conexiones del pool.
  idle_timeout: 20,      // Cierra conexiones ociosas tras 20s.
});

module.exports = { sql };
