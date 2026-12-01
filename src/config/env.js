// ============================================================================
// config/env.js
// Centraliza la lectura de variables de entorno (dotenv) y define los valores
// por defecto para que el servidor pueda ARRANCAR aunque falte el .env.
// ============================================================================

// Carga las variables del archivo .env (si existe) en process.env.
require('dotenv').config();

// Puerto: primero PORT, luego SERVER_PORT y finalmente 3000 como respaldo.
const PUERTO = Number(process.env.PORT || process.env.SERVER_PORT || 3000);

module.exports = {
  // Puerto en el que escucha el servidor.
  PUERTO,

  // Cadena de conexión a PostgreSQL.
  // Si no existe DATABASE_URL usamos un respaldo para que el servidor no falle al arrancar.
  DATABASE_URL:
    process.env.DATABASE_URL || 'postgres://usuario:clave@localhost:5432/postgres',

  // Esquema de la base de datos (donde están las tablas).
  SUPABASE_SCHEMA: process.env.SUPABASE_SCHEMA || 'personal_management',

  // Secreto para firmar/verificar los JWT.
  JWT_SECRET: process.env.JWT_SECRET || 'secreto-de-desarrollo-cambiar',

  // Origen permitido para CORS (por defecto todos).
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
};
