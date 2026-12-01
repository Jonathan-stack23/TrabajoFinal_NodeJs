/**
 * Conexión a la base de datos PostgreSQL mediante "postgres" (porsager/postgres v3).
 *
 * PATRÓN SINGLETON:
 *   Se crea UNA SOLA instancia de cliente/pool de conexiones y se comparte
 *   en toda la aplicación. Cualquier módulo que necesite consultar la base
 *   importa el mismo objeto "sql", evitando abrir conexiones duplicadas.
 */
const postgres = require('postgres');
const { config } = require('./env');

// Cliente único compartido (Singleton). Las opciones siguen la convención del proyecto:
//   - ssl: 'require'  -> conexión cifrada (Supabase / PostgreSQL con SSL).
//   - prepare: false  -> compatible con el "pooler" de Supabase (pgbouncer).
//   - connection      -> postgres.js envía estas claves como parámetros de inicio;
//                        "search_path" hace que las tablas del esquema se resuelvan
//                        sin calificarlas (equivale a SET search_path = authentication).
//
// Nota: postgres.js NO reconoce una opción de nivel superior llamada `schema`;
// por eso el esquema se fija con `connection.search_path`.
const sql = postgres(config.DATABASE_URL, {
  ssl: 'require',
  prepare: false,
  connection: { search_path: config.SUPABASE_SCHEMA },
});

module.exports = { sql };
